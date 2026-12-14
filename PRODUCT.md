# Produit — FDC 85

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Publics demandés pour le cadrage :

- Les chasseurs qui veulent effectuer leurs démarches et accéder aux formations.
- Les personnes qui souhaitent devenir chasseurs : comprendre le parcours, passer le permis, le valider puis découvrir la pratique en Vendée.
- Les personnels administratifs qui cherchent des informations sur la Fédération. Leur contexte exact reste à préciser ; le cadrage propose le cas d'un agent de collectivité ou d'un organisme partenaire.

La moyenne d'âge du public est élevée, selon le brief client. Cela impose une attention à la lisibilité et au repérage, sans présumer du niveau numérique de chaque visiteur.

Autres publics proposés, non encore validés : responsables d'associations ou de territoires de chasse, agriculteurs et propriétaires concernés par les dégâts, enseignants et visiteurs intéressés par la nature.

## Product Purpose

Le site de la Fédération Départementale des Chasseurs de la Vendée informe ses visiteurs et les oriente vers les démarches et formations qui les concernent.

La refonte doit partir des besoins des visiteurs, et non de l'organisation interne des services. Après le cadrage, l’utilisateur a explicitement demandé le 1 novembre 2026 l’implémentation du site complet avec la piste 8 « dossiers ouverts », en parallèle de la validation du design par la cliente.

L'utilisateur demande de regrouper toutes les démarches dans « Mes démarches », pour les distinguer du reste du site consacré à la prise d'information. Les mêmes liens peuvent aussi être proposés dans les rubriques d'information, sans dupliquer les pages : « Devenir chasseur » doit notamment donner accès à « Passer mon permis » et « Valider mon permis en Vendée ».

Le 12 décembre 2026, l’utilisateur choisit le PDF fourni « Arborescence - 111226 » comme référence du menu, plutôt que la carte mentale ou le menu de la maquette d’accueil. Le 14 décembre, il demande de retirer « Communication & actualités » et plusieurs raccourcis du menu, sans supprimer leurs destinations. Les formations restent regroupées dans « Vos démarches » et les adresses existantes sont conservées. Les sujets sans contenu vérifié restent à compléter avant publication.

Le 14 décembre 2026, l’utilisateur demande de comparer l’arborescence du site au tableau Miro et confirme l’ordre de ses formations comme référence pour le catalogue. Le menu Miro diffère du menu confirmé par le PDF ; ces différences autres que l’ordre des formations restent à arbitrer. Les contenus manquants de formations seront fournis ultérieurement : ne pas créer de fiches sans ces éléments.

## Operating Context

Le dépôt contient déjà un site Astro statique, du contenu migré de WordPress, des ressources documentaires, des annuaires et des liens vers des services externes.

Le futur site doit rester statique. L'utilisateur a confirmé que les inscriptions, validations et autres services externes sont conservés : le site explique puis oriente ; il ne remplace pas les services authentifiés.

Le 12 décembre 2026, l’utilisateur valide une recherche statique dans la barre de navigation, sous la forme d’un champ discret « Recherche » avec une loupe. Elle porte sur les pages publiques et les références aux documents, sans indexer le texte intégral des PDF ni les anciennes adresses de redirection.
La recherche se lance automatiquement à partir de quatre caractères après une courte pause de frappe. La touche Entrée et la loupe la lancent immédiatement.

## Capabilities and Constraints

- Repartir d'un code propre lors de l'implémentation de la refonte.
- Récupérer le contenu utile du site existant, sans considérer son classement ou ses composants comme des décisions à conserver.
- Ne pas publier de rubrique ni de documents de recettes.
- Retirer les fonctionnalités d'édition et l'administration du site lors de cette implémentation.
- Ne pas confondre suppression de l'édition du site et suppression des accès aux espaces adhérents externes.
- Le cadrage reste la source des parcours ; la demande explicite autorise désormais le remplacement de l’implémentation, sans perte des contenus et accès utiles.
- « Mes démarches » doit donner accès à : passer le permis, le valider, se former, déclarer ses prélèvements, une arme, un dégât ou une perte, et un accès unique « Espace Adhérent ».
- « Espace Adhérent » est l’accès unique au portail RETRIEVER pour les chasseurs, responsables de territoire et maîtres d’équipage : <https://fdc85-2.retriever-ea.fr/html/Connexion.aspx>. Ne pas proposer d’accès distinct maître d’équipage.
- Pour les dégâts, distinguer grand gibier et DECLADOM (non indemnisable, selon la demande utilisateur) ; pour les pertes, distinguer permis et arme. Les modalités et l'éligibilité restent à vérifier auprès des sources officielles avant publication.
- Placer les coordonnées, dont le numéro de téléphone, dans le pied de page commun et sur une page « Nous contacter », pas dans l'en-tête ni dans le contenu principal de l'accueil. Le pied de page reste présent sur l'accueil.
- Ne pas inventer de dates, tarifs, conditions d'inscription, obligations réglementaires ou disponibilités de formation.
- L’implémentation conserve Astro en génération statique. Chaque push sur `main` déclenche la publication de la bêta à la racine de `https://beta.chasse85.fr` sur OVHcloud, sans modifier le site actuel `https://chasseur-vendeen.fr`. Aucun serveur applicatif ni compte local n’est ajouté.
- Au remplacement de WordPress, conserver le domaine `chasseur-vendeen.fr` et les URL publiques qui restent valides. Rediriger les anciennes adresses vers leur équivalent lorsqu’il existe, sinon vers l’accueil.
- Conserver Umami, YouTube et Facebook derrière un module de consentement. Sans accord pour le service concerné, le module d’accueil propose un lien direct vers la vidéo YouTube ou la page Facebook dans un nouvel onglet, sans modifier les choix. Ces choix restent modifiables depuis le pied de page.
- Permettre l’installation du site comme application web. Sur mobile, proposer l’installation au plus tôt 20 secondes après l’acceptation de tous les services, ou dès l’arrivée si cet accord est déjà enregistré depuis au moins 20 secondes. Ne pas répéter l’invitation après un refus ni l’afficher en même temps que les choix de confidentialité.

