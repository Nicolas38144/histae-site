# SEO and indexing

The [route inventory](../lib/seo-routes.ts) combines [site configuration](../config/site.json)
with the four supported languages. The [sitemap](https://www.histae.com/sitemap.xml) contains
28 URLs, seven per language. These are home, features, pricing, security, download, FAQ and
child-safety standards. The six legal readers and the account page are public with
`noindex, follow`. They do not receive sitemap entries or alternate-language metadata.
Archived versions use the same reader. Never add one sitemap entry per edition.

<a id="modifier-une-page"></a>
## Change a page

For each indexable page, [metadata](../lib/metadata.ts) supplies a canonical URL with the locale
and a trailing slash. Check reciprocal `hreflang` links and the French `x-default`. The sitemap
uses the same alternates. Product metadata comes from `messages/{locale}/common.json`.
The home page includes structured data for the site, page and app. Review titles, descriptions,
headings, links and image alternatives in all four languages.

<a id="contrôler-un-déploiement"></a>
## Verify a deployment

Run [the build](development.md#checks) before the export audit. The second command checks the
public site through the edge. Run it after deployment.

```sh
pnpm seo:check --json .generated/seo-export-report.json
pnpm seo:crawl https://www.histae.com --json=.generated/seo-production.json
```

Compare the final HTTPS URL, redirects, 404 responses, headers, robots directives and canonical
links with the export. `public/robots.txt` publishes the sitemap address. Check the URL selected
by Google in [Search Console](https://support.google.com/webmasters/answer/9012289?hl=en)
and investigate exclusions for pages intended for indexing.

For performance changes compare repeated measurements using the same mobile profile and Caddy
configuration. The build flags initial compressed JavaScript above 200 KiB. See the
[deployment guide](deployment.md#routing-and-caching) for server behavior.
