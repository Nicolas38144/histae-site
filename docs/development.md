# Development

The [README](../README.md#get-started) lists the prerequisites and startup commands.

## Connect a local API

`pnpm dev` uses the [Next.js rewrites](../next.config.ts) for the legal reader and account page.
To exercise them against another local API,
set `HISTAE_API_DEV_UPSTREAM` in `.env.local` to its origin, with no trailing slash. The default is
`http://127.0.0.1:8080`. Restart Next.js after changing it. The API must accept the exact origin
open in the browser, including its scheme, host and port. See the [account contract](account.md).

## Pages and navigation

The site uses Next.js App Router, React, strict TypeScript and next-intl. `app/[lang]/` contains
the localized page entry points, while `components/` holds the layouts and presentation.
`app/[lang]/layout.tsx` enumerates the locales for static export and applies the shared header and
footer through `PageShell`. Pages render at build time. Interactive parts such as the language dialog,
FAQ search, product demo and account form use client components. The demo uses a sample profile
and keeps the photo sharing choices in memory.
Edit sample profiles in `messages/{locale}/home.json` and `discovery.json`. Refresh the feed and
profile screenshots when changing the bios of Léa or Camille. The same text provides their image alternatives.

`config/site.json` defines route paths, languages and which product pages appear in the main menu.
The header uses those navigation flags, and the footer defines its own groups, including the FAQ and
legal links. The language selector changes the first path segment so visitors stay on the
corresponding page. `app/(redirect)/` supplies the static language picker at the root.
With JavaScript, that page redirects using the browser’s language settings.
[Caddy handles root requests on the deployed site](deployment.md#routing-and-caching).

## Content and translations

`messages/{locale}/` holds the visible copy and metadata. Add or change the same keys in `fr`, `en`,
`es` and `it`. `messages/index.ts` checks the message shape and `i18n/request.ts` configures next-intl
with French as its fallback. Use stable IDs for code and links, and review the rendered text in each
language.

App availability, reference EUR prices and credit limits are maintained in `config/site.json`.
The pricing cards read that configuration at build time and link to app availability. The mobile
store supplies the actual purchase price. Recheck availability copy and store links when publishing
a change to the launch status. The [legal content guide](legal/README.md) explains how the site reads publications from the API.

The site displays Free, Premium Monthly (€5 per month) and Premium Annual (€48 per year)
from two plan definitions. Free includes two weekly credits, room for three ad credits and
a cap of five successful continuations per week. Compare these values with `GET /api/plans`
when changing the catalogue. The site does not initiate a purchase.

The Android link currently targets an invitation-only Play listing. The iOS entry is in preparation.
Change `mobilePlatforms` and the related copy together when availability changes.

## Images and accessibility

`public/branding/` contains the logo, icons and social image. `lib/branding.ts` defines the metadata
for the icons and share image, and `app/manifest.ts` defines the manifest icons. Colours, type and
responsive layouts are in `app/globals.css`.

Supply `{fr,en,es,it}/{feed,profile,credits,privacy}.png` at 780 × 1688 px. Capture the full
390 × 844 Flutter view at 2×, including the toolbar and bottom navigation. Use the sample bios above
and omit chat previews. The feed and profile tabs already include the app navigation. For the
website previews of Credits and Consents, render the pages inside a preview-only Scaffold with
`MainNavigationBar` below the body and `MainTab.profile` selected. The mobile app itself opens
these pages on separate routes. Check the bottom labels in all four languages before converting.

```sh
node scripts/export-app-screenshots.mjs /path/to/website-screenshots
```

The converter writes 320 and 780 px WebP variants in `public/images/app/` and updates their
cache versions in `config/app-screenshots.json`. Keep both outputs in the change.
`pnpm test:unit` checks the set of 32 WebP files and compares their SHA-256 prefixes
with every entry in the cache manifest. Review the
localized alternatives in `messages/{locale}/home.json` if a screen changes. Use empty alternatives
for decorative images, including the logos inside already named links.

When changing navigation or layout, check focus order, visible focus, the skip link, the Escape key
in the language dialog and native mobile navigation. Review narrow screens and 200% zoom. For
changes to a form or dialog, check labels, focus and status announcements with a screen reader.

## Checks

The [CI workflow](../.github/workflows/site.yml) runs on pull requests, pushes to `main`,
manual requests and Mondays at 05:00 UTC. It checks tracked files, types, lint, unit tests
and high-severity dependency advisories. A second job builds the site and runs both browser
suites in Chromium. A third builds the Docker image, validates Caddy and crawls the local
container. Both builds check the files served to visitors.

The production job stores intermediate Docker layers in the GitHub Actions cache. The
Dockerfile copies the package manifests and lockfile before the application source, so a
source-only change can reuse the layer containing the installed dependencies.

Type checking runs `next typegen`. The export suite needs `pnpm build` to generate `out/`
and the CSP map.

```sh
pnpm build
pnpm typecheck
pnpm lint
pnpm test:unit
```

Unit checks cover the SEO parser, JSON-LD serialization, API response validation and request
handling. Playwright runs the account and keyboard navigation scenarios against a local
development server. The export suite serves the build with its generated CSP and checks hashes,
404s and browser behavior. It checks localized screenshots and their alternative text at
375 × 667 and 1280 × 720, and exercises the photo sharing demo with the keyboard.
The account browser tests use simulated responses for signed-out links and erasure flows.

```sh
pnpm exec playwright install chromium
pnpm test
pnpm exec playwright test --config=playwright.export.config.ts
```

To use an existing Microsoft Edge installation, set `PLAYWRIGHT_CHANNEL=msedge` in the shell that
runs the tests and skip the Chromium installation. The two suites use ports 3107 and 3113.
`.next/`, `out/` and `.generated/` are generated locally. See the [release checks](deployment.md#release-checks)
for verification with Caddy and a connected API.
