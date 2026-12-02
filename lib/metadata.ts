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

type PageMetadataOptions = {
  indexable?: boolean;
  paths?: Partial<Record<Locale, string>>;
  article?: { publishedAt?: string; updatedAt?: string; image?: typeof brandSocialImage };
};

export function createPathMetadata(locale: Locale, path: string, title: string, description: string,
  { indexable = true, paths = localizedPaths(locales, path), article }: PageMetadataOptions = {},
): Metadata {
  const canonical = `${publicUrl}${localePath(locale, path)}`;
  const languages = indexable ? languageAlternates(siteConfig, paths) : {};
  const configuredImage = article?.image ?? brandSocialImage;
  const image = { ...configuredImage, url: `${publicUrl}${configuredImage.url}` };
  const socialTitle = `${title} · Histae`;
  const alternateLocale = locales.filter(target => target !== locale && paths[target] !== undefined)
    .map(target => localeConfig[target].openGraph);

  return {
    title,
    description,
    alternates: { canonical, languages: Object.keys(languages).length ? languages : undefined },
    openGraph: {
      ...(article ? { type: "article" as const, publishedTime: article.publishedAt, modifiedTime: article.updatedAt } : { type: "website" as const }),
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
