import { readFile } from "node:fs/promises";
import editions from "../docs/legal/editions/manifest.json";
import siteConfig from "../config/site.json";
import type { Locale } from "./site-config";

const legalDocuments = siteConfig.legalDocuments;

type LegalDocumentId = keyof typeof legalDocuments;

export function isLegalDocumentId(value: string): value is LegalDocumentId {
  return Object.prototype.hasOwnProperty.call(legalDocuments, value);
}

export const legalDocumentIds = Object.keys(legalDocuments).filter(isLegalDocumentId);

export function legalDocumentHref(locale: Locale, document: LegalDocumentId): string {
  return `/${locale}/legal/${document}/`;
}

// A versioned URL must never fall back to another edition.
export async function readLegalArchive(document: LegalDocumentId, locale: Locale, version?: string) {
  const snapshot = editions.find(item =>
    item.slug === document && (version === undefined || item.version === version));
  const translation = snapshot?.translations.find(item => item.language === locale);
  if (!snapshot || !translation) return null;
  const markdown = await readFile("docs/legal/editions/" + snapshot.version + "/" + locale + ".md", "utf8");
  return { version: snapshot.version, sha256: translation.sha256, markdown };
}
