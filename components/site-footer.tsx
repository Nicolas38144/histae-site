import Link from "next/link";
import { BrandSignature } from "./brand-signature";
import { getTranslations } from "next-intl/server";
import { accountDataHref, childSafetyHref, localizedHref, supportEmail, type Locale, type SiteRouteId } from "../lib/site-config";
import { legalDocumentHref, legalDocumentIds } from "../lib/legal-documents";

const footerGroups: Array<{ titleKey: "exploreTitle" | "projectTitle"; routes: SiteRouteId[] }> = [
  { titleKey: "exploreTitle", routes: ["home", "feature", "pricing"] },
  { titleKey: "projectTitle", routes: ["security", "faq", "download"] },
];

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });
  const navigationLabels: Record<SiteRouteId, string> = {
    home: t("nav.home"),
    feature: t("nav.feature"),
    pricing: t("nav.pricing"),
    security: t("nav.security"),
    faq: t("nav.faq"),
    download: t("nav.download"),
  };

  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div className="footer-brand">
          <Link className="wordmark" href={localizedHref(locale, "home")} aria-label="Histae" prefetch={false}><BrandSignature /></Link>
          <p className="footer-tagline">{t("footer.line")}</p>
          <p className="footer-summary">{t("footer.summary")}</p>
          <p><a className="text-link" href={`mailto:${supportEmail}`}>{supportEmail}</a></p>
        </div>

        <nav className="footer-navigation" aria-label={t("footer.navigation")}>
          {footerGroups.map((group) => (
            <div className="footer-column" key={group.titleKey}>
              <h2>{t(`footer.${group.titleKey}`)}</h2>
              <ul>
                {group.routes.map((routeId) => (
                  <li key={routeId}>
                    <Link href={localizedHref(locale, routeId)} prefetch={false}>{navigationLabels[routeId]}</Link>
                  </li>
                ))}
                {group.titleKey === "projectTitle" ? (
                  <li><Link href={`${localizedHref(locale, "security")}#source-code`} prefetch={false}>{t("transparency.footerLink")}</Link></li>
                ) : null}
              </ul>
            </div>
          ))}
        </nav>

        <div className="footer-status">
          <p className="footer-status-label">{t("footer.statusLabel")}</p>
          <p className="footer-status-value"><span aria-hidden="true" />{t("footer.status")}</p>
          <p>{t("footer.availability")}</p>
        </div>

        <nav className="footer-column footer-legal" aria-label={t("footer.legalTitle")}>
          <h2>{t("footer.legalTitle")}</h2>
          <ul>
            <li><Link href={childSafetyHref(locale)} prefetch={false}>{t("childSafety.footer")}</Link></li>
            <li><Link href={accountDataHref(locale)} prefetch={false}>{t("accountData.footer")}</Link></li>
            {legalDocumentIds.map((document) => (
              <li key={document}>
                <Link href={legalDocumentHref(locale, document)} prefetch={false}>
                  {t(`footer.legalLinks.${document}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="shell footer-bottom">
        <p>© {new Date().getFullYear()} Histae. {t("footer.rights")}</p>
        <p>{t("footer.madeFor")}</p>
      </div>
    </footer>
  );
}
