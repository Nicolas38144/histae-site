import { readFile } from "node:fs/promises";
import editions from "../../../../../docs/legal/editions/manifest.json";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { isLegalDocumentId } from "../../../../../lib/legal-documents";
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
  const edition = editions.find(e => e.slug === document && e.version === version);
  const translation = edition?.translations.find(item => item.language === lang);
  if (!translation) notFound();
  setRequestLocale(lang);
  const t = await getTranslations({ locale: lang });
  const source = await readFile('docs/legal/editions/' + version + '/' + lang + '.md', 'utf8');
  return (
    <main id="main-content" tabIndex={-1} className="information-page legal-page">
      <div className="shell legal-content">
        <p style={{ overflowWrap: "anywhere" }}>{version} · {lang} · SHA-256 {translation.sha256}</p>
        <article className="legal-document" lang={lang}>
          <Markdown remarkPlugins={[remarkGfm]} components={{
            table: ({ children }) => (
              <div className="legal-table-scroll" role="region" aria-label={t("footer.legalLinks.privacy-policy")} tabIndex={0}>
                <table>{children}</table>
              </div>
            ),
          }}>{source}</Markdown>
        </article>
      </div>
    </main>
  );
}
