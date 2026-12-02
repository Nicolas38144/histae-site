# SEO et indexation de Histae

| Document | Usage |
| --- | --- |
| [Audit](seo/AUDIT.md) | État initial, corrections, preuves et limites |
| [Contre-audit](seo/CONTRE-AUDIT.md) | Défauts reproduits, corrections et vérification de la version révisée |
| [Stratégie](seo/SEO-STRATEGY.md) | Intentions de recherche, concurrence, acquisition et suivi |
| [Checklist](seo/SEO-CHECKLIST.md) | Contrôles de publication et de mise en production |
| [Performance](seo/PERFORMANCE.md) | Mesures comparatives, budgets et accessibilité |
| [Déploiement](seo/DEPLOYMENT-SEO.md) | Caddy, crawl HTTP, Search Console, Bing et stores |

Le sitemap recense 28 URL canoniques indexables sous `https://www.histae.com`, à raison de sept par langue. Les documents juridiques et la gestion du compte restent publics et explorables avec `noindex, follow`. Les anciennes adresses sous `/guides/` répondent 404 sur le nouvel export.

Le build lance l’audit de l’export avant de générer la CSP. Le compteur de pages localisées comprend aussi les pages `noindex`. Utiliser `pnpm seo:check` pour contrôler un export déjà créé et `pnpm seo:crawl` pour contrôler les réponses d’un serveur. L’inspection Search Console et Bing sert à confirmer l’indexation effective après déploiement.
