import type { Route } from "next";
import i18nConfig from "../../i18n.json";

export const locales = i18nConfig.locales as Locale[];
export const defaultLocale = i18nConfig.defaultLocale as Locale;
export const localeNames: Record<Locale, string> = {
  en: "English",
  ca: "Català",
  es: "Español",
  ar: "العربية",
  he: "עברית",
};

export type Locale = "en" | "ca" | "es" | "ar" | "he";

const rtlLocales = new Set<Locale>(["ar", "he"]);

export function isLocale(value: string | null | undefined): value is Locale {
  return typeof value === "string" && locales.includes(value as Locale);
}

export function getDirection(locale: Locale): "ltr" | "rtl" {
  return rtlLocales.has(locale) ? "rtl" : "ltr";
}

export function parseAcceptLanguage(header: string | null): Locale | null {
  if (!header) return null;

  const preferences = header
    .split(",")
    .map((part) => {
      const [tag, ...parameters] = part.trim().split(";");
      const quality = parameters.find((parameter) => parameter.trim().startsWith("q="));
      const parsedQuality = quality ? Number(quality.trim().slice(2)) : 1;

      return {
        tag: tag.trim().toLowerCase(),
        quality: Number.isFinite(parsedQuality) ? parsedQuality : 0,
      };
    })
    .filter(({ tag, quality }) => tag && quality > 0)
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of preferences) {
    const baseLanguage = tag.split("-")[0];
    if (isLocale(baseLanguage)) return baseLanguage;
  }

  return null;
}

export function resolveLocale(
  cookieLocale: string | undefined,
  acceptLanguage: string | null,
): Locale {
  if (isLocale(cookieLocale)) return cookieLocale;
  return parseAcceptLanguage(acceptLanguage) ?? defaultLocale;
}

export function localizePath(locale: Locale, path = "/"): Route {
  const normalizedPath = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${normalizedPath}` as Route;
}

export function replaceLocale(pathname: string, locale: Locale): string {
  const segments = pathname.split("/");
  const firstSegment = segments[1];

  if (isLocale(firstSegment)) {
    segments[1] = locale;
    return segments.join("/") || localizePath(locale);
  }

  return localizePath(locale, pathname);
}

export function getSiteUrl(): URL {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
}

export function getAlternates(
  locale: Locale,
  path = "/",
): { canonical: string; languages: Record<string, string> } {
  const siteUrl = getSiteUrl();
  const languages = Object.fromEntries(
    locales.map((item) => [item, new URL(localizePath(item, path), siteUrl).toString()]),
  );

  return {
    canonical: new URL(localizePath(locale, path), siteUrl).toString(),
    languages: {
      ...languages,
      "x-default": new URL(localizePath(defaultLocale, path), siteUrl).toString(),
    },
  };
}

export function getOpenGraphLocale(locale: Locale): string {
  const openGraphLocales: Record<Locale, string> = {
    en: "en_US",
    ca: "ca_ES",
    es: "es_ES",
    ar: "ar_AR",
    he: "he_IL",
  };

  return openGraphLocales[locale];
}

export const routePaths = ["/", "/playground", "/guide"] as const;

export function getSitemapEntries() {
  const siteUrl = getSiteUrl();

  return locales.flatMap((locale) =>
    routePaths.map((path) => ({
      url: new URL(localizePath(locale, path), siteUrl).toString(),
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : 0.8,
    })),
  );
}
