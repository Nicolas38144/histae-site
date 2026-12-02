# Mesures de performance et d’accessibilité

## Protocole

Ces chiffres comparent l’état antérieur au chantier SEO au commit `9aa1a0f`. Le [contre-audit](CONTRE-AUDIT.md) compare séparément ce commit à la version révisée.

Mesures du 2 décembre 2026 avec Lighthouse 13.6.0 en profil mobile, Microsoft Edge 158 et Caddy 2.11.7. Le même poste a servi l’export avant et après intervention, avec la CSP et le Caddyfile propres à chaque version. Deux passages ont été effectués sur l’accueil français. Les autres pages ont un passage indicatif. Une mesure séparée a été réalisée sur l’accueil français de production en deux passages.

## Lighthouse mobile

| Page | Performance avant → après | LCP avant → après | CLS avant → après | TBT avant → après | Transfert avant → après |
| --- | ---: | ---: | ---: | ---: | ---: |
| Accueil FR, médiane | 100 → 100 | 763 → 774 ms | 0 → 0 | 31 → 31 ms | 743 → 416 Kio |
| Fonctionnalités FR | 100 → 100 | 753 → 752 ms | 0 → 0 | 21 → 34 ms | 625 → 287 Kio |
| Tarifs FR | 100 → 100 | 753 → 753 ms | 0 → 0 | 30 → 45 ms | 623 → 286 Kio |
| Sécurité FR | 100 → 100 | 752 → 755 ms | 0 → 0 | 14 → 30 ms | 705 → 369 Kio |
| FAQ FR | 100 → 100 | 753 → 753 ms | 0 → 0 | 14 → 24 ms | 664 → 326 Kio |
| Disponibilité FR | 100 → 100 | 752 → 753 ms | 0 → 0 | 18 → 14 ms | 730 → 395 Kio |
| Accueil EN | 100 → 100 | 754 → 753 ms | 0 → 0 | 17 → 21 ms | 743 → 416 Kio |
| Accueil ES | 83 → 96 | 4 675 → 2 854 ms | 0 → 0 | 21 → 43 ms | 745 → 418 Kio |
| Accueil IT | 83 → 96 | 4 657 → 2 779 ms | 0 → 0 | 13 → 26 ms | 737 → 410 Kio |
| Liste des guides FR | — → 100 | — → 753 ms | — → 0 | — → 15 ms | — → 278 Kio |
| Article Slow dating | — → 100 | — → 752 ms | — → 0 | — → 43 ms | — → 290 Kio |

Le gain sur le volume local correspond principalement à l’ajout de gzip pour les réponses JavaScript, confirmé sur Caddy par le type MIME et l’en-tête de compression. Le cache immutable des assets versionnés a été testé, y compris les réponses conditionnelles 304. Le protocole initial n’isole pas la contribution du préchargement des liens. En production, la compression au CDN est distincte. L’accueil public initial a obtenu 100 en performance, SEO et accessibilité lors des deux passes, 977 à 992 ms de LCP et 417 315 à 422 455 octets transférés.

## Poids et budgets

| Indicateur | Avant → après | Budget |
| --- | ---: | ---: |
| JavaScript initial compressé de l’accueil FR | 185 728 → 185 811 octets | 200 Kio par page, avertissement au build |
| Plus grand JavaScript initial des pages localisées | 189 173 → 189 256 octets | 200 Kio |
| HTML initial compressé de l’accueil FR | 8 729 → 9 104 octets | Suivi du delta à chaque lot |
| CSS initial compressé de l’accueil FR | 6 529 → 6 733 octets | Suivi du delta à chaque lot |
| Image de partage | 39 352 → 31 130 octets | 100 Kio |
| Plus grande capture WebP publiée | 91 262 octets | 100 Kio |
| Polices téléchargées | 0 octet | 100 Kio |
| Transfert mobile initial | Suivi Lighthouse ci-dessus | 1 Mio par page |

Le script SEO calcule les octets gzip à partir des fichiers JS, CSS et HTML initiaux de l’export. Le projet utilise des polices système. Les captures WebP gardent leurs dimensions, leurs variantes 320 et 780 px et leurs alternatives localisées. Le visuel principal conserve la priorité haute. Les captures suivantes se chargent à l’approche du viewport. L’image sociale de 1200 × 630 px est indépendante du chargement d’une page par son lecteur.

## Accessibilité

Lighthouse a mesuré 100 en SEO et en accessibilité, et 96 en bonnes pratiques, sur chaque page locale testée avant et après. Axe 4.14.0 a détecté 18 occurrences d’un même écart de libellé du sélecteur de langue lors des 18 contrôles initiaux. L’export de `9aa1a0f` comporte zéro occurrence sur 22 contrôles à 375 et 1440 px, guides inclus. Les contrôles de débordement à 320, 375, 390, 768, 1024 et 1440 px donnent zéro débordement sur 54 vues avant et 66 vues après.

## Suivi et limites

Lighthouse mesure le laboratoire. Les variations du TBT et du LCP sur un seul passage servent à orienter une nouvelle mesure. Les accueils ES et IT restent à suivre sur plusieurs passages et via les signaux de terrain. Utiliser CrUX ou Search Console pour le 75e percentile réel de LCP, CLS et INP. Les objectifs terrain sont 2,5 s, 0,1 et 200 ms respectivement. [Core Web Vitals](https://web.dev/articles/vitals)

L’audit de build vérifie les seuils déterministes de l’export. Pour les évolutions d’interface, exécuter Lighthouse sur Caddy local avec le même profil mobile et répéter les mesures. Les examens du zoom, de la lecture d’écran et des appareils réels complètent les contrôles automatisés.
