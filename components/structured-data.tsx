import { serializeJsonLd } from "../lib/json-ld";
import { absoluteLocalizedUrl } from "../lib/metadata";
import { defaultLocale, mobilePlatforms, publicUrl, type Locale } from "../lib/site-config";
import { getMessagesForLocale } from "../messages";

type SchemaNode = {
  "@type": "WebSite" | "WebPage" | "MobileApplication";
  "@id": string;
} & Record<string, unknown>;

const websiteId = `${publicUrl}/#website`;
const applicationId = `${publicUrl}/#app`;

function JsonLd({ graph }: { graph: SchemaNode[] }) {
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
      url: absoluteLocalizedUrl(defaultLocale, "download"),
    },
  ]} />;
}
