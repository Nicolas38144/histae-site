# SEO et indexation

Le site publie les mêmes routes en français, anglais, espagnol et italien. Les pages indexables
sont l’accueil, les fonctionnalités, les tarifs, la sécurité, le téléchargement, la FAQ et les
standards de protection des mineurs. Le [sitemap](https://www.histae.com/sitemap.xml) contient
28 URL, soit sept par langue.

Les documents juridiques et la page de gestion du compte sont accessibles et explorables avec
`noindex, follow`. Ils restent hors du sitemap et ne déclarent pas de variantes `hreflang`.
Le fichier `public/robots.txt` autorise l’exploration et indique l’adresse du sitemap.

## Modifier une page

`config/site.json` définit les routes, les langues et le domaine canonique. `lib/seo-routes.ts`
fournit les routes attendues au sitemap et à l’audit. Pour chaque page indexable,
`lib/metadata.ts` produit une URL canonique dans la langue de la page, avec le slash final,
et les variantes réciproques `hreflang`. La variante française porte aussi `x-default`.
Le sitemap publie les mêmes variantes. [Documentation Google sur les pages localisées](https://developers.google.com/search/docs/specialty/international/localized-versions)

Les titres et descriptions des pages produit se trouvent dans `messages/{locale}/common.json`.
Chaque accueil inclut les données structurées du site, de la page et de l’application via
`components/structured-data.tsx`. Pour une modification de contenu, relire le titre, la description,
le H1, les liens et les alternatives d’image dans les quatre langues.

## Contrôler un déploiement

Le build vérifie le HTML, le sitemap, les traductions, les métadonnées, les données structurées,
les liens et les ressources avant de générer la CSP. Pour examiner un export déjà construit,
lancer la première commande. Pour vérifier ce que reçoit un visiteur, lancer la seconde après
déploiement. Le contrôle HTTP vérifie aussi les redirections, les 404, les en-têtes et les directives
des robots. [Configuration de Caddy et du proxy](deployment.md#routing-and-caching)

```sh
pnpm seo:check --json .generated/seo-export-report.json
pnpm seo:crawl https://www.histae.com --json=.generated/seo-production.json
```

Soumettre le sitemap dans Search Console et Bing Webmaster Tools. Dans Search Console, inspecter
l’URL finale en HTTPS avec `www` et le slash de fin. Comparer l’URL canonique déclarée à celle
retenue par Google et examiner les exclusions qui touchent des pages censées être indexées.
[Inspection des URL dans Search Console](https://support.google.com/webmasters/answer/9012289?hl=fr)

Si un changement touche le chargement, comparer plusieurs mesures Lighthouse avec le même
profil mobile sur un export servi par Caddy. Le build signale les pages dont le JavaScript initial
compressé dépasse 200 Kio. Les données de terrain de Search Console décrivent l’expérience
des visiteurs.
