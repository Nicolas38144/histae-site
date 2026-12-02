# SEO et indexation de Histae

| Document | Usage |
| --- | --- |
| [Stratégie](seo/SEO-STRATEGY.md) | Intentions de recherche, concurrence, acquisition et suivi |
| [Checklist](seo/SEO-CHECKLIST.md) | Contrôles de publication et de mise en production |
| [Performance](seo/PERFORMANCE.md) | Mesures comparatives, budgets et accessibilité |
| [Déploiement](seo/DEPLOYMENT-SEO.md) | Caddy, crawl HTTP, Search Console, Bing et stores |

## Pages et langues

L’export contient 56 pages localisées en français, anglais, espagnol et italien. Le sitemap
recense 28 URL canoniques, soit sept par langue. Il couvre l’accueil, les fonctionnalités,
les tarifs, la sécurité, le téléchargement, la FAQ et les standards de protection des mineurs.
Les 24 documents juridiques localisés et les quatre pages de gestion du compte restent
publiquement accessibles avec `noindex, follow`.

Les routes et les langues viennent de `config/site.json`. `lib/seo-routes.ts` partage le même
périmètre entre le sitemap et son audit. Chaque page indexable déclare sa propre canonical et
les variantes linguistiques réciproques. La version française sert de `x-default`.

## Vérification

Le build vérifie le HTML et le sitemap avant de générer la CSP. `pnpm seo:check` contrôle les
pages déjà exportées, leurs métadonnées et données structurées, les liens, les ancres, les
ressources, les attributs `alt` et les traductions. Le [déploiement SEO](seo/DEPLOYMENT-SEO.md)
décrit le crawl HTTP avec `pnpm seo:crawl`, qui contrôle le comportement de Caddy et du CDN.

Après publication, inspecter les URL prioritaires dans Search Console et Bing pour vérifier
leur exploration, l’URL canonique retenue et leur indexation.
