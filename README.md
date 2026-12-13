# Site public — Fédération des Chasseurs de la Vendée

Site Astro entièrement statique, sans serveur applicatif, compte local, formulaire de collecte ni administration. Les inscriptions, validations et espaces adhérents passent par des services externes.

[PRODUCT.md](PRODUCT.md) porte les décisions produit ; le [cadrage de navigation](docs/refonte/personas-et-navigation.md) détaille les parcours et les points à vérifier.

## Développement

Prérequis : Node.js 22.12 ou plus récent et npm.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Sous Windows, utiliser `npm.cmd` si la politique PowerShell bloque `npm.ps1`.

Le build exécute le contrôle Astro/TypeScript, génère les pages et vérifie leurs liens, médias, documents PDF, redirections, métadonnées, sitemap, flux et repères d’accessibilité. Chaque article de la collection doit avoir une page et figurer dans le sitemap.

Pagefind génère l’index de recherche dans `dist/pagefind/` après Astro. Le navigateur interroge ces fichiers sans service externe. Les références aux PDF sont recherchables depuis les pages qui les présentent, pas leur contenu intégral. Pour essayer la recherche localement, lancer `npm run build`, puis `npm run preview` : `npm run dev` ne génère pas l’index.

```sh
npm run test:agenda
npm run test:routes
npm run test:social
```

Les contrôles automatiques ne constituent pas une certification WCAG. Vérifier également la navigation clavier, le menu mobile, le zoom et les annonces avec un lecteur d’écran.

## Contenus et anciennes adresses

Les collections sont définies dans `src/content.config.ts`. L’accueil et la liste d’actualités utilisent `src/content/articles/`, sans synchronisation avec WordPress. Nommer les nouveaux fichiers avec un identifiant d’URL en minuscules ASCII séparées par des tirets. Conserver la date de publication et l’URL des articles existants ; ajouter une redirection si une adresse publique doit changer. Renseigner `expiresAt` lorsque la fin est connue ou `archived: true` pour une information devenue caduque.

Les composants partagés et les templates de lecture sont publics. Les contenus se modifient dans le dépôt par branche et pull request, sans éditeur sur le site.

Pour illustrer un article, conserver le fichier localement sous `public/assets/articles/` (ou sous `public/assets/photos/` si le visuel est partagé) et renseigner ses dimensions réelles dans `image`. Réserver le bandeau aux photos qui supportent un recadrage ; pour une affiche ou une carte, choisir `imagePlacement: inline` afin de la montrer en entier dans l’article et dans les listes. Vérifier les droits avant de reprendre un visuel, même s’il figure sur l’ancien site. Pour les photos sous licence libre, renseigner la source, l’auteur, la licence et les modifications dans les crédits photo des mentions légales.

`src/lib/routes.mjs` associe les adresses historiques aux destinations principales de la refonte. Les templates et liens structurés utilisent ces adresses canoniques ; les anciennes URL, y compris les trois à emoji, génèrent une redirection HTML avec lien de secours et `noindex, follow`. Le plugin `src/lib/markdown-links.mjs`, exécuté avec le processeur officiel `@astrojs/markdown-remark`, adapte également les liens et médias Markdown historiques à la base de publication et aux adresses canoniques. Articles, archives, documents publics et flux restent disponibles.

Une fiche formation est l’unique dossier d’information et d’inscription : Mes démarches → Se former renvoie à son ancre d’inscription, sans recopier le catalogue. Les documents sont également rattachés aux pages concernées (prélèvements, permis, pertes, gestion, formations, sanitaire). L’index Ressources, accessible dans le pied de page, complète ces parcours.

## Vérifications éditoriales avant publication

Les contenus historiques sont préservés sans être présentés comme une validation réglementaire nouvelle. Les pages affichent les limites lorsqu’une destination ou une procédure reste inconnue.

