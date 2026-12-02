import type { Metadata } from "next";
import siteConfig from "../config/site.json";
import { brandSocialImage } from "./branding";
import { languageAlternates, localePath, localizedPaths } from "./seo-routes";
import {
  localeConfig,
  locales,
  publicUrl,
  siteRoutes,
  type Locale,
  type SiteRouteId,
} from "./site-config";

export function absoluteLocalizedUrl(locale: Locale, routeId: SiteRouteId): string {
  return `${publicUrl}${localePath(locale, siteRoutes[routeId].path)}`;
}

export function createLocaleMetadata(locale: Locale, routeId: SiteRouteId, title: string, description: string): Metadata {
  return createPathMetadata(locale, siteRoutes[routeId].path, title, description);
}

export function createPathMetadata(locale: Locale, path: string, title: string, description: string,
  { indexable = true }: { indexable?: boolean } = {},
): Metadata {
  const canonical = `${publicUrl}${localePath(locale, path)}`;
  const languages = indexable ? languageAlternates(siteConfig, localizedPaths(locales, path)) : undefined;
  const image = { ...brandSocialImage, url: `${publicUrl}${brandSocialImage.url}` };
  const socialTitle = `${title} · Histae`;
  const alternateLocale = locales.filter(target => target !== locale)
    .map(target => localeConfig[target].openGraph);

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: "Histae",
      locale: localeConfig[locale].openGraph,
      alternateLocale,
      title: socialTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
    robots: { index: indexable, follow: true },
  };
}
