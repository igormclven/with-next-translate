"use client";

import useTranslation from "next-translate/useTranslation";
import styles from "../not-found.module.css";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useTranslation("common");

  return (
    <section className={styles.page}>
      <p className={styles.code}>500</p>
      <h1>{t("errorTitle")}</h1>
      <p>{t("errorDescription")}</p>
      <button className={styles.action} onClick={reset} type="button">
        {t("retry")} <span aria-hidden="true">↻</span>
      </button>
    </section>
  );
}