| Sujet | État |
| --- | --- |
| Inscription au permis | Portail de l’Office français de la biodiversité conservé depuis un article migré ; répond lors de la vérification. |
| Validation du permis | Portail national conservé depuis une actualité migrée ; ne pas réutiliser l’ancien lien OAuth éphémère. |
| Espace Adhérent | Accès unique via RETRIEVER ; vérifier sa destination et les rôles auprès de la Fédération. |
| DECLADOM | Présentation officielle accessible ; destination directe de déclaration encore à confirmer. |
| Dégâts de grand gibier | Canal, pièces et conditions à confirmer ; aucune promesse d’indemnisation. |
| Perte de permis ou d’arme | Orientations et documents conservés ; modalités détaillées à confirmer avant publication. |
| Formations | Tarifs et informations historiques signalés ; absence de dates confirmées ne signifie pas absence de sessions. |
| Dates de chasse | Saison, périodes et sources officielles dans `src/content/hunting-season.ts`. Mettre cette source à jour après lecture des arrêtés et de leurs modifications : elle alimente le calendrier et l’agenda d’accueil. |
| Coordonnées, horaires, annuaires et autres liens | Faire confirmer leur actualité avant publication. |

## Référencement et mesure d’audience

Le site génère `sitemap.xml`, `robots.txt` et `feed.xml` sous la base configurée. Les articles conservent canonique, OpenGraph et données `NewsArticle` ; les pages de redirection ne sont pas indexées.

Le site utilise Umami avec le Website ID public de `src/content/site.json > analytics.websiteId`. Le build vérifie que le script officiel reste dans un gabarit inerte avec `data-do-not-track="true"`. Il est chargé uniquement après accord. Les préférences sont conservées dans le navigateur pendant 180 jours et modifiables depuis le pied de page. Ne pas ajouter de clé API ou de secret. Faire confirmer les obligations de confidentialité applicables avant publication.

## Installation sur mobile

Le manifeste rend le site installable depuis un navigateur compatible, sur HTTPS. Sur mobile, l’invitation n’apparaît qu’une fois tous les services acceptés et au plus tôt 20 secondes après cet accord. Un accord plus ancien permet l’affichage dès l’arrivée. Le panneau de confidentialité reste prioritaire. Sur Android, le bouton ouvre la boîte de dialogue du navigateur si elle est disponible ; sur iPhone et iPad, le bandeau indique la marche à suivre dans Safari. L’application utilise le site en ligne : aucun mode hors connexion n’est prévu.

Les icônes d’installation reprennent `Avatar_quadri.svg`, recadré sur fond vert. La variante `app-maskable-512.png` garde le logo dans le cercle central de rayon 40 % pour que les masques d’Android ne le coupent pas.

## Publication

### Bêta OVHcloud

Le workflow [Deploy beta to OVH](.github/workflows/deploy-beta-ovh.yml) se déclenche à chaque push sur `main`. Il génère `dist/` avec `ASTRO_SITE=https://beta.chasse85.fr`, le synchronise par SFTP, puis vérifie la révision servie en HTTPS. Les déploiements ne s’exécutent pas en parallèle ; lors de pushes rapprochés, GitHub peut remplacer un déploiement en attente par le plus récent. Apache n’affiche pas le contenu des dossiers sans page d’index. Les fichiers restent accessibles par leur URL, et la directive `noindex` ne constitue pas un contrôle d’accès.

Configuration initiale :

