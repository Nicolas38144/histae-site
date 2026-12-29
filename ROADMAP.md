# Feuille de route — Site public

Mise à jour du 29 décembre 2026. Les cases ouvertes indiquent les vérifications qui nécessitent encore une API de recette.

## Changements récents

- [x] **28 décembre · `e517f27`** — Les captures de l’application montrent l’écran complet, barre de navigation basse incluse, dans les quatre langues. Ajout d’un contrôle des proportions sur l’export.
- [x] **28 décembre · `c977bcc`** — Retrait des conversations fictives. La démo passe directement du profil au partage des photos avec accord mutuel et remise à zéro des choix.
- [x] **27 décembre · `2e3d98c`, `07b3bc4`** — Passage de la construction Docker à Node.js 26 et mise en cache des couches dans GitHub Actions.

## Corrections et ajouts proposés

- [x] **[Guide de déploiement](docs/deployment.md)** — Node.js 26 pour le [build Docker](Dockerfile) et Node.js 24 pour le développement et les jobs Node de la CI.
- [x] **Captures localisées** — Les [tests de l’export](tests/export-checks.spec.mjs) vérifient dans les quatre langues la ressource chargée, sa version, son décodage, le texte alternatif, le ratio 390 × 844 et la visibilité sous l’en-tête.
- [x] **Fichiers WebP** — Le [test unitaire](tests/app-screenshots.test.mjs) compare les 32 variantes aux entrées de [config/app-screenshots.json](config/app-screenshots.json) avec la fonction d’empreinte du [convertisseur](scripts/export-app-screenshots.mjs). Un fichier absent ou une version périmée fait échouer le test.

## Tests à effectuer

Validations locales des 28 et 29 décembre 2026 sous Windows avec Node.js 24.24.0, pnpm 12.10.1, Edge 159 et Caddy 2.11.9 natif. Aucun test en production.

- [x] **Interface** — Navigation basse et textes alternatifs contrôlés sur l’accueil, le téléchargement, les tarifs et la sécurité en quatre langues à 375 × 667 et 1280 × 720. Mise en page également vérifiée à l’équivalent d’un zoom de 200 % (640 × 360 à densité double). Au clavier, le portrait exige les deux accords et « Recommencer » les efface.
- [x] **Export et cache** — Build, contrôle SEO et 18 tests Playwright de l’export réussis. Le [contrôle Caddy](docs/deployment.md#release-checks) sur `127.0.0.1:8081` couvre 56 pages et leurs CSP, 28 URL du sitemap et 53 ressources sans anomalie. Vérifications complémentaires sur 192 anciennes adresses (404) et les 32 WebP (cache et empreintes).
- [x] **Publications en local** — Avec les données initiales de l’API et des réponses HTTP simulées, vérification des six [lecteurs](docs/legal/README.md) en quatre langues, des versions et empreintes, du changement de langue depuis une archive et du traitement d’une 404.
- [x] **Compte en local** — Les 7 tests de `pnpm test` passent. Les deux [liens d’effacement](docs/account.md) fonctionnent hors connexion. Les suppressions partielles et le retour à la connexion après acceptation puis rechargement ont été vérifiés avec une session simulée.
- [ ] **Publications en recette** — Vérifier les 24 réponses de l’API, comparer langue, version et empreinte, changer de langue depuis une archive et confirmer qu’une édition absente produit une 404 côté API.
- [ ] **Compte en recette** — Sur des comptes jetables, contrôler les suppressions partielles et la fin de session côté serveur après acceptation de l’effacement complet.
