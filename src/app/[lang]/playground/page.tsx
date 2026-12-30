import type { Metadata } from "next";
import createTranslation from "next-translate/createTranslation";
import { PlaygroundDemo } from "@/components/playground-demo";
import { getAlternates, getOpenGraphLocale, isLocale } from "@/lib/i18n";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const { t } = await createTranslation("playground");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: getAlternates(lang, "/playground"),
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      locale: getOpenGraphLocale(lang),
      type: "website",
      url: getAlternates(lang, "/playground").canonical,
    },
  };
}

export default function PlaygroundPage() {
  return <PlaygroundDemo />;
}
