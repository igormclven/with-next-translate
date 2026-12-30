import type { Metadata } from "next";
import createTranslation from "next-translate/createTranslation";
import { getAlternates, getOpenGraphLocale, isLocale } from "@/lib/i18n";
import styles from "../../guide.module.css";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const { t } = await createTranslation("guide");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: getAlternates(lang, "/guide"),
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      locale: getOpenGraphLocale(lang),
      type: "website",
      url: getAlternates(lang, "/guide").canonical,
    },
  };
}

export default async function GuidePage({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) return null;

  const { t } = await createTranslation("guide");
  const sections = [
    {
      id: "install",
      number: "01",
      title: t("installTitle"),
      body: t("installBody"),
      code: "npm install next-translate\nnpm install -D next-translate-plugin",
    },
    {
      id: "config",
      number: "02",
      title: t("configTitle"),
      body: t("configBody"),
      code: `export default nextTranslate(config, {
  turbopack: true,
})`,
    },
    {
      id: "routing",
      number: "03",
      title: t("routingTitle"),
      body: t("routingBody"),
      code: `app/[lang]/layout.tsx
app/[lang]/page.tsx
app/[lang]/playground/page.tsx`,
    },
    {
      id: "components",
      number: "04",
      title: t("componentsTitle"),
      body: t("componentsBody"),
      code: `const { t, lang } = await createTranslation("home")
const { t } = useTranslation("playground")`,
    },
    {
      id: "seo",
      number: "05",
      title: t("seoTitle"),
      body: t("seoBody"),
      code: `alternates: {
  canonical: "/en/guide",
  languages: { en: "/en/guide", es: "/es/guide" },
}`,
    },
    {
      id: "rtl",
      number: "06",
      title: t("rtlTitle"),
      body: t("rtlBody"),
      code: `<html lang={lang} dir={getDirection(lang)}>`,
    },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t("eyebrow")}</p>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
        <a
          className={styles.docsLink}
          href="https://github.com/aralroca/next-translate"
          rel="noreferrer"
          target="_blank"
        >
          {t("viewDocs")} <span aria-hidden="true">↗</span>
        </a>
      </header>

      <div className={styles.layout}>
        <nav aria-label={t("onThisPage")} className={styles.toc}>
          <p>{t("onThisPage")}</p>
          <ol>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>
                  <span>{section.number}</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className={styles.content}>
          {sections.map((section) => (
            <section className={styles.section} id={section.id} key={section.id}>
              <p className={styles.number}>{section.number}</p>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
              <pre dir="ltr">
                <code>{section.code}</code>
              </pre>
            </section>
          ))}

          <aside className={styles.callout}>
            <span aria-hidden="true">!</span>
            <div>
              <h2>{t("noteTitle")}</h2>
              <p>{t("noteBody")}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
