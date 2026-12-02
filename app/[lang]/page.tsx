import { HomePage } from "../../components/home-page";
import { createLocalizedPage, createPageMetadata } from "../../lib/localized-page";

export const generateMetadata = createPageMetadata("home");
export default createLocalizedPage((locale) => <HomePage locale={locale} />);
