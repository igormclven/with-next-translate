"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { localeNames, locales, replaceLocale, type Locale } from "@/lib/i18n";
import styles from "./site-shell.module.css";

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  return (
    <nav aria-label={label} className={styles.languages}>
      {locales.map((item) => {
        const pathnameForLocale = replaceLocale(pathname, item);
        const href = `${pathnameForLocale}${query ? `?${query}` : ""}`;
        return (
          <a
            aria-current={item === locale ? "true" : undefined}
            className={item === locale ? styles.languageActive : styles.language}
            href={href}
            hrefLang={item}
            key={item}
            lang={item}
          >
            <span aria-hidden="true">{item.toUpperCase()}</span>
            <span className={styles.languageName}>{localeNames[item]}</span>
          </a>
        );
      })}
    </nav>
  );
}
