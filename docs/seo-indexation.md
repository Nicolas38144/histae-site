# SEO et indexation de Histae

| Document | Usage |
| --- | --- |
| [Audit](seo/AUDIT.md) | État initial, corrections, preuves et limites |
| [Contre-audit](seo/CONTRE-AUDIT.md) | Défauts reproduits, corrections et vérification de la version révisée |
| [Stratégie](seo/SEO-STRATEGY.md) | Intentions de recherche, concurrence, acquisition et suivi |
| [Checklist](seo/SEO-CHECKLIST.md) | Contrôles de publication et de mise en production |
| [Performance](seo/PERFORMANCE.md) | Mesures comparatives, budgets et accessibilité |
| [Guides](seo/CONTENT-ROADMAP.md) | Contenus publiables, sujets à traiter et workflow de traduction |
| [Déploiement](seo/DEPLOYMENT-SEO.md) | Caddy, crawl HTTP, Search Console, Bing et stores |

Le sitemap recense uniquement les URL canoniques indexables sous `https://www.histae.com`. Le site commercial et les standards de protection des mineurs existent en français, anglais, espagnol et italien. Les guides sont exportés selon les traductions publiées. Les documents juridiques et la gestion du compte restent publics et explorables avec `noindex, follow`.

Le build lance l’audit de l’export avant de générer la CSP. Le compteur de pages localisées comprend aussi les pages `noindex`. Utiliser `pnpm seo:check` pour contrôler un export déjà créé et `pnpm seo:crawl` pour contrôler les réponses d’un serveur. L’inspection Search Console et Bing sert à confirmer l’indexation effective après déploiement.
