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

// The static export carries a read-only rescue copy, never a draft.
export async function readLegalBackup(document: LegalDocumentId, locale: Locale) {
  const snapshot = editions.find(item => item.slug === document);
  const translation = snapshot?.translations.find(item => item.language === locale);
  if (!snapshot || !translation) throw new Error("Missing legal backup");
  const markdown = await readFile(`docs/legal/editions/${snapshot.version}/${locale}.md`, "utf8");
  return { version: snapshot.version, sha256: translation.sha256, markdown };
}
