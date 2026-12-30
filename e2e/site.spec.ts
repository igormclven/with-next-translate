import { expect, test } from "playwright/test";

const locales = ["en", "ca", "es", "ar", "he"] as const;

test("redirects bare routes using the default locale", async ({ request }) => {
  const response = await request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toMatch(/\/en$/);
});

test("negotiates the locale from Accept-Language and cookies", async ({ request }) => {
  const headerResponse = await request.get("/", {
    headers: { "Accept-Language": "es-MX,es;q=0.9,en;q=0.8" },
    maxRedirects: 0,
  });
  expect(headerResponse.headers().location).toMatch(/\/es$/);

  const cookieResponse = await request.get("/", {
    headers: { Cookie: "NEXT_LOCALE=he", "Accept-Language": "es" },
    maxRedirects: 0,
  });
  expect(cookieResponse.headers().location).toMatch(/\/he$/);
});

test("renders every localized route with the correct language and direction", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  for (const locale of locales) {
    for (const path of ["", "/playground", "/guide"]) {
      const response = await page.goto(`/${locale}${path}`);
      expect(response?.status(), `/${locale}${path}`).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute(
        "dir",
        locale === "ar" || locale === "he" ? "rtl" : "ltr",
      );
      await expect(page.locator("h1").first()).not.toBeEmpty();
    }
  }

  expect(errors).toEqual([]);
});

test("switches language while preserving the current route and query", async ({ page }) => {
  await page.goto("/en/playground?demo=1");
  await page.locator('nav[aria-label="Choose language"] a[lang="es"]').click();

  await expect(page).toHaveURL(/\/es\/playground\?demo=1$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.locator("h1").first()).toContainText("Traducciones");
  const localeCookie = (await page.context().cookies()).find(
    (cookie) => cookie.name === "NEXT_LOCALE",
  );
  expect(localeCookie?.value).toBe("es");
});

test("hydrates the playground and updates plural copy", async ({ page }) => {
  await page.goto("/en/playground");
  await page.getByLabel("Your name").fill("Ada");
  await page.getByLabel("Item count").evaluate((element) => {
    const input = element as HTMLInputElement;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setValue?.call(input, "3");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });

  await expect(page.getByRole("heading", { name: "Hello, Ada!" })).toBeVisible();
  await expect(page.getByText("3 items")).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps navigation and server-rendered content usable", async ({ page }) => {
    await page.goto("/es/playground");
    await expect(page.locator("h1").first()).toContainText("Traducciones");
    await expect(page.getByLabel("Tu nombre")).toBeVisible();
    await page.locator('nav[aria-label="Elegir idioma"] a[lang="ca"]').click();
    await expect(page).toHaveURL(/\/ca\/playground$/);
    await expect(page.locator("h1").first()).toContainText("Traduccions");
  });
});

test("renders branded 404 pages", async ({ page, request }) => {
  expect((await request.get("/xx")).status()).toBe(404);
  const response = await page.goto("/en/no-existe");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("This page moved to another language.");
});

test("exposes canonical, hreflang and sitemap metadata", async ({ page, request }) => {
  await page.goto("/es/guide");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "http://localhost:3000/es/guide",
  );
  await expect(page.locator('link[hreflang="he"]')).toHaveAttribute(
    "href",
    "http://localhost:3000/he/guide",
  );
  await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
    "href",
    "http://localhost:3000/en/guide",
  );

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect((await sitemap.text()).match(/<loc>/g)).toHaveLength(15);
});

test("does not overflow horizontally on mobile in LTR or RTL", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });

  for (const path of ["/en", "/es/playground", "/ar", "/he/guide"]) {
    await page.goto(path);
    const sizes = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(sizes.document, path).toBeLessThanOrEqual(sizes.viewport);
  }
});
