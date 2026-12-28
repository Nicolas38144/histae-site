import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { localizedHref, mobilePlatforms, type Locale } from "../lib/site-config";
import { getMessagesForLocale } from "../messages";
import { ProfilePreview } from "./profile-preview";

export async function DownloadPage({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });
  const { home, discovery, pages } = getMessagesForLocale(locale);
  const page = pages.download;
  return (
    <main id="main-content" tabIndex={-1} className="information-page availability-page">
      <section className="shell page-intro" aria-labelledby="page-title">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1 id="page-title">{page.title}</h1>
        <p>{page.intro}</p>
      </section>
      <section className="shell availability-platforms" aria-labelledby="platforms-title">
        <h2 id="platforms-title" className="visually-hidden">{page.platformsTitle}</h2>
        <article className="availability-platform availability-android" aria-labelledby="android-title">
          <p className="eyebrow">{page.android.label}</p>
          <h2 id="android-title">{page.android.status}</h2>
          <p>{page.android.text}</p>
          <p className="availability-access" id="android-access">{page.android.access}</p>
          <a className="button button-primary" href={mobilePlatforms.android.testUrl} aria-describedby="android-access">
            {page.android.action}
          </a>
        </article>
        <article className="availability-platform" aria-labelledby="ios-title">
          <p className="eyebrow">{page.ios.label}</p>
          <h2 id="ios-title">{page.ios.status}</h2>
          <p>{page.ios.text}</p>
        </article>
      </section>
      <section className="shell availability-previews" aria-labelledby="previews-title">
        <h2 id="previews-title">{page.previewTitle}</h2>
        <div className="launch-gallery">
          <ProfilePreview profile={home.preview} caption={home.profiles.caption} />
          <ProfilePreview profile={discovery} caption={home.profiles.caption} />
        </div>
      </section>
      <section className="shell page-closing">
        <p>{page.footerNote}</p>
        <Link className="text-link" href={localizedHref(locale, "home")}>{t("common.backHome")}<span aria-hidden="true"> →</span></Link>
      </section>
    </main>
  );
}
