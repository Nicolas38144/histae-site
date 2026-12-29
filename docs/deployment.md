# Deployment

`pnpm build` creates the Next.js static export in `out/`. The postbuild checks the export and
writes `.generated/security-headers.caddy`. Use Node.js 24 for local development, as in the
[CI jobs](../.github/workflows/site.yml) that run Node.js directly.
The [Dockerfile](../Dockerfile) builds the site with Node.js 26
and serves the result from `/srv` using its pinned Caddy image. The container runs as UID/GID 1000 on HTTP port 80.
Terminate public HTTPS at the edge.

```sh
docker build -t histae-site .
docker run --rm --entrypoint caddy histae-site validate --config /etc/caddy/Caddyfile --adapter caddyfile
docker run --rm -p 127.0.0.1:8081:80 histae-site
```

For a native Caddy deployment, use the same `Caddyfile` and `caddy-common.caddy`. Serve the export
from `/srv`, or adapt the root to the installation. Copy the generated map beside the Caddyfile
as `security-headers.caddy`. Deploy or roll back the export and the map together.

## API routing

The local Docker example serves the static export only. In production the
`histae-reverse-proxy` project handles three cases before the static fallback.

| Request on `www.histae.com` | Destination and expected behavior |
| --- | --- |
| `GET` or `HEAD /api/public/legal` | API with the original query and without browser cookies or authorization |
| `/{lang}/legal/{slug}/{version}/` | Edge checks the edition via API HEAD. For a known edition it serves the unversioned reader at the original browser URL. Unknown editions return 404 |
| `/api/web/account/*` and `/api/web/privacy/*` | Account API with the browser origin and session cookie |

Verify the [archive flow](legal/README.md#check-a-release) through the edge. A standalone
site container does not implement these routes. The development server uses its own rewrites.

On `https://www.histae.com`, route `/api/web/account/*` and `/api/web/privacy/*` to the account API
before routing the rest of the host to the static container. Preserve HTTP methods, paths, request
bodies, `Origin` and cookies, as well as the upstream status, `Set-Cookie` and cache headers.
Bypass CDN caching for both API prefixes. The expected API setting is
`WEB_ACCOUNT_ORIGIN=https://www.histae.com`. It matches the origin used by the browser.
The [account integration contract](account.md) covers requests and responses.

## Routing and caching

Caddy redirects `histae.com` to `www.histae.com` with HTTP 308 and preserves the path and query.
On the canonical host, the root sends a 302 to the first supported language in `Accept-Language`
with nonzero weight. French is the fallback. The response preserves the query and sends
`Vary: Accept-Language` and `Cache-Control: private, no-store`. Existing localized `index.html`
URLs redirect to their directory URLs.
Unknown paths serve the language fallback page with HTTP 404.

At the origin, `/_next/static/` files have an immutable one-year cache lifetime and other assets
matched in `Caddyfile` have a one-day lifetime. The account page uses `no-store`, `no-referrer`
and `X-Robots-Tag: noindex, follow`. Caddy adds `no-transform` to HTML responses. At the edge,
preserve the HTML, its CSP and the original contact links.

## Security headers and logs

`scripts/security-headers.mjs` hashes inline scripts in the final HTML and maps the resulting
Content Security Policy to each page and its path variants. Unknown paths use the 404 policy.
The script policy permits same-origin scripts and the generated hashes. Inline event handlers
are disabled. Rebuild before changing the deployed HTML or its scripts.

Caddy also sets anti-framing, MIME sniffing and browser permission headers, and blocks dotfiles
and source maps. `caddy-common.caddy` drops full requests and response headers from access logs.
Review proxy and CDN logs separately for sensitive paths, query strings and cookies. Keep
secrets out of the export and the container build context.

## Update an existing Histae installation

From the common project directory on a configured server, use the targeted deployment script
after preparing the new sources and retaining the last working image.

```sh
sudo bash histae-scripts/reset-site.sh --production
```

For the first deployment of API-backed legal pages, deploy the API and edge routes before the
reader. Publishing a new edition of an existing document does not require this command.

## Release checks

1. Run the [development checks](development.md#checks). After changing dependencies, run
   `pnpm audit --prod` for production npm dependencies and `pnpm audit` for the full tree.
2. Run `pnpm seo:crawl http://127.0.0.1:8081` against the local Caddy container to check HTTP
   behavior. Keep the previous image or the matching export and CSP map for rollback.
3. After deployment, run the [public SEO checks](seo-indexation.md#contrôler-un-déploiement).
   Verify that the edge preserves the security and cache headers. Check HTTPS, the support links,
   the public policies and the child-safety page without a session.
4. In a test environment, check SMS sign-in, session expiry, partial deletion, an account erasure
   request and sign-out. Verify cookie attributes and cache bypass through the actual proxy.
