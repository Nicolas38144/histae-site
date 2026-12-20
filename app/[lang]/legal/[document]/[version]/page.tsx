import editions from "../../../../../docs/legal/editions/manifest.json";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import LegalMarkdown from "../../../../../components/legal-markdown";
import { isLegalDocumentId, readLegalArchive } from "../../../../../lib/legal-documents";
import { createPathMetadata } from "../../../../../lib/metadata";
import { isLocale } from "../../../../../lib/site-config";

export const dynamicParams = false;

export function generateStaticParams() {
  return editions.flatMap(({ slug, version, translations }) =>
    translations.map(({ language }) => ({ lang: language, document: slug, version })));
}

type Props = { params: Promise<{ lang: string; document: string; version: string }> };
export async function generateMetadata({ params }: Props) {
  const { lang, document, version } = await params;
  if (!isLocale(lang) || !isLegalDocumentId(document) ||
      !editions.some(e => e.slug === document && e.version === version)) return {};
  const t = await getTranslations({ locale: lang });
  const title = t("footer.legalLinks." + document);
  return createPathMetadata(lang, 'legal/' + document + '/' + version, title,
    title + " · " + version, { indexable: false });
}

export default async function ArchivedDocument({ params }: Props) {
  const { lang, document, version } = await params;
  if (!isLocale(lang) || !isLegalDocumentId(document)) notFound();
  const source = await readLegalArchive(document, lang, version);
  if (!source) notFound();
  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang });
  return (
    <main id="main-content" tabIndex={-1} className="information-page legal-page">
      <div className="shell legal-content">
        <p style={{ overflowWrap: "anywhere" }}>{version} · {lang} · SHA-256 {source.sha256}</p>
        <article className="legal-document" lang={lang}>
          <LegalMarkdown title={t("footer.legalLinks." + document)} markdown={source.markdown} />
        </article>
      </div>
    </main>
  );
}
