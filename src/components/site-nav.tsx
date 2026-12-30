"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localizePath, type Locale } from "@/lib/i18n";
import styles from "./site-shell.module.css";

export function SiteNav({
  locale,
  labels,
}: {
  locale: Locale;
  labels: { home: string; playground: string; guide: string; primary: string };
}) {
  const pathname = usePathname();
  const items = [
    { href: localizePath(locale), label: labels.home },
    { href: localizePath(locale, "/playground"), label: labels.playground },
    { href: localizePath(locale, "/guide"), label: labels.guide },
  ];

  return (
    <nav aria-label={labels.primary} className={styles.nav}>
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={active ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink}
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
