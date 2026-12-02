# Audit SEO de Histae

## État initial

Ce document conserve les résultats de l’intervention initiale sur `a6f60c4`. Le [contre-audit](CONTRE-AUDIT.md) décrit les constats sur `9aa1a0f`, la production observée ensuite et la validation des correctifs.

Le dépôt était synchronisé avec sa branche locale de référence et le répertoire de travail était propre. Le commit de référence est `a6f60c4`. Le projet utilise Next.js App Router, React, TypeScript, next-intl, pnpm et Caddy. Le conteneur publie l’export statique. Aucun Compose ni workflow GitHub était présent dans ce dépôt. Les conditions de consultation du code sont définies par [la licence](../../LICENSE.md).

Le 2 décembre 2026, les 56 pages localisées de production interrogées répondaient en HTML. Le sitemap public contenait 28 URL et les anciennes routes testées renvoyaient 404. La production servait néanmoins les fichiers `index.html` explicites en 200 et perdait les paramètres UTM sur la redirection de langue à la racine. Cloudflare annonce HTTP/3 via Alt-Svc et émet HSTS sur les réponses HTTPS observées. Les requêtes d’audit ont effectivement négocié HTTP/1.1. Le robots.txt public permet les chemins vérifiés à Googlebot et Bingbot avec des règles Cloudflare distinctes pour certains robots d’entraînement.

## Corrections et preuves

| Priorité | Sujet | État observé avant | Correction et fichiers principaux | Vérification | Effet attendu |
| --- | --- | --- | --- | --- | --- |
| P1 | Canonicalisation HTTP | `/fr/index.html` en 200 en production | Redirection 308 vers le slash si le fichier existe, conservation de la requête. `Caddyfile` | Crawl Caddy 2.11.7. Anciennes routes et chemins inventés en 404 | Une adresse pour chaque document |
| P1 | Sélection de langue | UTM perdus et absence de variation de cache à la racine | 302 avec requête, secours français, en-têtes de variation et de cache. HTML de secours avec liens. `Caddyfile`, `app/(redirect)/` | Redirections testées avec quatre langues et requêtes | Accès stable, attribution des campagnes et exploration directe |
| P1 | Hreflang et sitemap | 28 pages noindex avec alternates et 28 entrées avec champs ignorés | Politique commune, alternates des traductions indexables, dates significatives uniquement. `lib/seo-routes.ts`, `lib/metadata.ts`, `app/sitemap.ts` | Audit HTML et XML, aucun écart de variantes publiées | Signaux linguistiques cohérents |
| P1 | Métadonnées et partage | Trois champs sociaux absents sur chacune des 28 URL indexables. Description puisée dans l’introduction visible | Titres et descriptions propres à la page dans les quatre langues, URL et Alt du partage. `messages/*/common.json`, `lib/metadata.ts`, `lib/branding.ts`, `public/branding/share.jpg` | Unicité, métadonnées et ressources vérifiées. Image 1200 × 630 inspectée | Extraits et aperçus plus précis |
| P1 | Contenu et maillage | 7 pages indexables par langue et guide de profil embarqué dans Fonctionnalités | Liste et cinq guides FR, liens contextuels, fil d’Ariane et configuration éditoriale. `app/[lang]/guides/`, `content/guides/`, `lib/guides.ts` | HTML initial, sitemap, liens, profondeur maximale de deux clics et 404 pour les listes non publiées | Couverture de cinq intentions précises |
| P1 | Données structurées | WebSite répété sans identifiant stable, iOS annoncé au même titre qu’Android | Graphe WebSite, WebPage et MobileApplication, puis Article et BreadcrumbList. `components/structured-data.tsx`, `config/site.json` | JSON-LD lu et vérifié sur les quatre accueils et les cinq guides | Relations cohérentes entre l’app, ses pages et ses guides |
| P1 | Validation | Contrôles de build ciblés sur chaînes HTML | Parseurs HTML et XML, crawl, rapport JSON, vérification des traductions et CI. `scripts/seo-*.mjs`, `scripts/fix-static-seo.mjs`, `.github/workflows/site-checks.yml` | Export et crawl Caddy sans anomalie. La CSP est générée après les contrôles | Détection avant mise en production |
| P2 | Compression et cache | Pas de gzip Caddy sur les scripts servis comme text/javascript. Cache court des chunks | MIME pris en charge, cache long des fichiers Next versionnés et préchargement limité dans les menus. `Caddyfile`, `components/site-header.tsx`, `components/site-footer.tsx` | Gzip, ETag, Last-Modified, réponse 304 et mesures comparatives | Moins d’octets transférés et meilleur chargement chaud |
| P2 | Accessibilité et 404 | Le code de langue visible était absent du nom accessible du bouton. 404 générique | Libellé cohérent et page 404 avec choix de langue. `components/site-header.tsx`, `app/global-not-found.tsx`, `next.config.ts` | Axe et résolutions représentatives, statut Caddy 404 | Repères clavier et navigation en cas d’erreur |
| P2 | Disponibilité magasins | Lien Android d’essai seul dans la configuration | Identifiant Android, invitation et préparation iOS centralisés. `config/site.json`, `components/download-page.tsx` | URL existante conservée, vérification de la page HTML dans les quatre langues | Communication alignée avec l’accès réel |

## Comparatif de l’export

