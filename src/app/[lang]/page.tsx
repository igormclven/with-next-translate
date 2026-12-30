import type { Metadata } from "next";
import Link from "next/link";
import Trans from "next-translate/Trans";
import createTranslation from "next-translate/createTranslation";
import { getAlternates, getOpenGraphLocale, isLocale, localizePath } from "@/lib/i18n";
import styles from "../home.module.css";

type PageProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const { t } = await createTranslation("home");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: getAlternates(lang),
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      locale: getOpenGraphLocale(lang),
      type: "website",
      url: getAlternates(lang).canonical,
    },
  };
}

export default async function HomePage({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) return null;

  const { t } = await createTranslation("home");
  const flow = [
    { label: t("flowRequest"), detail: t("flowRequestDetail") },
    { label: t("flowProxy"), detail: t("flowProxyDetail") },
    { label: t("flowLocale"), detail: t("flowLocaleDetail") },
    { label: t("flowNamespaces"), detail: t("flowNamespacesDetail") },
    { label: t("flowRender"), detail: t("flowRenderDetail") },
    { label: t("flowResponse"), detail: t("flowResponseDetail") },
  ];
  const features = [
    { title: t("featureRoutingTitle"), body: t("featureRoutingBody") },
    { title: t("featureTypesTitle"), body: t("featureTypesBody") },
    { title: t("featureSeoTitle"), body: t("featureSeoBody") },
    { title: t("featureRtlTitle"), body: t("featureRtlBody") },
    { title: t("featureSsrTitle"), body: t("featureSsrBody") },
    { title: t("featureTestingTitle"), body: t("featureTestingBody") },
  ];

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>{t("heroEyebrow")}</p>
          <h1>
            <Trans
              components={[<span key="title" />, <em key="accent" />]}
              i18nKey="home:heroTitle"
            />
          </h1>
          <p className={styles.lede}>{t("heroDescription")}</p>
          <div className={styles.actions}>
            <Link className={styles.primaryAction} href={localizePath(lang, "/playground")}>
              {t("explorePlayground")} <span aria-hidden="true">→</span>
            </Link>
            <Link className={styles.secondaryAction} href={localizePath(lang, "/guide")}>
              {t("readGuide")}
            </Link>
          </div>
        </div>
        <dl className={styles.stats}>
          <div>
            <dt>{t("statLocales")}</dt>
            <dd>5</dd>
          </div>
          <div>
            <dt>{t("statRoutes")}</dt>
            <dd>15</dd>
          </div>
          <div>
            <dt>{t("statDependencies")}</dt>
            <dd>1</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="flow-title" className={styles.section}>
        <div className={styles.sectionHeading}>
          <p className={styles.kicker}>{t("flowKicker")}</p>
          <h2 id="flow-title">{t("flowTitle")}</h2>
          <p>{t("flowDescription")}</p>
        </div>
        <ol className={styles.flow}>
          {flow.map((step, index) => (
            <li key={step.label}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <strong>{step.label}</strong>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="features-title" className={styles.section}>
        <div className={styles.sectionHeading}>
          <p className={styles.kicker}>{t("featuresKicker")}</p>
          <h2 id="features-title">{t("featuresTitle")}</h2>
          <p>{t("featuresDescription")}</p>
        </div>
        <div className={styles.features}>
          {features.map((feature) => (
            <article className={styles.feature} key={feature.title}>
              <span aria-hidden="true">✦</span>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.cta}>
        <div>
          <p className={styles.kicker}>{t("ctaKicker")}</p>
          <h2>{t("ctaTitle")}</h2>
          <p>{t("ctaDescription")}</p>
        </div>
        <Link className={styles.primaryAction} href={localizePath(lang, "/playground")}>
          {t("ctaAction")} <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
