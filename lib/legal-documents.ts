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
