import type { Metadata } from "next";
import { notFound } from "next/navigation";
import createTranslation from "next-translate/createTranslation";
import { SiteShell } from "@/components/site-shell";
import { getDirection, getSiteUrl, isLocale, locales } from "@/lib/i18n";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  applicationName: "next-translate lab",
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const { t } = await createTranslation("common");
  const labels = {
    home: t("navHome"),
    playground: t("navPlayground"),
    guide: t("navGuide"),
    primary: t("primaryNavigation"),
    chooseLanguage: t("chooseLanguage"),
    skip: t("skipToContent"),
    footer: t("footerNote"),
    source: t("viewSource"),
  };

  return (
    <html lang={lang} dir={getDirection(lang)} suppressHydrationWarning>
      <body>
        <SiteShell locale={lang} labels={labels}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
