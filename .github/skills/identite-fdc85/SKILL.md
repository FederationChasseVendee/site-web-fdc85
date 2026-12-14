---
name: identite-fdc85
description: Appliquer la charte graphique fournie de la Fédération Départementale des Chasseurs de la Vendée au site public, en préservant l'accessibilité.
---

# Identité FDC 85

Utiliser cette charte pour les interfaces et supports du site. `PRODUCT.md` et `docs/refonte/personas-et-navigation.md` restent les sources des décisions produit et des parcours.

## Palette fournie

- Environnement : `#638F6D`.
- Prédateurs et déprédateurs : `#0F573E`.
- Général et petit gibier : `#D9C293`.
- Migrateurs : `#338A9E`.
- Communication : `#866A20`.

La couleur ne doit pas être le seul moyen de distinguer une action ou une information. Vérifier les contrastes réels : au moins 4,5:1 pour le texte courant et 3:1 pour les grands textes et les composants pertinents. Utiliser des variantes adaptées si nécessaire.

## Typographies

La charte rapide associe Merriweather et Century Gothic ; le livre de marque mentionne également Playlist Script pour des phrases courtes. Réserver Merriweather aux titres, privilégier une sans-serif lisible pour le texte courant et éviter les textes longs en écriture manuscrite.

Merriweather est conservée avec sa licence OFL dans `src/assets/identite/merriweather/`. Le 12 décembre 2026, l'utilisateur confirme les droits d'utilisation et de redistribution web de Century Gothic et Playlist Script ; leurs fichiers sont conservés dans `src/assets/identite/`. Century Gothic sert au texte courant. Ne pas utiliser Playlist Script pour le texte courant ni pour les liens et commandes.

## Logos et images

Les variantes et icônes fournies sont dans `public/assets/identite/logos/`. `logo-horizontal.svg` (couleur) et `logo-horizontal-blanc.svg` sont des recadrages du logo rectangulaire fourni, sans modification de son dessin. L’en-tête pose le logo couleur sur la barre blanche, pas sur la photo. Le pied de page utilise le logo rond `Avatar_quadri.svg`.

Les pictogrammes `ICONES/*.svg` sont dessinés en sable : les employer en masque CSS (`mask: var(--icon)`) pour les teinter en ocre. Les photos de `public/assets/photos/` sont recadrées depuis les maquettes ; leurs droits doivent être vérifiés avant publication.

Privilégier la nature, la faune, la flore et les actions de la Fédération ; le livre de marque exclut les photographies de tableaux de chasse. Ne pas utiliser de photo d'agence pour illustrer les équipes.

## Système visuel issu des maquettes

Les jetons et composants sont dans `src/styles/global.css`. Prendre les pages publiques « La Fédération », « Nos formations » et les fiches de formation comme références d'implémentation, et leurs maquettes comme références de composition. Réutiliser les modèles du site avant d'en créer un nouveau.

