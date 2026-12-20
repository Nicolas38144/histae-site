# Legal publications

PostgreSQL is the source of truth for the six documents in French, English, Spanish and Italian.
A superadmin edits the four translations together in the dashboard, saves a draft, reviews it
and publishes it with its review reference. Updating a review reference alone does not publish text.

The general URL /{language}/legal/{slug}/ reads GET /api/public/legal on the same origin.
The proxy must route that exact endpoint to the API. Versioned links include /{version}/.
The proxy serves existing archives directly and validates newer versions against the API before
serving the reader. A reader opened for a specific version never substitutes a different edition.

Keep editions/ immutable. Its manifest and 24 Markdown files reproduce the pre-migration archive
and provide a labelled backup for general URLs during an API outage. They must match the initial
seed in API migration 012. Run pnpm run build to verify the export. New publications require
neither edits here nor a new site build. Deploy the API and the proxy before enabling the reader.
