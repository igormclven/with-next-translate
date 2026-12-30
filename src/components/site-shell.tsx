import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { SiteNav } from "@/components/site-nav";
import { localizePath, type Locale } from "@/lib/i18n";
import styles from "./site-shell.module.css";

type SiteShellLabels = {
  home: string;
  playground: string;
  guide: string;
  primary: string;
  chooseLanguage: string;
  skip: string;
  footer: string;
  source: string;
};

export function SiteShell({
  children,
  locale,
  labels,
}: {
  children: ReactNode;
  locale: Locale;
  labels: SiteShellLabels;
}) {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#main-content">
        {labels.skip}
      </a>
      <header className={styles.header}>
        <Link className={styles.brand} href={localizePath(locale)}>
          <span aria-hidden="true" className={styles.brandMark}>
            t<span>°</span>
          </span>
          <span>next-translate lab</span>
        </Link>
        <SiteNav
          locale={locale}
          labels={{
            home: labels.home,
            playground: labels.playground,
            guide: labels.guide,
            primary: labels.primary,
          }}
        />
        <Suspense
          fallback={<div className={styles.languages} aria-label={labels.chooseLanguage} />}
        >
          <LanguageSwitcher locale={locale} label={labels.chooseLanguage} />
        </Suspense>
      </header>
      <main id="main-content" className={styles.main}>
        {children}
      </main>
      <footer className={styles.footer}>
        <p>{labels.footer}</p>
        <a href="https://github.com/aralroca/next-translate" target="_blank" rel="noreferrer">
          {labels.source} <span aria-hidden="true">↗</span>
        </a>
      </footer>
    </div>
  );
}
