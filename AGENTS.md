# Consignes pour histae-site

Ces consignes couvrent le site public Next.js. Exécuter les commandes depuis la racine.
Consulter le [guide de développement](docs/development.md) et le [déploiement](docs/deployment.md).

## Démarrer

- Utiliser Node.js 24 comme dans la [CI](.github/workflows/site.yml) et pnpm 12.10.1 selon [package.json](package.json). Le [Dockerfile](Dockerfile) construit le site sous Node.js 26 et sert l’export avec Caddy.
- Lancer `pnpm install --frozen-lockfile`, puis `pnpm dev`. Ouvrir `http://localhost:3000/fr/`. Les pages produit et la démo fonctionnent sans API.
- Pour les documents et le compte, le développement utilise `http://127.0.0.1:8080`. La variable `HISTAE_API_DEV_UPSTREAM` dans `.env.local` permet de changer la cible. Reprendre l’origine exacte du navigateur dans la configuration de l’API.

## Contenu et interface

- Conserver l’export statique, les chemins localisés avec barre finale et les pages dans `app/[lang]/`. Isoler les interactions dans les composants clients. Les styles communs résident dans [app/globals.css](app/globals.css).
- Modifier routes, langues, tarifs indicatifs et disponibilité des boutiques dans [config/site.json](config/site.json). Synchroniser les clés et métadonnées dans les quatre [catalogues](messages/) `fr`, `en`, `es`, `it`. Vérifier liens, titres et textes alternatifs dans chaque langue.
- La démo passe du profil au partage mutuel des photos. Garder les choix en mémoire et utiliser des données fictives sans conversation simulée.
- Pour les captures, préparer les quatre écrans `feed`, `profile`, `credits` et `privacy` par langue en PNG 780 × 1688, navigation basse comprise. Exécuter `node scripts/export-app-screenshots.mjs <dossier>`. Inclure ensemble les WebP de [public/images/app/](public/images/app/) et [leurs versions de cache](config/app-screenshots.json).

## API et publication

- Les [six textes légaux](docs/legal/README.md) sont publiés depuis le dashboard. Le lecteur interroge `/api/public/legal` à l’exécution. Conserver la version demandée au changement de langue et contrôler l’empreinte avant affichage. La [protection des mineurs](docs/child-safety.md) reste une page statique distincte.
- Pour le [compte](docs/account.md), conserver les ancres `#delete-account` et `#delete-data`. Utiliser [web-client.ts](lib/web-client.ts) pour `/api/web/account/*` et `/api/web/privacy/*` sur la même origine, sans cache ni redirection. Tester les suppressions uniquement avec des comptes jetables.
- Vérifier le [référencement](docs/seo-indexation.md) lors de tout changement de route. Préserver les URL canoniques, les liens de langues réciproques et l’exclusion du compte et des lecteurs juridiques du sitemap.
- Laisser `.next/`, `out/` et `.generated/` au processus de build. Livrer ensemble l’export et les en-têtes CSP générés pour ce contenu.

## Vérifier

```sh
pnpm run typecheck
pnpm run lint
pnpm run test:unit
pnpm run build
node tests/deployment/check-files.mjs out
```

Le script `postbuild` contrôle le référencement et génère les en-têtes. Pour une modification visible, installer Chromium si nécessaire avec `pnpm exec playwright install chromium`, puis lancer `pnpm test` et `pnpm exec playwright test --config=playwright.export.config.ts`. Vérifier aussi clavier, zoom à 200 % et écran étroit.

## Fin de tâche

- Si les commandes, les contrats ou les parcours changent, actualiser les guides concernés et la [feuille de route](ROADMAP.md). Dater les validations et préciser leur environnement.
- Résumer les modifications, les vérifications effectuées et les limites restantes. Terminer chaque réponse par une proposition de message de commit en anglais pour chaque projet concerné.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
