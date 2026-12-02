# Checklist SEO

## Avant de publier une page

- [ ] Associer une intention à la page et vérifier son complément avec les pages existantes.
- [ ] Relire le H1, le title, la description et le contenu initial dans la langue concernée.
- [ ] Confirmer disponibilité, fonctionnalités, prix et restrictions avec leurs sources internes.
- [ ] Vérifier les sources, les attributions, les dates et les permissions des images.
- [ ] Vérifier liens, ancres, texte alternatif et dimensions des images.
- [ ] Garder en brouillon les traductions et les contenus en attente de validation.

## Avant déploiement

- [ ] Exécuter `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm test:unit`, `pnpm build` et `pnpm typecheck`.
- [ ] Vérifier l’export avec `pnpm seo:check`. Examiner les avertissements de taille et de hiérarchie.
- [ ] Pour un changement d’en-têtes ou de routage, valider Caddy et exécuter `pnpm seo:crawl http://127.0.0.1:33110` sur l’export servi avec la configuration réelle.
- [ ] Tester navigation clavier, zoom, affichage étroit et parcours compte concernés. Utiliser un compte de test pour les demandes de suppression.
- [ ] Pour les changements visuels ou de performance, capturer plusieurs mesures Lighthouse à réglages identiques.

## Après déploiement

- [ ] Vérifier toutes les pages attendues avec `pnpm seo:crawl https://www.histae.com`.
- [ ] Contrôler la racine, les variantes HTTP et sans `www`, les redirections avec UTM et une route inexistante.
- [ ] Vérifier le sitemap et le HTML servi, puis inspecter les URL prioritaires dans Search Console et Bing.
- [ ] Vérifier l’accès test Android et la cohérence des mentions de lancement lorsque les stores changent.

## Suivi régulier

- [ ] Analyser les exclusions, les canonicals sélectionnées et les requêtes par langue.
- [ ] Reporter les signaux de terrain et les dérives de poids. Rechercher un changement durable avant de fixer un seuil.
- [ ] Relire les pages produit et vérifier la disponibilité et les liens de support lors des changements de produit.
