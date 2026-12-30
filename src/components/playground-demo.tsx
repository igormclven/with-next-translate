"use client";

import { useState } from "react";
import Trans from "next-translate/Trans";
import useTranslation from "next-translate/useTranslation";
import { defaultLocale, isLocale, localizePath } from "@/lib/i18n";
import styles from "./playground-demo.module.css";

export function PlaygroundDemo() {
  const { t, lang } = useTranslation("playground");
  const locale = isLocale(lang) ? lang : defaultLocale;
  const [name, setName] = useState("");
  const [count, setCount] = useState(2);
  const displayName = name.trim() || t("guestName");

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{t("eyebrow")}</p>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
      </header>

      <div className={styles.grid}>
        <form className={styles.controls} onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="preview-name">{t("nameLabel")}</label>
          <input
            autoComplete="name"
            id="preview-name"
            maxLength={40}
            onChange={(event) => setName(event.target.value)}
            placeholder={t("namePlaceholder")}
            type="text"
            value={name}
          />

          <label htmlFor="preview-count">{t("countLabel")}</label>
          <input
            id="preview-count"
            max={12}
            min={0}
            onChange={(event) => setCount(Number(event.target.value))}
            type="range"
            value={count}
          />
          <output aria-live="polite" htmlFor="preview-count">
            {count}
          </output>

          <button
            className={styles.reset}
            onClick={() => {
              setName("");
              setCount(2);
            }}
            type="button"
          >
            {t("reset")} <span aria-hidden="true">↻</span>
          </button>
        </form>

        <section aria-live="polite" className={styles.preview}>
          <p className={styles.previewLabel}>{t("previewTitle")}</p>
          <h2>{t("greeting", { name: displayName })}</h2>
          <p className={styles.plural}>{t("items", { count })}</p>
          <div className={styles.richText}>
            <Trans
              components={[
                <strong key="strong" />,
                <a aria-label={t("readGuide")} href={localizePath(locale, "/guide")} key="link" />,
              ]}
              i18nKey="playground:richText"
            />
          </div>
        </section>
      </div>

      <section aria-labelledby="notes-title" className={styles.notes}>
        <h2 id="notes-title">{t("notesTitle")}</h2>
        <article>
          <span>01</span>
          <div>
            <h3>{t("interpolationTitle")}</h3>
            <p>{t("interpolationBody")}</p>
          </div>
        </article>
        <article>
          <span>02</span>
          <div>
            <h3>{t("pluralTitle")}</h3>
            <p>{t("pluralBody")}</p>
          </div>
        </article>
        <article>
          <span>03</span>
          <div>
            <h3>{t("richTitle")}</h3>
            <p>{t("richBody")}</p>
          </div>
        </article>
      </section>
    </div>
  );
}
