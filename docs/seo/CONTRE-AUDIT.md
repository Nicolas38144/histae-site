# Contre-audit SEO du 2 décembre 2026

La revue part du diff entre `a6f60c4` et `9aa1a0f` et reprend les fichiers de contenu, de traduction, de configuration, de déploiement et de validation. Les contrôles HTTP ont été refaits sur le site public et sur Caddy 2.11.7 local. Le commit de référence est déjà en ligne. Les corrections de cette revue sont dans le dépôt local.

## Constats reproduits et corrections

| Constat | Preuve et correction |
| --- | --- |
| Documents d’erreur servis comme des pages ordinaires | Caddy renvoyait 200 pour `/404.html` et `/_not-found/`. Ces chemins et leurs alias répondent maintenant 404 avec la page de secours. |
| Double variante de l’index et choix de langue incorrect | `/fr/index.html/` pouvait échouer ou passer par une redirection de plus. L’index existant redirige directement avec la requête. Une langue de poids nul est ignorée et la première langue prise en charge dans l’ordre fourni est utilisée. Le français reste le secours. |
| Liens e-mail réécrits au CDN | Le HTML public réécrit par Cloudflare pointait vers `/cdn-cgi/l/email-protection`, qui répond 404 sans le JavaScript de décodage. Caddy livre maintenant le HTML avec `no-transform`. La réponse finale de Cloudflare reste à contrôler après publication. [Documentation Cloudflare](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/) |
| Contrôles trop permissifs | Le crawl ignorait certaines destinations hors manifeste et la simple présence d’une CSP suffisait. Le contrôle réutilise la vérification des liens et compare maintenant la CSP aux scripts effectivement servis. La suite d’export compare la liste des fichiers HTML à la liste des politiques et vérifie les alias et les deux directives d’exécution concernées. |
| Cas HTML et XML insuffisamment couverts | Les nouveaux tests sans navigateur vérifient les directives propres à Googlebot, les H1 et ID dupliqués, les fragments et liens absents, le sitemap et le JSON-LD factice. Les ressources, les en-têtes et les alias 404 sont vérifiés séparément via Caddy. |
| Informations éditoriales et structurées | La FAQ anglaise ne promet plus un moyen d’obtenir une invitation. Le guide photo explicite la photo requise, le consentement mutuel et son retrait. Le guide slow dating traite du rythme, et celui sur les messages traite de l’ouverture après un match. Le JSON-LD de l’application a une URL stable. Le logo de partage reste dans Open Graph, et une image d’article structurée doit correspondre à un visuel affiché. |
| Dépendances et inventaire | Le registre remontait 11 avis sur l’ancien verrou. Next.js et sa configuration ESLint passent à 16.4.6. TypeScript ESLint, minimatch, cross-spawn et zod ont été mis à jour. Les audits npm de production et complet ne remontent plus d’avis. Les deux parseurs et leurs dépendances figurent dans l’inventaire des licences. |

## Vérifications et portée

Le build, le lint et TypeScript passent. L’audit statique sous Node 24 vérifie 62 pages localisées et 34 URL indexables. Le crawl Caddy vérifie ces 62 pages et 60 ressources sans anomalie. La compression gzip, la revalidation 304, les en-têtes du compte et le cache immutable des ressources versionnées ont été vérifiés à l’origine. Les vérifications unitaires ajoutées s’exécutent sans navigateur. Les deux parseurs restent utiles au build pour lire le HTML et le XML.

| Contrôle | Résultat |
| --- | --- |
| Installation figée, build, ESLint et TypeScript | Réussis |
| Tests unitaires Node et Playwright | 12 réussis, dont 6 nouveaux contrôles de régression |
| Suites de développement et d’export | 10 réussis, dont 8 scénarios navigateur |
| Audit npm de production et complet | 0 avis connu dans les deux rapports |
| Crawl public de la version déjà déployée | 62 pages et 34 URL de sitemap, avec les écarts HTTP, Cloudflare et JSON-LD décrits ci-dessus |

La mesure initiale n’isolait pas l’effet de la désactivation du préchargement. Le comportement par défaut des liens publics principaux a été rétabli. Les liens du compte, du pied de page et du dialogue de langue gardent un préchargement limité. Les liens du sélecteur signalent le retour à l’accueil lorsque le guide n’existe pas dans la langue choisie.

### Comparaison en laboratoire

| Mesure locale sur Edge 158 et Caddy 2.11.7 | `9aa1a0f` | Après la revue |
| --- | ---: | ---: |
| Accueil FR, score Lighthouse et LCP médian sur deux passages | 100 · 770 ms | 100 · 776 ms |
| Accueil FR, transfert médian | 416 Kio | 416 Kio |
| Fonctionnalités FR, transfert sur un passage | 287 Kio | 297 Kio |
| Accueils ES et IT, score Lighthouse | 96 | 96 |
| Pages mesurées avec 100 en SEO et en accessibilité | 11 sur 11 | 11 sur 11 |
| Vues responsive contrôlées avec débordement | 0 sur 66 | 0 sur 66 |
| Violations axe sur les 22 vues analysées | 0 | 0 |

Plusieurs pages ont transféré environ 10 Kio de plus sur un passage. La série mesure ensemble la mise à jour des dépendances et la navigation révisée. Elle ne permet pas de leur attribuer séparément le delta. L’indexation et les performances de terrain restent des mesures distinctes.

La version publique de l’accueil FR a aussi obtenu 100 en performance, SEO et accessibilité lors de deux passages Lighthouse, avec un LCP de 1 013 et 1 027 ms. Le guide français révisé a été ouvert dans Edge sur mobile et sur ordinateur. Son contenu et son fil d’Ariane restent accessibles sans JavaScript. Le choix « English · Accueil » dirige vers l’accueil anglais.

## Estimations et actions après publication

- **SEO** · Les pages Fonctionnalités et Tarifs répondent à des recherches sur le produit. Les guides répondent à des questions pratiques. La cannibalisation réelle et l’indexation se vérifient par requête et par URL dans Search Console ou Bing, avec des données après déploiement.
- **Cloudflare** · Vérifier que les liens e-mail restent directement utilisables sans JavaScript et que les chunks versionnés servent les en-têtes de cache attendus. Selon le relevé, sept à dix ressources publiques renvoyaient un cache différent de celui attendu. Un chunk interrogé séparément était servi depuis le cache du CDN. Vérifier les règles de cache et l’ancienneté des réponses.
- **Release** · Exécuter le workflow sur GitHub et vérifier les parcours du compte avec un compte dédié à la préproduction. Docker était indisponible sur le poste. La vérification locale porte sur le binaire Caddy et les fichiers réels, tandis que le workflow définit aussi un contrôle de l’image Docker épinglée. Les contrôles automatisés ne couvrent pas tous les usages des lecteurs d’écran ni les données de performance de terrain.
