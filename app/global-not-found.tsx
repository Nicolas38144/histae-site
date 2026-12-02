import type { Metadata } from "next";
import { brandIcons } from "../lib/branding";
import { localeConfig, locales, publicUrl } from "../lib/site-config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(publicUrl),
  title: "Page introuvable · Histae",
  robots: { index: false, follow: true },
  icons: brandIcons,
};

export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body>
        <main className="shell page-intro" id="main-content">
          <h1>Page introuvable</h1>
          <p>Cette adresse ne correspond à aucune page de Histae. Revenez à l’accueil dans votre langue.</p>
          <ul className="language-list">
            {locales.map(locale => (
              <li key={locale}><a className="text-link" href={`/${locale}/`} lang={locale}>{localeConfig[locale].label}</a></li>
            ))}
          </ul>
        </main>
      </body>
    </html>
  );
}
