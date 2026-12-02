type SiteRoutesConfig = {
  publicUrl: string;
  defaultLocale: string;
  locales: Record<string, unknown>;
  routes: Record<string, { path: string }>;
  policyPages: Record<string, { path: string; updatedAt?: string }>;
  accountPages: Record<string, { path: string }>;
  legalDocuments: Record<string, unknown>;
};

export type GuideTranslation = {
  slug: string;
  title: string;
  description: string;
  category: string;
  status: string;
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
  image?: { url: string; width: number; height: number; alt: string };
};

type GuidesConfig = {
  articles: { id: string; translations: Partial<Record<string, GuideTranslation>> }[];
};

export type SeoRoute = {
  paths: Record<string, string>;
  indexable: boolean;
  lastModified?: Record<string, string>;
};

export function localePath(locale: string, path: string) {
  return `/${locale}/${path ? `${path}/` : ""}`;
}

export function localizedPaths(locales: string[], path: string) {
  return Object.fromEntries(locales.map(locale => [locale, path]));
}

export function languageAlternates(site: Pick<SiteRoutesConfig, "publicUrl" | "defaultLocale">, paths: Record<string, string>) {
  const entries = Object.entries(paths);
  if (entries.length < 2) return {};
  const languages = Object.fromEntries(entries.map(([locale, path]) => [locale, `${site.publicUrl}${localePath(locale, path)}`]));
  if (languages[site.defaultLocale]) languages["x-default"] = languages[site.defaultLocale];
  return languages;
}

export function publishedTranslations(article: GuidesConfig["articles"][number]) {
  return Object.entries(article.translations).flatMap(([locale, translation]) =>
    translation?.status === "published" ? [{ locale, ...translation }] : []);
}

export function getSeoRoutes(site: SiteRoutesConfig, guides: GuidesConfig): SeoRoute[] {
  const locales = Object.keys(site.locales);
  const guideLocales = new Set<string>();
  const articleRoutes = guides.articles.flatMap(article => {
    const translations = publishedTranslations(article);
    if (!translations.length) return [];
    for (const { locale } of translations) guideLocales.add(locale);
    return [{
      indexable: true,
      paths: Object.fromEntries(translations.map(({ locale, slug }) => [locale, `guides/${slug}`])),
      lastModified: Object.fromEntries(translations.flatMap(({ locale, publishedAt, updatedAt }) => {
        const date = updatedAt ?? publishedAt;
        return date ? [[locale, date]] : [];
      })),
    }];
  });

  return [
    ...Object.values(site.routes).map(({ path }) => ({ paths: localizedPaths(locales, path), indexable: true })),
    ...Object.values(site.policyPages).map(({ path, updatedAt }) => ({
      paths: localizedPaths(locales, path),
      indexable: true,
      lastModified: updatedAt ? localizedPaths(locales, updatedAt) : undefined,
    })),
    ...Object.values(site.accountPages).map(({ path }) => ({ paths: localizedPaths(locales, path), indexable: false })),
    ...Object.keys(site.legalDocuments).map(id => ({
      paths: localizedPaths(locales, `legal/${id}`), indexable: false,
    })),
    ...(guideLocales.size ? [{ paths: localizedPaths([...guideLocales], "guides"), indexable: true }] : []),
    ...articleRoutes,
  ];
}
