import { brandSocialImage } from "../lib/branding";
import { serializeJsonLd } from "../lib/json-ld";
import { absoluteLocalizedUrl } from "../lib/metadata";
import { localePath, type GuideTranslation } from "../lib/seo-routes";
import { mobilePlatforms, publicUrl, type Locale } from "../lib/site-config";
import { getMessagesForLocale } from "../messages";

type SchemaNode = {
  "@type": "WebSite" | "WebPage" | "MobileApplication" | "Article" | "BreadcrumbList";
  "@id": string;
} & Record<string, unknown>;

const websiteId = `${publicUrl}/#website`;
const applicationId = `${publicUrl}/#app`;

export function JsonLd({ graph }: { graph: SchemaNode[] }) {
  const data = { "@context": "https://schema.org", "@graph": graph };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}

export function StructuredData({ locale }: { locale: Locale }) {
  const { home, seo } = getMessagesForLocale(locale);
  const url = absoluteLocalizedUrl(locale, "home");
  return <JsonLd graph={[
    { "@type": "WebSite", "@id": websiteId, name: "Histae", url: `${publicUrl}/` },
    {
      "@type": "WebPage", "@id": `${url}#webpage`, url, name: seo.home.title,
      description: home.intro, inLanguage: locale, isPartOf: { "@id": websiteId },
      mainEntity: { "@id": applicationId },
    },
    {
      "@type": "MobileApplication", "@id": applicationId, name: "Histae",
      applicationCategory: "LifestyleApplication",
      operatingSystem: Object.values(mobilePlatforms).filter(platform => platform.status !== "in-preparation").map(platform => platform.name).join(", "),
      url: absoluteLocalizedUrl(locale, "download"), description: home.intro, inLanguage: locale,
    },
  ]} />;
}

export function articleGraph(locale: Locale, guide: GuideTranslation, homeLabel: string, guideLabel: string): SchemaNode[] {
  const url = `${publicUrl}${localePath(locale, `guides/${guide.slug}`)}`;
  return [
    {
      "@type": "Article", "@id": `${url}#article`, url, mainEntityOfPage: url, headline: guide.title,
      description: guide.description, inLanguage: locale, articleSection: guide.category,
      image: `${publicUrl}${guide.image?.url ?? brandSocialImage.url}`,
      datePublished: guide.publishedAt, dateModified: guide.updatedAt,
      author: guide.author ? { "@type": "Person", name: guide.author } : undefined,
      isPartOf: { "@id": websiteId },
    },
    {
      "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: homeLabel, item: absoluteLocalizedUrl(locale, "home") },
        { "@type": "ListItem", position: 2, name: guideLabel, item: `${publicUrl}${localePath(locale, "guides")}` },
        { "@type": "ListItem", position: 3, name: guide.title, item: url },
      ],
    },
  ];
}
