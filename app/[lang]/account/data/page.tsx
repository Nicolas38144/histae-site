import { AccountDataPage } from "../../../../components/account-data-page";
import { createLocalizedPage, type LocalizedPageProps } from "../../../../lib/localized-page";
import { getMessagesForLocale } from "../../../../messages";
import { createPathMetadata } from "../../../../lib/metadata";
import { accountDataPath, isLocale } from "../../../../lib/site-config";

export async function generateMetadata({ params }: LocalizedPageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const copy = getMessagesForLocale(lang).accountData;
  return {
    ...createPathMetadata(lang, accountDataPath, copy.title, copy.intro, { indexable: false }),
    referrer: "no-referrer" as const,
  };
}
export default createLocalizedPage(locale => {
  const messages = getMessagesForLocale(locale);
  return <AccountDataPage locale={locale} copy={messages.accountData} />;
});
