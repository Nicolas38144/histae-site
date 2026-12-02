# Déploiement et exploration

Le build Next.js 16 et son postbuild livrent `out/` et `.generated/security-headers.caddy`. Publier ces fichiers et le Caddyfile du même build. Le conteneur de production sert l’export statique. Le CDN reste responsable de HTTPS et des redirections de domaine à la périphérie.

## URL et cache

- Chaque page indexable a une URL canonique sous `https://www.histae.com` avec slash final. Caddy redirige l’index explicite uniquement quand le fichier HTML existe et conserve les paramètres.
- La racine parcourt les langues dans l’ordre déclaré, ignore les entrées non prises en charge ou de poids nul et utilise le français comme secours. Sa réponse 302 préserve la requête et envoie `Vary: Accept-Language` et `Cache-Control: private, no-store`. Les URL localisées restent directement accessibles quel que soit cet en-tête.
- `/_next/static/` reçoit un cache immutable d’un an à l’origine. Les assets publics à URL stable conservent leur cache court. Le HTML porte `no-transform` pour préserver les liens de contact et les octets associés à la CSP. Les pages de compte envoient également `no-store`, `no-referrer` et `X-Robots-Tag: noindex, follow`.
- Les pages juridiques restent explorables avec `noindex, follow`. Les anciennes routes sans équivalent et les adresses directes des documents d’erreur renvoient 404. La page de secours propose des liens vers les quatre accueils.
- Vérifier les réglages Cloudflare après déploiement. La production ajoute déjà des directives robots gérées pour certains agents. Les règles correspondant à Googlebot et Bingbot sont vérifiées séparément. Préserver la politique existante des robots d’entraînement.

## Commandes

```bash
pnpm build
pnpm seo:check --json .generated/seo-export-report.json
pnpm seo:crawl http://127.0.0.1:33110 --json=.generated/seo-local-http.json
pnpm seo:crawl https://www.histae.com --json=.generated/seo-production.json
```

Le test local doit viser Caddy avec les redirections et en-têtes de production. Pour la validation native, adapter l’adresse et la racine au poste local et conserver les imports de la configuration et de la CSP. La CI définit le même contrôle HTTP sur l’image Caddy du Dockerfile, avec l’export et ses en-têtes montés en lecture seule. Le crawl vérifie les ressources citées et les liens internes avec au plus trois requêtes simultanées et un délai d’expiration. Après déploiement, vérifier les liens e-mail et le cache des chunks également au CDN. [Documentation Cloudflare sur les liens e-mail](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/)

## Search Console et Bing

1. Confirmer la propriété de domaine `histae.com` par DNS. Vérifier la propriété Bing ou l’importer depuis Search Console. Employer les valeurs de vérification des comptes propriétaires.
2. Soumettre [le sitemap canonique](https://www.histae.com/sitemap.xml) aux deux outils.
3. Inspecter les accueils localisés, les pages Fonctionnalités et les guides prioritaires. Comparer les canonicals déclarées et retenues. Demander l’exploration des pages prioritaires une fois le déploiement vérifié.
4. Surveiller les pages exclues. Une ancienne adresse en 404 et une variante permanente de nom d’hôte sont des réponses attendues. Cibler les URL canoniques que l’on souhaite voir indexées.
5. Utiliser les rapports de performance et de Core Web Vitals avec l’accès propriétaire. L’API d’indexation Google est réservée à ses types de contenu éligibles. IndexNow peut être évalué quand le rythme de publication le justifiera.

[Inspection des URL Google](https://support.google.com/webmasters/answer/9012289?hl=fr) · [Inspection des URL Bing](https://www.bing.com/webmasters/help/url-inspection-55a30305) · [IndexNow](https://www.bing.com/indexnow/getstarted)

## Stores et identité

Le lien Android et l’identifiant public connus sont centralisés dans `config/site.json`. Confirmer le site développeur et l’accès à l’essai dans Play Console. Ajouter les pays et les liens publics quand les stores les confirment. Les Smart App Banners, App Links Android et Universal Links Apple dépendent d’identifiants vérifiés et d’une configuration coordonnée avec l’application. La présentation de l’éditeur et les sujets juridiques attendent les validations correspondantes.
