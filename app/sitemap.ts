import type { MetadataRoute } from "next";
import siteConfig from "../config/site.json";
import guides from "../config/guides.json";
import { getSeoRoutes, languageAlternates, localePath } from "../lib/seo-routes";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return getSeoRoutes(siteConfig, guides).filter(route => route.indexable).flatMap(route => {
    const languages = languageAlternates(siteConfig, route.paths);
    return Object.entries(route.paths).map(([locale, path]) => ({
      url: `${siteConfig.publicUrl}${localePath(locale, path)}`,
      lastModified: route.lastModified?.[locale],
      alternates: Object.keys(languages).length ? { languages } : undefined,
    }));
  });
}
