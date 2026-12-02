import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Markdown from "react-markdown";
import { JsonLd, articleGraph } from "../../../../components/structured-data";
import { getGuides, guideIndexCopy, readGuide } from "../../../../lib/guides";
import { createPathMetadata } from "../../../../lib/metadata";
import { localePath } from "../../../../lib/seo-routes";
import { isLocale, localizedHref, locales, type Locale } from "../../../../lib/site-config";
import { getMessagesForLocale } from "../../../../messages";

type GuidePageProps = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  // Return complete paths so locales without articles don't produce empty child parameters.
  return locales.flatMap(lang => getGuides(lang).map(({ slug }) => ({ lang, slug })));
}

function findGuide(locale: Locale, slug: string) {
  return getGuides(locale).find(guide => guide.slug === slug);
}

export async function generateMetadata({ params }: GuidePageProps) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const guide = findGuide(lang, slug);
  if (!guide) return {};
  return createPathMetadata(lang, `guides/${guide.slug}`, guide.title, guide.description, {
    paths: guide.paths,
    article: guide,
  });
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const guide = findGuide(lang, slug);
  if (!guide) notFound();
  setRequestLocale(lang);
  const source = await readGuide(lang, guide.slug);
  const copy = guideIndexCopy[lang];
  const homeLabel = getMessagesForLocale(lang).nav.home;
  const related = getGuides(lang).filter(candidate => guide.related.includes(candidate.id));
  const date = guide.updatedAt ?? guide.publishedAt;

  return (
    <main id="main-content" tabIndex={-1} className="information-page">
      <JsonLd graph={articleGraph(lang, guide, homeLabel, copy.label)} />
      <article className="shell guide-content">
        <nav className="guide-breadcrumb" aria-label={copy.breadcrumb}>
          <ol>
            <li><Link href={localizedHref(lang, "home")}>{homeLabel}</Link></li>
            <li><Link href={localePath(lang, "guides")}>{copy.label}</Link></li>
            <li aria-current="page">{guide.title}</li>
          </ol>
        </nav>
        <header className="page-intro">
          <p className="eyebrow">{guide.category}</p>
          <h1>{guide.title}</h1>
          {guide.author && <p>{copy.by} {guide.author}</p>}
          {date && <p>{guide.updatedAt ? copy.updated : copy.published}{" "}
            <time dateTime={date}>{new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(date))}</time>
          </p>}
        </header>
        <div className="guide-copy">
          {guide.image && (
            // The configured image is pre-sized for the static export.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={guide.image.url} width={guide.image.width} height={guide.image.height} alt={guide.image.alt} />
          )}
          <Markdown>{source}</Markdown>
        </div>
      </article>
      {related.length > 0 && (
        <section className="shell guide-content guide-related" aria-labelledby="related-guides">
          <h2 id="related-guides">{copy.related}</h2>
          <ul>{related.map(item => (
            <li key={item.id}><Link className="text-link" href={localePath(lang, `guides/${item.slug}`)} prefetch={false}>{item.title}</Link></li>
          ))}</ul>
        </section>
      )}
    </main>
  );
}
