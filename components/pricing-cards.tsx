import { getTranslations } from "next-intl/server";
import { getPricingCards } from "../lib/pricing";
import { localizedHref, type Locale } from "../lib/site-config";
import { getMessagesForLocale } from "../messages";
import { PricingCard } from "./pricing-card";

export async function PricingCards({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "pricing" });
  const { home, pricing } = getMessagesForLocale(locale);
  const plans = getPricingCards(locale, pricing, t);
  return <>
    <div className="pricing-grid">
      {plans.map(plan => <PricingCard key={plan.id} plan={plan}
        action={{ href: localizedHref(locale, "download"), label: home.primary }} />)}
    </div>
    <p className="pricing-source">{t("storePrices")}</p>
  </>;
}
