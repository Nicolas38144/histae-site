"use client";

import { useEffect } from "react";
import { routing } from "../../i18n/routing";
import { localeConfig, type Locale } from "../../lib/site-config";

function getBrowserLanguage(): Locale {
  const primaryLanguage = (navigator.languages[0] ?? navigator.language).toLowerCase().split("-")[0];
  return routing.locales.find((locale) => locale === primaryLanguage) ?? routing.defaultLocale;
}

export default function RootPage() {
  useEffect(() => {
    window.location.replace(`/${getBrowserLanguage()}/${window.location.search}${window.location.hash}`);
  }, []);

  return (
    <main className="shell page-intro">
      <h1>Histae</h1>
      <ul className="language-list">
        {routing.locales.map(locale => (
          <li key={locale}><a className="text-link" href={`/${locale}/`} lang={locale}>{localeConfig[locale].label}</a></li>
        ))}
      </ul>
    </main>
  );
}
