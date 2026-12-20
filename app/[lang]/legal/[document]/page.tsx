import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalReader } from "../../../../components/legal-reader";
import {
  isLegalDocumentId,
  legalDocumentIds,
  readLegalArchive,
} from "../../../../lib/legal-documents";
import { createPathMetadata } from "../../../../lib/metadata";
import { isLocale, localizedHref } from "../../../../lib/site-config";

type LegalPageProps = { params: Promise<{ lang: string; document: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return legalDocumentIds.map((document) => ({ document }));
}

export async function generateMetadata({ params }: LegalPageProps): Promise<Metadata> {
  const { lang, document } = await params;
  if (!isLocale(lang) || !isLegalDocumentId(document)) return {};
  const t = await getTranslations({ locale: lang });
  const title = t(`footer.legalLinks.${document}`);
  const description = `${t("footer.legalTitle")} — ${t(`footer.legalLinks.${document}`)}. Histae.`;

  return createPathMetadata(lang, `legal/${document}`, title, description, { indexable: false });
}

export default async function LegalPage({ params }: LegalPageProps) {
  const { lang, document } = await params;
  if (!isLocale(lang) || !isLegalDocumentId(document)) notFound();
  setRequestLocale(lang);
  const [source, t] = await Promise.all([
    readLegalArchive(document, lang),
    getTranslations({ locale: lang }),
  ]);
  if (!source) throw new Error("Missing legal backup");

  return (
    <main id="main-content" tabIndex={-1} className="information-page legal-page">
      <div className="shell legal-content">
        <p className="eyebrow">{t("footer.legalTitle")}</p>
        <LegalReader key={lang + document} language={lang} slug={document} backup={source}
          title={t(`footer.legalLinks.${document}`)}
          labels={{ loading: t("legalReader.loading"), unavailable: t("legalReader.unavailable"), fallback: t("legalReader.fallback") }} />
      </div>
      <section className="shell page-closing">
        <Link className="text-link" href={localizedHref(lang, "home")}>
          {t("common.backHome")}<span aria-hidden="true"> →</span>
        </Link>
      </section>
    </main>
  );
}
