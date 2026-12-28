# Feuille de route — Site public

Point du 28 décembre 2026 sur la révision `e517f27`. Les éléments cochés figurent dans le dépôt. Les cases ouvertes proposent des travaux ou des vérifications pour la prochaine livraison.

## Changements récents

- [x] **28 décembre · `e517f27`** — Les captures de l’application montrent l’écran complet, barre de navigation basse incluse, dans les quatre langues. Ajout d’un contrôle des proportions sur l’export.
- [x] **28 décembre · `c977bcc`** — Retrait des conversations fictives. La démo passe directement du profil au partage des photos avec accord mutuel et remise à zéro des choix.
- [x] **27 décembre · `2e3d98c`, `07b3bc4`** — Passage de la construction Docker à Node.js 26 et mise en cache des couches dans GitHub Actions.

## Corrections et ajouts proposés

- [ ] **Corriger le [guide de déploiement](docs/deployment.md).** Distinguer Node.js 26 pour le [build Docker](Dockerfile) et Node.js 24 pour le développement et les jobs Node de la CI.
- [ ] **Étendre le contrôle des captures.** Dans [les tests de l’export](tests/export-checks.spec.mjs), décliner le scénario français en anglais, espagnol et italien. Vérifier la langue de la ressource, son chargement, le ratio 390 × 844 et la visibilité sous l’en-tête.
- [ ] **Automatiser le contrôle des fichiers WebP.** Comparer les 32 variantes attendues aux entrées de [config/app-screenshots.json](config/app-screenshots.json) et aux empreintes calculées par [le convertisseur](scripts/export-app-screenshots.mjs). Faire échouer le contrôle sur un fichier absent ou une version périmée.

## Tests à effectuer

- [ ] **Interface** — Sur accueil, téléchargement, tarifs et sécurité, contrôler la navigation basse et les textes alternatifs à 375 × 667 et 1280 × 720. Au clavier, vérifier que les deux accords sont nécessaires pour révéler le portrait et que « Recommencer » les efface.
- [ ] **Export et cache** — Lancer `pnpm run build`, `pnpm run seo:check` et `pnpm exec playwright test --config=playwright.export.config.ts`. Avec Caddy local, suivre la [recette de déploiement](docs/deployment.md) pour les en-têtes CSP, les URL retirées et les ressources versionnées.
- [ ] **Publications** — Sur l’API de recette, ouvrir les six [lecteurs](docs/legal/README.md) dans les quatre langues. Comparer langue, version et empreinte, puis changer de langue depuis une archive. Vérifier qu’une édition absente produit une 404 côté API.
- [ ] **Gestion du compte** — Lancer `pnpm test` puis vérifier les deux [liens d’effacement](docs/account.md) hors connexion. Sur des comptes jetables, contrôler les suppressions partielles et la fin de session après acceptation de l’effacement complet.
