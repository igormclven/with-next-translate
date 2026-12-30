import { afterEach, describe, expect, it, vi } from "vitest";
import {
  defaultLocale,
  getAlternates,
  getDirection,
  getSitemapEntries,
  localizePath,
  locales,
  parseAcceptLanguage,
  replaceLocale,
  resolveLocale,
} from "@/lib/i18n";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("locale negotiation", () => {
  it("parses quality values and base languages", () => {
    expect(parseAcceptLanguage("fr-FR, es;q=0.9, en;q=0.8")).toBe("es");
    expect(parseAcceptLanguage("ar-EG")).toBe("ar");
    expect(parseAcceptLanguage("de, fr;q=0.5")).toBeNull();
    expect(parseAcceptLanguage(null)).toBeNull();
  });

  it("prioritizes a valid cookie, then the header, then the default", () => {
    expect(resolveLocale("he", "es")).toBe("he");
    expect(resolveLocale("invalid", "es-MX")).toBe("es");
    expect(resolveLocale(undefined, "de")).toBe(defaultLocale);
  });
});

describe("locale paths", () => {
  it("creates prefixed routes", () => {
    expect(localizePath("en")).toBe("/en");
    expect(localizePath("es", "/playground")).toBe("/es/playground");
    expect(localizePath("ar", "guide")).toBe("/ar/guide");
  });

  it("replaces a locale without losing the path or query", () => {
    expect(replaceLocale("/en/playground?demo=1", "es")).toBe("/es/playground?demo=1");
    expect(replaceLocale("/playground?demo=1", "ca")).toBe("/ca/playground?demo=1");
    expect(replaceLocale("/he", "en")).toBe("/en");
  });

  it("maps RTL locales", () => {
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("he")).toBe("rtl");
    expect(getDirection("en")).toBe("ltr");
    expect(getDirection("es")).toBe("ltr");
  });
});

describe("SEO helpers", () => {
  it("builds canonical and hreflang URLs", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.com");
    const alternates = getAlternates("es", "/guide");

    expect(alternates.canonical).toBe("https://example.com/es/guide");
    expect(alternates.languages.en).toBe("https://example.com/en/guide");
    expect(alternates.languages.he).toBe("https://example.com/he/guide");
    expect(alternates.languages["x-default"]).toBe("https://example.com/en/guide");
  });

  it("creates one sitemap entry per route and locale", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.com");
    const entries = getSitemapEntries();

    expect(entries).toHaveLength(locales.length * 3);
    expect(new Set(entries.map((entry) => entry.url)).size).toBe(15);
    expect(entries).toContainEqual({
      url: "https://example.com/ar/playground",
      changeFrequency: "monthly",
      priority: 0.8,
    });
  });
});
