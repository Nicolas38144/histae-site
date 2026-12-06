# Histae website

Histae’s public site presents the mobile app in French, English, Spanish and Italian.
It also hosts the legal pages, child-safety standards and account data controls.

## Get started

Use Node.js 24 and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the French home page](http://localhost:3000/fr/) or use the port printed by Next.js.
The public pages work with the site running on its own. Account actions need a compatible API.

## Documentation

- [Development](docs/development.md) covers pages, translations, images and tests.
- [Web account integration](docs/account.md) specifies the browser-to-API contract.
- [Deployment](docs/deployment.md) covers the static export, Caddy and release checks.
- [SEO et indexation](docs/seo-indexation.md) describes the sitemap and indexing policy.
- [Legal content](docs/legal/README.md) and [child safety](docs/child-safety.md) describe their publication and review.

The live site is [www.histae.com](https://www.histae.com/). Contact [Histae support](mailto:support.histae@gmail.com) for account or product questions.

## Source access

See the [Histae source-access terms](LICENSE.md) and [third-party notices](THIRD_PARTY_NOTICES.md).
