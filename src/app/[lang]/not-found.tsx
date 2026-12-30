import Link from "next/link";
import createTranslation from "next-translate/createTranslation";
import { isLocale, localizePath } from "@/lib/i18n";
import styles from "../not-found.module.css";

export default async function NotFound({ params }: { params?: Promise<{ lang: string }> }) {
  const { lang } = (await params) ?? {};
  const { t, lang: translatedLang } = await createTranslation("common");
  const locale = isLocale(lang) ? lang : isLocale(translatedLang) ? translatedLang : "en";

  return (
    <section className={styles.page}>
      <p className={styles.code}>404</p>
      <h1>{t("notFoundTitle")}</h1>
      <p>{t("notFoundDescription")}</p>
      <Link className={styles.action} href={localizePath(locale)}>
        {t("backHome")} <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