- Couleurs d'usage : vert `#0F573E` (titres à filet, liens), sauge `#638F6C` (titres manuscrits), sable `#D9C394` (bordures), sable clair `#ECE0CA` (zones et cartes), ocre `#866A20` (bandes de titre, tuiles, boutons, pied de page), ocre foncé `#6B5418` (forme du menu, petit texte ocre sur sable).
- En-tête : logo couleur tout à gauche de la barre blanche ; à droite, raccourcis, recherche et bouton « Menu » dans une forme ocre foncé organique. Sur ordinateur, les liens « Espace Adhérent » et « Valider mon permis » ont un fond et un contour ocre foncé, comme le menu, un libellé blanc et une cible d’au moins 44 px de haut ; sur mobile, ces démarches restent accessibles depuis « Vos démarches ». Le lever et le coucher du soleil sont calculés pour La Roche-sur-Yon ; sur mobile, ces informations et la météo passent sous les commandes. La météo n’apparaît qu’après une réponse valide ; en cas d’échec, une nouvelle tentative est lancée 10 secondes plus tard.
- Menu : distinguer « Rubriques du site » et « Accès rapides », avec les accès rapides sur une seule colonne. Chaque rubrique est un seul lien ; les sous-pages restent sur sa page de rubrique. Les retraits demandés le 14 décembre 2026 sont précisés dans `docs/refonte/personas-et-navigation.md`. Sur ordinateur, afficher les deux blocs sans défilement interne dans une fenêtre courante ; sur mobile, les empiler sans réduire la taille des cibles.
- Recherche : placer le champ « Recherche » et sa loupe dans la barre supérieure, sans fond et avec un soulignement au focus. Les résultats s’affichent sous le champ et se ferment avec Échap ou en quittant la recherche ; ne pas créer de page dédiée.
- Accueil : placer les cinq accès rapides dans le bandeau, avant les actualités et l'agenda. Choisir la photo et son cadrage pour laisser les accès lisibles, puis vérifier le rendu sur ordinateur et mobile. Le menu de `Maquette_site_internet.pdf` n'est pas une référence d'arborescence.
- Bandeau de page : photo pleine largeur (environ 40 % de la largeur d'écran) ou fond vert avec silhouette animale ; titre Merriweather en capitales blanches sur une bande ocre opaque partant du bord gauche. Fil d'Ariane sous le bandeau. Le catalogue des formations utilise le bandeau photo `compact` de `PageHeader` pour faire apparaître les premières tuiles plus tôt.
- Titres de section : soit manuscrits Playlist Script en sauge sur blanc, en vert sur sable clair ou en blanc sur un aplat vert opaque par-dessus une photo, soit Century Gothic en capitales vertes précédées d'un filet partant du bord (`.rule-title`).
- Liens de suite : libellé explicite en ocre foncé souligné (`.more-link`), sans chevron décoratif devant le texte.
- Dans une page standard, déclarer les actions principales dans `actions` : boutons après l’introduction, le premier en ocre et les suivants à contour ocre. Réserver `links` aux références complémentaires, sans répéter les boutons. Afficher les liens utiles à droite du texte sur grand écran, et sous le contenu sur écran étroit. Sans liens utiles, le texte occupe toute la largeur du conteneur.
- Chiffres clés : Merriweather Black, légende Century Gothic, séparateurs ocre (`.figures`).
- Zones sable à bords ondulés (`.band-sand`) ; pastilles blanches arrondies avec ombre ocre pour les contenus dépliables (`.pill`).
- Tuiles (`.tile`) : ocre unie avec titre blanc centré, ou photo avec bande ocre opaque en bas ; « Plus d'informations » apparaît au survol et au focus. Le contour de focus est à l'intérieur de la tuile pour ne pas être rogné.
- Pour les pages carrefours et les accès thématiques des index, réutiliser `RoutingTiles` avec `backgroundPhotos` : une photo de fond assombrie, un bandeau ocre à 90 % et un lien explicite toujours visible. Sans photo propre à la destination, le marais de Bouin sert de fond décoratif commun, sans représenter le sujet ; son crédit figure dans les mentions légales. Un index présente ses accès thématiques via `linkDisplay: tiles`, sans dupliquer son gabarit de liste. Les accès prioritaires et la grille de formations conservent leurs tuiles existantes ; cette dernière utilise `compactPhotos` pour réduire la hauteur des photos.
- Les éléments des index utilisent une liste sans fond, avec les séparateurs de « Vos démarches » et les descriptions conservées. Pour les documents, afficher la taille connue après le titre, sans étiquette « Page web » ou format séparé. Les formations et l’organigramme conservent leur présentation propre.
- Pour le calendrier de chasse, réutiliser `HuntingCalendar` (`huntingCalendar: true` sur une page standard) : ouverture et fermeture en tête, puis liste des périodes et conditions visibles sans clic. La saison et les sources officielles sont communes avec l’agenda d’accueil.
- Pour les organigrammes de l'équipe et des élus, réutiliser `OrganizationChart` et `TeamMember` : personne en tête, puis groupes nommés avec portraits et fonctions.
- Fiche formation : résumé dans un bloc sable, carte blanche bordée de sable pour objectifs et programme, informations pratiques avec pictogrammes ocre.
- Pied de page ocre à bord ondulé, texte blanc (le noir de la maquette n'atteint pas 4,5:1), logo rond et logos officiels des réseaux sociaux sans fond ajouté. Les fichiers redimensionnés proviennent des ressources de [Facebook](https://www.meta.com/brand/resources/facebook/logo/), [Instagram](https://www.meta.com/brand/resources/instagram/instagram-brand/) et [YouTube](https://brand.youtube/youtube-icon/).
- Retour en haut : lien fixe en bas à droite, avec libellé accessible et cible de 48 pixels, partagé par les pages publiques.
- Actions téléphoniques et courriel : boutons de même style en police sans empattement, sans capitales forcées.
- Sources du calendrier : boutons de même couleur, en police sans empattement et sans capitales forcées.
- Liens sociaux : réutiliser `SocialLinks` pour les logos et les destinations du pied de page et de l’accueil. Sur l’accueil, activer `showLabels` pour accompagner les logos de libellés visibles dans une seule rangée sous les modules.

## Gabarits du site public

La route `src/pages/[...slug].astro` choisit un gabarit dans `src/templates/` selon la collection de contenu.

| Gabarit | Rôle et contenu | Exemple |
| --- | --- | --- |
| `StandardPage` | Présenter un sujet ou expliquer une démarche : texte éditorial, documents, liens utiles et action si nécessaire. | « Qui sommes-nous ? » |
| `CrossroadsPage` | Orienter vers les destinations d'une rubrique : introduction et tuiles vers les sous-pages ou démarches existantes. | « Devenir chasseur » |
| `IndexPage` | Permettre de parcourir une liste issue d'une collection, éventuellement filtrée par catégorie : documents, formations, espèces ou autres entrées. | « Tutoriels », qui liste les documents de cette catégorie. |
| `ArticlePage` | Publier une actualité ou un communiqué daté : texte, catégorie et, selon l'article, image ou documents. | « J'aime la Nature Propre revient en 2026 ! » |
| `SpeciesPage` | Décrire une espèce dans une fiche structurée : identification, habitat et autres données naturalistes. | « Chevreuil » |
| `TrainingPage` | Détailler une formation : objectifs, programme, informations pratiques et accès à l'inscription ou au contact. | « Formation à l’hygiène de la venaison » |
| `RedirectPage` | Conserver une ancienne adresse sans dupliquer le contenu : l'entrée de redirection indique la destination et le gabarit fournit un lien de secours. | `/contactez-nous/` → `/contact/` |

Réutiliser le gabarit existant en paramétrant l'entrée de contenu plutôt qu'en créant une variante pour une seule page. Un carrefour aide à **choisir une destination** ; un index permet de **parcourir une collection**, même s'il propose aussi des tuiles. Conserver les anciennes URL : si une page change d'adresse, vérifier que l'ancienne redirige vers la destination principale équivalente, sans copie de la page.

**Écrans dédiés** : l'Accueil, « Vos démarches », la page 404 et les listes d'actualités (liste courante, archives et pagination) ont leurs propres routes dans `src/pages/`. Le carrefour « La Fédération » passe par la route dynamique mais utilise `FederationPage` pour sa composition spécifique. `BaseLayout` fournit le cadre commun (en-tête, navigation, pied de page et métadonnées), pas la structure éditoriale de la page.

## Accessibilité et décisions

Utiliser des contrastes suffisants plutôt que reproduire les superpositions peu lisibles : ocre sur blanc 5,1:1 ; sur sable clair, employer l'ocre foncé ; la sauge est réservée aux grands titres sur blanc. Conserver les liens visibles, y compris sans survol.

Le texte courant est à une taille normale et confortable (base 1rem), avec des titres hiérarchisés sans surdimensionnement. Écrire court et supprimer les explications redondantes. Conserver des cibles faciles à activer, un focus visible et un usage complet au clavier, au toucher et au zoom ; ne pas remplacer les libellés par des icônes seules. L'utilisateur a retenu le principe des maquettes « La Fédération » et « Nos formations » ; leurs chiffres et photographies restent à vérifier séparément.
