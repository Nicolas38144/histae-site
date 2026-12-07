import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getCommercialValues } from "../lib/plans";
import { localizedHref, type Locale } from "../lib/site-config";
import { getMessagesForLocale } from "../messages";
import { StructuredData } from "./structured-data";
import { AppScreenshot } from "./app-screenshot";
import { ConversationMessages } from "./product-demo/demo-panels";

export async function HomePage({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const { home, discovery } = getMessagesForLocale(locale);
  const availability = localizedHref(locale, "download");
  const features = localizedHref(locale, "feature");
  const demo = `${features}#demo`;
  const pricing = localizedHref(locale, "pricing");
  const security = localizedHref(locale, "security");

  return (
    <main id="main-content" className="home-page" tabIndex={-1}>
      <StructuredData locale={locale} />
      <section className="hero shell screenshot-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">{home.eyebrow}</p>
          <h1 id="hero-title">{home.title}</h1>
          <p className="hero-intro">{home.intro}</p>
          <div className="hero-actions">
            <Link className="button button-primary" href={availability}>{home.primary}</Link>
            <Link className="text-link" href={demo}>{discovery.try}<span aria-hidden="true"> →</span></Link>
          </div>
          <p className="hero-status">{home.status}</p>
        </div>
        <AppScreenshot locale={locale} screen="feed" priority />
      </section>
      <section className="shell home-scene" aria-labelledby="scene-title">
        <div className="section-heading">
          <h2 id="scene-title">{home.scene.title}</h2>
          <p>{home.scene.intro}</p>
        </div>
        <figure>
          <ConversationMessages copy={discovery} />
          <figcaption>{home.scene.caption}</figcaption>
        </figure>
      </section>
      <section className="shell home-journey" aria-labelledby="journey-title">
        <div className="section-heading"><h2 id="journey-title">{home.journey.title}</h2></div>
        <ol>
          {Object.values(home.journey.steps).map(step => (
            <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>
          ))}
        </ol>
        <Link className="text-link" href={features}>{home.journey.link}<span aria-hidden="true"> →</span></Link>
      </section>
      <section className="shell home-profiles" aria-labelledby="profiles-title">
        <div className="section-heading">
          <h2 id="profiles-title">{home.profiles.title}</h2>
          <p>{home.profiles.intro}</p>
          <Link className="text-link" href={`${features}#writing-guide`}>{home.profiles.link}<span aria-hidden="true"> →</span></Link>
        </div>
        <ul aria-label={home.profiles.examplesLabel}>
          {Object.values(home.profiles.examples).map(example => <li key={example.name}>
            <p className="profile-name">{example.name}</p>
            <blockquote>{example.line}</blockquote>
          </li>)}
        </ul>
      </section>
      <section className="shell home-answers" aria-labelledby="answers-title">
        <div className="section-heading"><h2 id="answers-title">{home.answers.title}</h2></div>
        <div className="story-details">
          <details>
            <summary>{home.answers.timing.title}<span aria-hidden="true">+</span></summary>
            <p>{home.answers.timing.text}</p>
            <p><Link className="text-link" href={`${features}#story-conversationWindow`}>{home.answers.timing.link}<span aria-hidden="true"> →</span></Link></p>
          </details>
          <details>
            <summary>{home.answers.price.title}<span aria-hidden="true">+</span></summary>
            <p>{t("answers.price.text", getCommercialValues())}</p>
            <p><Link className="text-link" href={pricing}>{home.answers.price.link}<span aria-hidden="true"> →</span></Link></p>
          </details>
          <details>
            <summary>{home.answers.nearby.title}<span aria-hidden="true">+</span></summary>
            <p>{home.answers.nearby.text}</p>
          </details>
          <details>
            <summary>{home.answers.privacy.title}<span aria-hidden="true">+</span></summary>
            <p>{home.answers.privacy.text}</p>
            <p><Link className="text-link" href={`${security}#privacy`}>{home.answers.privacy.link}<span aria-hidden="true"> →</span></Link></p>
          </details>
        </div>
      </section>
      <section className="shell closing-section" aria-labelledby="closing-title">
        <h2 id="closing-title">{home.closingTitle}</h2><p>{home.closingText}</p>
        <div className="hero-actions">
          <Link className="button button-primary" href={availability}>{home.primary}</Link>
          <Link className="text-link" href={demo}>{discovery.try}<span aria-hidden="true"> →</span></Link>
        </div>
      </section>
    </main>
  );
}