## Brand Commitments

Conserver l'identité de l'organisme : Fédération Départementale des Chasseurs de la Vendée, FDC 85.

La cliente apprécie l'accueil de <https://fdc41.com/>, en particulier la succession accès rapides puis actualités. Cette référence porte sur la hiérarchie de l'accueil ; elle ne constitue pas une demande de copie graphique.

La piste 8 `v2-folders` est la direction de travail initiale. Le 19 novembre 2026, l’utilisateur demande une palette rapprochée du logo fourni (verts, bleu et brun), ainsi que la composition d’accueil issue de son croquis. Le 12 décembre 2026, il fournit la charte graphique et demande de l'appliquer avec une lecture confortable et une navigation simple. Après présentation des maquettes, il retient les changements de structure des pages « La Fédération » et « Nos formations » ; leurs chiffres et photographies restent à vérifier. Ne pas en déduire une validation globale par la cliente.

Le 14 décembre 2026, l’utilisateur choisit la piste « Blanc & signatures » pour l’en-tête : barre blanche et logo couleur fourni, puis demande des raccourcis de la même couleur ocre foncé que le bouton Menu. Cette décision ne vaut pas validation globale par la cliente.

Le 14 décembre 2026, l’utilisateur demande des listes sans fond inspirées de « Vos démarches » pour les index, en conservant les descriptions ; les formations et l’organigramme gardent leur présentation. La taille connue des fichiers suit leur titre, sans étiquette de format ou de page web.

## Evidence on Hand

- Brief utilisateur et confirmation de la conservation des services externes.
- PDF fourni « Mon premier tableau » : proposition d'arborescence, pas décision validée.
- PDF fourni « Arborescence - 111226 » : référence du menu choisie par l’utilisateur le 12 décembre 2026.
- `src/content/` : contenu existant à auditer avant réutilisation.
- `src/content/site.json` : identité et paramètres actuels, à revérifier avant publication.
- Le cadrage proposé et ses sources figurent dans `docs/refonte/personas-et-navigation.md`.

## Product Principles

1. Permettre au visiteur de reconnaître son action sans connaître les termes internes de la Fédération.
2. Distinguer obtenir le permis, valider le permis et se former.
3. Expliquer un service externe si le parcours le nécessite. « Valider mon permis » ouvre directement le portail officiel pour la Vendée, sans page intermédiaire.
4. Classer les documents par besoin plutôt que par format de fichier.
5. Regrouper les démarches et distinguer leur accès des rubriques d'information et des actualités datées.
6. Afficher l’action principale d’une page dans un bouton visible dans le contenu, pas dans « Liens utiles ». Si une page intermédiaire n’apporte pas d’information nécessaire, lier directement la destination et conserver l’ancienne adresse en redirection. Depuis « Déclarer un dégât », l’entrée DECLADOM ouvre directement le portail officiel.

## Accessibility & Inclusion

Prévoir une navigation explicite, un vocabulaire courant, une lecture confortable et une aide humaine accessible. L'âge ne doit ni enfermer les visiteurs dans un persona « senior », ni justifier une interface infantilisante.

Le socle actuel vise WCAG 2.2 AA. La refonte doit préserver cette ambition ; les contrôles automatiques ne constituent pas une certification.

Le bouton « Menu » ouvre les rubriques et les raccourcis retenus sur ordinateur et mobile. Le 12 décembre 2026, l’utilisateur demande que le menu tienne sans défilement sur un écran d’ordinateur courant ; les sous-rubriques restent accessibles depuis leur page de rubrique. L’ouverture et la fermeture doivent être explicites et utilisables au clavier (dont Échap), au toucher et au zoom.
