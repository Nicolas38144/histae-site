# Legal publications

PostgreSQL is the source of truth for the six documents in French, English, Spanish and Italian.
A superadmin edits the four translations together in the dashboard, saves a draft, reviews it
and publishes it with its review reference. Updating a review reference alone does not publish text.

The site exports a reader at /{language}/legal/{slug}/. It fetches GET /api/public/legal
on the same origin. Caddy routes /{language}/legal/{slug}/{version}/ to the same reader
without changing the browser URL. The reader requests that exact version, checks its
identity and SHA-256 digest and offers a retry if the fetch or validation fails.

The site ships no legal texts. The initial editions come from API migration 012.
Back up PostgreSQL to preserve all subsequent publications, drafts and consent records.
Deploy the API and reverse proxy before the site. Publishing from the dashboard requires
no rebuild. For local development, set HISTAE_API_DEV_UPSTREAM if the API is not at
http://127.0.0.1:8080 and run pnpm dev.