1. Dans OVHcloud, rattacher uniquement `beta.chasse85.fr` au dossier `site-beta`, distinct de `www/wordpress`. Dans la zone `chasse85.fr`, publier un enregistrement `A` pour `beta` vers l’IPv4 recommandée de l’hébergement (`46.105.57.169`), puis activer le certificat HTTPS pour ce seul sous-domaine. Ne modifier ni les entrées DNS ni les dossiers ou certificats du site actuel.
2. Configurer le [compte de transfert OVHcloud](https://docs.ovhcloud.com/en/guides/web-cloud/web-hosting/ftp-manage-users) `chasseurde-ghbeta` en mode SFTP uniquement, sans shell, avec `site-beta` comme dossier d’arrivée. Vérifier qu’il ne peut pas accéder à `www/wordpress` et ne pas le réaffecter : le workflow n’accepte que ce compte et supprime les fichiers obsolètes de son dossier d’arrivée. N’y stocker aucun autre fichier.
3. Dans l’environnement GitHub `beta-ovh`, autoriser seulement la branche `main`. Renseigner les variables `OVH_SFTP_USER` (identifiant dédié) et `OVH_SFTP_KNOWN_HOSTS` (ligne OpenSSH pour `ssh.cluster120.hosting.ovh.net`, vérifiée via une source de confiance), puis le secret `OVH_SFTP_PASSWORD`. Ne pas utiliser le compte principal OVH ni une clé d’API IAM.

Une fois ces prérequis remplis, le prochain push sur `main` publie la bêta. Si un déploiement échoue pendant la configuration, relancer le dernier run de `main` après correction.

Pour changer le nom de domaine de la bêta, configurer le DNS et le certificat du nouveau nom, le rattacher au même dossier `site-beta`, puis mettre à jour `ASTRO_SITE` et l’URL de l’environnement dans le workflow. Aucune intervention SFTP n’est nécessaire.

Le déploiement compare les empreintes SHA-256 des fichiers au manifeste de la dernière synchronisation SFTP terminée. Les fichiers inchangés ne sont pas renvoyés, même si leurs dates ont changé. Ne pas modifier `site-beta` hors du workflow ; pour réparer un contenu distant modifié ou un manifeste invalide, définir temporairement la variable GitHub `OVH_FULL_SYNC` à `true` dans `beta-ovh`, redéployer, puis retirer cette variable.

Pour le dépannage initial, seule la PR interne issue de `test-deploiement-beta-ovh` peut aussi publier sur cette même bêta, si sa référence `refs/pull/<numéro>/merge` est explicitement autorisée dans `beta-ovh`. Cette exception est temporaire : la retirer après l’essai. Les autres PR conservent leurs previews Cloudflare Pages.

### Cloudflare Pages

Pour Cloudflare Pages : commande `npm run build`, sortie `dist`, Node.js 22.12 ou plus récent. Sans variable d’environnement, le site est généré à la racine de `https://fdc85.maury.app`. `ASTRO_SITE` et `ASTRO_BASE_PATH` permettent de personnaliser ces valeurs si nécessaire. La règle 301 dans `public/_redirects` redirige les anciennes adresses préfixées vers la racine.

Les previews de branche Cloudflare sont indépendantes de Pages CMS ; aucun workflow d’édition n’est requis. Le domaine et l’état réel du projet Cloudflare restent à vérifier dans le service de déploiement. Ne pas fusionner ni publier sans accord explicite.

### Bloc YouTube et Facebook

À chaque build, Astro consulte le flux public officiel de la chaîne YouTube pour identifier la dernière vidéo et récupérer sa vignette si disponible. Le lecteur en mode de confidentialité avancé (`youtube-nocookie.com`) ne se charge qu’après accord pour YouTube et lorsque son emplacement devient visible, sans lecture automatique. Le lien vers la chaîne reste disponible, y compris sans JavaScript. Si le flux est indisponible, le build signale le problème et la page renvoie vers la chaîne sans présenter d’ancienne vidéo comme la dernière.

Un nouveau déploiement est nécessaire après une publication YouTube : aucun rafraîchissement du site déjà publié n’est programmé. Le [module officiel Facebook](https://developers.facebook.com/documentation/plugins/page-plugin) demande le fil de la page de la Fédération après accord pour Facebook et lorsque son emplacement devient visible, sans collecte des publications au build. Un lien direct vers la page reste disponible sans accord et si Meta ne fournit pas le fil.
