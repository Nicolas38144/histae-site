import { readFile } from "node:fs/promises";
import path from "node:path";
import guideConfig from "../config/guides.json";
import siteConfig from "../config/site.json";
import { getSeoRoutes, localePath, publishedTranslations, type GuideTranslation } from "./seo-routes";
import type { Locale } from "./site-config";

type Guide = GuideTranslation & { id: string; related: string[]; paths: Record<string, string> };

export function getGuides(locale: Locale): Guide[] {
  return guideConfig.articles.flatMap(article => {
    const translations = publishedTranslations(article);
    const translation = translations.find(item => item.locale === locale);
    return translation ? [{
      ...translation,
      id: article.id,
      related: article.related,
      paths: Object.fromEntries(translations.map(item => [item.locale, `guides/${item.slug}`])),
    }] : [];
  });
}

export const guideIndexCopy = guideConfig.index;
export const guideIndexPaths = getSeoRoutes(siteConfig, guideConfig).find(route => Object.values(route.paths).includes("guides"))?.paths ?? {};

export function getGuideLanguagePaths(locale: Locale) {
  const paths = [guideIndexPaths, ...getGuides(locale).map(guide => guide.paths)];
  return Object.fromEntries(paths.flatMap(variants => {
    const currentPath = variants[locale];
    if (!currentPath) return [];
    return [[localePath(locale, currentPath).slice(0, -1), variants]];
  }));
}

export function readGuide(locale: Locale, slug: string) {
  return readFile(path.join(process.cwd(), "content", "guides", locale, `${slug}.md`), "utf8");
}
