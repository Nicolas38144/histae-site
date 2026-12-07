import screenshotVersions from "../config/app-screenshots.json";
import { getMessagesForLocale } from "../messages";
import type { Locale } from "../lib/site-config";

export type ScreenKind = "feed" | "profile" | "chat" | "credits" | "privacy";

export function AppScreenshot({ locale, screen, priority = false }: {
  locale: Locale;
  screen: ScreenKind;
  priority?: boolean;
}) {
  const copy = getMessagesForLocale(locale).home.screens;
  const version = screenshotVersions[locale][screen];
  const base = `/images/app/${locale}/${screen}`;
  const original = `${base}.webp?v=${version.original}`;
  const small = `${base}-320.webp?v=${version.small}`;
  const sources = screen === "feed"
    ? `${small} 320w, ${base}-480.webp?v=${screenshotVersions[locale].feed.medium} 480w, ${original} 780w`
    : `${small} 320w, ${original} 780w`;
  const sizes = priority
    ? "(max-width: 255px) calc(100vw - 50px), (max-width: 640px) 206px, (max-width: 850px) 214px, 242px"
    : "(max-width: 362px) calc(100vw - 50px), 312px";
  return (
    <figure className={`app-screenshot app-screenshot-${screen}`}>
      <div className="phone-frame">
        {/* Static export: ship already resized and compressed local assets. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={original} srcSet={sources} sizes={sizes} width={780} height={1688}
          alt={copy[screen]} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" />
      </div>
      <figcaption>{copy.caption}</figcaption>
    </figure>
  );
}
