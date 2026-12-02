# Website security

[Documentation](../README.md#documentation) · [Deployment](deployment.md)

## Boundary

Production serves static HTML, scripts and assets through Caddy. Next.js runs only for local
development and builds. SMS, sessions, authorization and rate limits belong to the
Rust API. Public source availability is not evidence that an independent audit has passed.

The account client uses same-origin cookies, no-store requests and rejects HTTP redirects.
A 25-second deadline remains active alongside caller cancellation. Account response identifiers
and deletion tokens are validated before use. Authentication and deletion data stay in memory;
neither localStorage nor sessionStorage is required, including for sign-out and account erasure.

Account/privacy handlers require the exact configured website origin on mutations and a valid
session for private actions. Cookies are HttpOnly, SameSite=Strict and host-scoped with Secure in
the production configuration. The current API retains the historical cookie/configuration names
documented in the [account guide](account.md). These observations are a code review, not a test
of the deployed API. No real SMS or production account operations were run for this website change.

## Static content security policy

The postbuild step scans the final HTML and computes SHA-256 hashes of its exact inline
script text. `.generated/security-headers.caddy` maps each exported path, trailing-slash
variant and index.html path to its policy. Unknown paths use the exported 404 page policy.
Headers are limited to 7,500 bytes per page. The CSP allows same-origin external scripts
and the page's approved hashes, with no unsafe-inline or unsafe-eval for scripts. Inline
event handlers are blocked through script-src-attr. Inline styles remain allowed because
the generated interface uses them; this is distinct from script execution.

The Caddyfile imports the generated map. The Dockerfile copies it from the same build as
the HTML. Deploy them atomically, including on rollbacks; never edit the HTML afterwards
without regenerating hashes. Do not add a fixed nonce or reintroduce an unsafe-inline
fallback. Missing generation makes the image/configuration fail rather than weaken policy.
Preserve the CSP through the outer proxy/CDN and keep cached HTML paired with its headers.

JSON-LD is serialized with literal less-than characters escaped, so text cannot close its
script element and create another HTML element. This defense is retained alongside CSP.

## Dependencies and environment files

The 2026-12-02 review moved Next.js and eslint-config-next from 16.4.1 to 16.4.6 and updated
the lint dependency paths for cross-spawn, zod and minimatch. The patch incorporates the security
fixes listed in the [Next.js 16.4.5 release](https://github.com/vercel/next.js/releases/tag/v16.4.5).
Both production-only and full pnpm registry audits returned zero known advisories on the new
lockfile. These results cover the JavaScript dependency graph at the time of the check. The
Caddy image, the runtime infrastructure and the Rust API have separate release checks.

`.gitignore` and `.dockerignore` exclude .env and .env.*. No example environment file is
created. Ignore rules cannot remove a file already committed or revoke a leaked secret:
any suspected historical exposure requires a separate review and rotation. No Git history
or private environment content was examined by this change.

References: [Next.js security release](https://nextjs.org/blog/nextjs-security-update-october-14-2026),
[braces advisory](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm),
[CSP script hashes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src).

## Checks

```bash
pnpm build
pnpm test:unit
pnpm test
pnpm exec playwright test --config=playwright.export.config.ts
pnpm audit --prod
pnpm audit
```

The export suite serves the built files with the generated policies on localhost. Two browser
scenarios exercise the language dialog and account page under the CSP, including blocking injected
scripts and event handlers. Checks without a browser validate hashes, header sizes and the 404
responses for retired URLs. The suite uses synthetic API responses and a local Node test server.

For the actual runtime, build and validate the image with Docker:

```bash
docker build -t histae-site .
docker run --rm --entrypoint caddy histae-site validate --config /etc/caddy/Caddyfile --adapter caddyfile
```

Caddy 2.11.7 was verified locally using the released binary and a local bind address with the
production configuration and generated export. The workflow defines a separate check using
the pinned Caddy image. After deployment, verify the CSP, cache and referrer headers, cookies
and API origin checks through the CDN. Exercise real account flows in the intended test environment.