| Mesure | Avant | Après |
| --- | ---: | ---: |
| Pages localisées exportées | 56 | 62 |
| Fichiers HTML pour lesquels la CSP a été calculée | 60 | 66 |
| Pages indexables prévues et URL dans le sitemap | 28 | 34 |
| Pages localisées noindex | 28 | 28 |
| Écarts à la nouvelle politique statique | 146 | 0 |
| Écarts hreflang, tous sur des pages noindex initiales | 28 | 0 |
| Titres et descriptions indexables dupliqués | 0 | 0 |
| Liens et fragments cassés décelés | 0 | 0 |
| Profondeur maximale depuis un accueil localisé | 1 | 2 |

Les 146 écarts rétrospectifs se répartissent en 84 champs sociaux absents, 28 ensembles hreflang inadaptés au noindex, 28 entrées avec champs obsolètes, quatre graphes sans identifiants attendus et deux pages de secours incomplètes. Le tableau mesure les signaux techniques. L’indexation effective reste à relire dans les comptes des moteurs.

## Tests exécutés

| Vérification | Résultat |
| --- | --- |
| `pnpm install --frozen-lockfile` avec pnpm 12.10.1 | Installation initiale et installation finale réussies |
| ESLint local et `pnpm typecheck` | Réussis. ESLint ignore également les rapports et exports de travail dans `.generated/` |
| `pnpm build` et `pnpm seo:check` | Réussis après relance du build. Audit statique également réussi sous Node 24.23.0 |
| `pnpm test:unit` via le lanceur local Playwright | 6 tests réussis, sans navigateur |
| Suites Playwright de développement et d’export, dans Edge | 6 réussis en développement après relance, 4 réussis sur l’export |
| Guide et changement de langue dans Edge | Lecture sans JavaScript, fil d’Ariane et accès à l’accueil anglais vérifiés |
| `caddy validate` et `pnpm seo:crawl` sur Caddy local | Configuration valide, 62 pages, 34 URL de sitemap, 8 ressources échantillonnées, zéro écart |
| `pnpm seo:crawl https://www.histae.com --baseline` | 56 pages servies, 157 constats à partir de la nouvelle politique. Code de sortie 1 attendu sur la version publique initiale |
| Contrôles de détection sur une copie de l’export | Canonical dupliquée, lien cassé et URL noindex dans le sitemap détectés. Groupes robots et slugs traduits vérifiés |
| Lighthouse et axe | [Comparatif complet](PERFORMANCE.md), y compris deux passages sur l’accueil public initial |

Le workflow GitHub a été ajouté localement. Les mêmes contrôles sont exécutables sur le poste, et le premier résultat GitHub sera disponible après publication du commit.

## Fichiers et dépendances

- **Pages et contenu créés** · `app/global-not-found.tsx`, les deux routes dans `app/[lang]/guides/`, `config/guides.json` et les cinq Markdown de [content/guides/fr](../../content/guides/fr/).
- **Validation créée** · `lib/guides.ts`, `lib/seo-routes.ts`, `scripts/seo-html.mjs`, `scripts/seo-export.mjs`, `scripts/seo-crawl.mjs`, `.github/workflows/site-checks.yml` et [l’image sociale](../../public/branding/share.jpg).
- **Métadonnées, navigation et infrastructure modifiées** · `Caddyfile`, `next.config.ts`, `eslint.config.js`, `app/sitemap.ts`, le groupe racine, le layout et les pages Accueil, Compte et Juridique, `app/globals.css`, `lib/branding.ts`, `lib/localized-page.tsx`, `lib/metadata.ts`, `lib/site-config.ts`, les quatre `common.json`, les composants Accueil, Disponibilité, Fonctionnalités, guide de profil, sécurité, en-tête, page, pied de page et données structurées.
- **Outillage et documentation modifiés** · `scripts/fix-static-seo.mjs`, `package.json`, `pnpm-lock.yaml`, `README.md`, `docs/development.md`, `docs/seo-indexation.md` et les six rapports de ce dossier.
- **Dépendances** · `parse5` et `saxes` en développement. Lighthouse et le binaire Caddy restent des outils locaux de mesure. Le dépôt conserve ses fichiers et ses dépendances de production.

## Limites et suites

Cette intervention prépare le prochain déploiement. La production observée était encore sur l’ancienne version. Le propriétaire doit publier le nouvel export, soumettre le sitemap, vérifier les canonicals retenues et consulter les données de terrain. Les informations d’éditeur, les conditions juridiques, les identifiants et pays des stores suivent leurs validations propres. La page Sécurité porte déjà la présentation du projet. Les archives supplémentaires, les pages géographiques, les offres structurées et les campagnes externes dépendent d’informations vérifiables ou d’un changement de maturité.

Pendant l’intervention initiale, Next.js 16.4.1 a émis son avertissement lors du build et du lancement du serveur de développement. Le binaire Caddy natif de même version que l’image a servi l’export et validé sa configuration. Les vérifications humaines de l’accessibilité et de la production figurent dans le contre-audit.

[Déploiement](DEPLOYMENT-SEO.md) · [Mesures](PERFORMANCE.md) · [Feuille de route](SEO-STRATEGY.md)

[Google Search Central sur les versions localisées](https://developers.google.com/search/docs/specialty/international/localized-versions) · [Canonicals](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) · [Dates de modification des sitemaps](https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping) · [Données d’application](https://developers.google.com/search/docs/appearance/structured-data/software-app)
