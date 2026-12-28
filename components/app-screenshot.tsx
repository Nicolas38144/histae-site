import screenshotVersions from "../config/app-screenshots.json";
import { getMessagesForLocale } from "../messages";
import type { Locale } from "../lib/site-config";

type ScreenKind = keyof typeof screenshotVersions[Locale];

export function AppScreenshot({ locale, screen }: {
  locale: Locale;
  screen: ScreenKind;
}) {
  const copy = getMessagesForLocale(locale).home.screens;
  const version = screenshotVersions[locale][screen];
  const base = `/images/app/${locale}/${screen}`;
  const original = `${base}.webp?v=${version.original}`;
  const small = `${base}-320.webp?v=${version.small}`;
  const sources = `${small} 320w, ${original} 780w`;
  const sizes = "(max-width: 362px) calc(100vw - 50px), 312px";
  return (
    <figure className={`app-screenshot app-screenshot-${screen}`}>
      <div className="phone-frame">
        {/* Static export: ship already resized and compressed local assets. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={original} srcSet={sources} sizes={sizes} width={780} height={1688}
          alt={copy[screen]} loading="lazy" decoding="async" />
      </div>
      <figcaption>{copy.caption}</figcaption>
    </figure>
  );
}
