# Feuille de route éditoriale

Les cinq guides français du premier lot sont rendus depuis `content/guides/`. Ils emploient des situations fictives, des exercices pratiques et des liens vers le fonctionnement réel de Histae.

| Priorité | Sujet et intention | Page cible | Liens | Traductions et validation |
| --- | --- | --- | --- | --- |
| P1 | Comprendre le slow dating et choisir son rythme | `/fr/guides/slow-dating/` | Fonctionnement, personnalité, premier message | EN en premier si pertinent, ES et IT selon les retours |
| P1 | Comprendre les photos masquées et leur dévoilement | `/fr/guides/rencontre-photos-masquees/` | Sécurité, fonctionnement, personnalité | Localisation EN, ES et IT avec contrôle du vocabulaire du consentement |
| P1 | Lire un profil et découvrir la personnalité | `/fr/guides/rencontres-et-personnalite/` | Fonctionnement, bio et photos | Adapter les situations à chaque langue |
| P1 | Écrire une bio avec deux exemples fictifs | `/fr/guides/ecrire-une-bio-de-rencontre/` | Guide du profil, personnalité, premier message | Réécrire les exemples plutôt que les transposer mot à mot |
| P1 | Envoyer un premier message et rebondir | `/fr/guides/premier-message-apres-un-match/` | Fonctionnement, bio, slow dating | Adapter les références et le niveau de familiarité |
| P2 | Repérer une demande d’argent ou une usurpation | Futur guide sécurité | Sécurité, conditions d’utilisation | Relecture humaine et sources institutionnelles à jour |
| P2 | Préparer un premier rendez-vous et protéger ses données | Futurs guides sécurité et consentement | Confidentialité, sécurité, gestion des données | Vérifier les ressources utiles par marché |
| P2 | Se présenter quand on est introverti, expliquer ses centres d’intérêt | Futurs guides personnalité | Bio, personnalité | Garder des exemples pratiques |
| P3 | Fatigue des apps et alternatives aux parcours de swipe | Futurs guides rythme et comparaison | Slow dating, fonctionnement | Validation des comparaisons et de leurs sources avant publication |

## Publication

Ajouter la traduction dans `config/guides.json` avec un identifiant d’article stable, un slug dans sa langue, une catégorie, un titre et une description. Écrire le Markdown dans `content/guides/<langue>/<slug>.md`. Le H1 provient du titre configuré. Le Markdown commence directement par le texte et emploie des H2 pour les sections.

Garder `status: "draft"` pendant la rédaction, la localisation ou la validation. Au passage à `published`, la page et la liste de sa langue sont exportées. Les liens de métadonnées et le sitemap se limitent ensuite aux traductions publiées. Renseigner `publishedAt` à partir de la date effective de première publication, `updatedAt` pour une modification significative et `author` après validation de l’attribution. Les dates initiales des guides indiquent la mise à jour éditoriale du 2 décembre 2026. Ajouter les sources externes dans le Markdown et, si nécessaire, une image déclarée avec ses dimensions et un texte alternatif.
