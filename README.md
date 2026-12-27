# Histae website

[www.histae.com](https://www.histae.com/) serves the public pages in French, English, Spanish and Italian.
Next.js builds static pages. The browser retrieves legal texts and performs account actions through
the same origin. The [deployment guide](docs/deployment.md#api-routing) describes the edge routes.

## Get started

Use Node.js 24 and the version of pnpm pinned in [package.json](package.json). Run from `histae-site`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the French home page](http://localhost:3000/fr/). The product pages and interactive demo
work without an API connection. For legal texts and account actions, start the API on port 8080 or
[select a different upstream](docs/development.md#connect-a-local-api). Use a test account.

## Where to make a change

| Change | Source | Check |
| --- | --- | --- |
| Navigation, reference prices or store availability | [Site configuration](config/site.json) | [Development](docs/development.md#content-and-translations) |
| Copy, screenshots or accessibility | [Translations](messages/) and [components](components/) | [Visual checks](docs/development.md#images-and-accessibility) |
| Legal text or translation | Dashboard → Documents légaux | [Publication and archives](docs/legal/README.md) |
| Child-safety standards | Localized site copy and publication date | [Child safety](docs/child-safety.md) |
| Removal of account data | [Web client](lib/web-client.ts) and API | [Account integration](docs/account.md) |
| Domain, routing, cache or indexing | [Deployment](docs/deployment.md) | [SEO checks](docs/seo-indexation.md) |

Use the [documentation index](docs/README.md) for release and troubleshooting steps.
Product and account questions go to [Histae support](mailto:support.histae@gmail.com).

## Source access

See the [Histae source-access terms](LICENSE.md) and [third-party notices](THIRD_PARTY_NOTICES.md).
