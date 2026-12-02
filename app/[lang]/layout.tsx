import type { Metadata } from "next";
import { brandIcons } from "../../lib/branding";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import "../globals.css";
import { PageShell } from "../../components/page-shell";
import { isLocale, locales, publicUrl } from "../../lib/site-config";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export const metadata: Metadata = {
  metadataBase: new URL(publicUrl),
  title: { default: "Histae", template: "%s · Histae" },
  icons: brandIcons,
};

export default async function LocaleLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ lang: string }> }>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  setRequestLocale(lang);
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body>
        <PageShell locale={lang}>{children}</PageShell>
      </body>
    </html>
  );
}
