import Link from "next/link";
import { notFound } from "next/navigation";
import { getGuides, guideIndexCopy, guideIndexPaths } from "../../../lib/guides";
import { createLocalizedPage, type LocalizedPageProps } from "../../../lib/localized-page";
import { createPathMetadata } from "../../../lib/metadata";
import { localePath } from "../../../lib/seo-routes";
import { isLocale } from "../../../lib/site-config";

export function generateStaticParams() {
  return Object.keys(guideIndexPaths).map(lang => ({ lang }));
}

export async function generateMetadata({ params }: LocalizedPageProps) {
  const { lang } = await params;
  if (!isLocale(lang) || !guideIndexPaths[lang]) return {};
  const copy = guideIndexCopy[lang];
  return createPathMetadata(lang, "guides", copy.title, copy.description, { paths: guideIndexPaths });
}

export default createLocalizedPage(locale => {
  if (!guideIndexPaths[locale]) notFound();
  const copy = guideIndexCopy[locale];
  return (
    <main id="main-content" tabIndex={-1} className="information-page">
      <header className="shell page-intro">
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
      </header>
      <ul className="shell guide-list">
        {getGuides(locale).map(guide => (
          <li key={guide.id}>
            <p className="eyebrow">{guide.category}</p>
            <h2><Link className="text-link" href={localePath(locale, `guides/${guide.slug}`)} prefetch={false}>{guide.title}</Link></h2>
            <p>{guide.description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
});
