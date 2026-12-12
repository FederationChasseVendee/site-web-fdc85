# Consignes pour la refonte FDC 85

## Sources de décision

- Lire `PRODUCT.md` pour le périmètre et les contraintes confirmés.
- Lire `docs/refonte/personas-et-navigation.md` pour les personas, les parcours, le regroupement des contenus et les propositions à valider.
- Les documents de migration décrivent l'existant ; ils ne prescrivent pas le futur site.
- Distinguer explicitement une décision confirmée, une proposition et un point à vérifier.
- Actualiser ces documents lorsqu'une décision est validée. Ne pas créer une autorité concurrente.

## Étape actuelle : implémentation provisoire

La demande explicite du 1 novembre 2026 autorise l’implémentation du site public statique à partir de la piste 8 « dossiers ouverts » (`v2-folders`), en parallèle de la validation visuelle avec la cliente. L’ancienne limitation au seul cadrage est dépassée.

Retirer l’édition et l’administration du site, mais préserver les contenus utiles, les documents, les anciennes URL et les accès externes aux inscriptions, validations et espaces adhérents. Ne pas confondre autorisation d’implémenter et autorisation de publier ou de fusionner.

## Principes UX

- Partir d'une action ou d'une question réelle du visiteur.
- Distinguer « Passer mon permis », « Valider mon permis » et les formations des chasseurs déjà titulaires.
- Suivre les sept rubriques du PDF « Arborescence - 111226 », pas le menu de la maquette d'accueil. Regrouper toutes les démarches dans « Vos démarches », y compris passer le permis et se former. Les autres rubriques informent et renvoient aux mêmes pages de démarche, sans deuxième parcours d'inscription.
- Dans « Devenir chasseur », donner directement accès à « Passer mon permis » et « Valider mon permis en Vendée » : ce sont des liens vers les démarches existantes, pas des copies.
- Proposer un seul accès « Espace Adhérent » pour les chasseurs, responsables de territoire et maîtres d’équipage, vers le portail RETRIEVER actuel ; ne pas proposer d’accès distinct maître d’équipage.
- Conserver les huit entrées demandées et les distinctions dégâts grand gibier / DECLADOM et perte de permis / perte d'arme. Ne pas promettre une indemnisation ni inventer de procédure de déclaration ; vérifier les modalités officielles avant publication.
- Donner à chaque contenu une destination principale et autoriser des raccourcis depuis d'autres parcours ; ne pas dupliquer les pages.
- Rattacher documents, formulaires et tutoriels au sujet concerné. Un index transversal peut compléter les parcours, jamais les remplacer.
- Garder l'aide accessible grâce au lien « Nous contacter ». Placer les coordonnées dans le pied de page commun et sur cette page, sans afficher le numéro dans l'en-tête ou le contenu principal de l'accueil.
- Écrire les sigles en toutes lettres à la première occurrence. Employer le nom d'un outil externe en complément de l'action, pas comme seul libellé.
- Ne pas imposer un choix de persona avant l'accès au site.

## Contenu et accessibilité

Ne pas inventer de règles, de tarifs, de dates, de témoignages ni de services. Revérifier les informations saisonnières et les liens externes avant publication. Signaler ce qui est ancien, indisponible ou encore à confirmer.

Écrire de façon concise : ne pas ajouter de texte explicatif, de répétitions ou de remplissage lorsqu'une information ou une action est déjà claire. Préserver les avertissements utiles et les informations nécessaires aux démarches.

La moyenne d'âge élevée appelle une lecture confortable, pas une police surdimensionnée : conserver une hiérarchie équilibrée et assez d'informations visibles. Prévoir des liens explicites, des cibles faciles à activer, un focus visible, un usage au clavier et un zoom sans perte d'information. Ne pas réserver les menus au survol. La demande explicite du 1 novembre 2026 autorise désormais le menu complet derrière le bouton « Menu » sur tous les écrans ; ses rubriques et sous-rubriques doivent rester accessibles au clavier, au toucher et au zoom.

## Direction visuelle

Appliquer la charte fournie et s'approcher des maquettes FDC 85 pour la composition et les composants, sans supposer leur validation globale par la cliente. Le skill local `.github/skills/identite-fdc85/SKILL.md` décrit les règles visuelles de travail. La référence FDC 41 concerne surtout l'ordre « accès rapides, puis actualités » ; ne pas copier son graphisme.

La piste 8 est un choix de travail provisoire demandé par l’utilisateur, pas une identité validée par la cliente. Conserver l’atelier de comparaison ; ses autres variantes ne sont pas la direction de ce chantier. Établir la direction visuelle avec la cliente avant de créer `DESIGN.md`.

## Travail dans le dépôt

Respecter `.github/copilot-instructions.md` : branche dédiée, commit et pull request pour chaque modification ; aucune fusion sans accord explicite.

Pour du code, utiliser les commandes existantes de `package.json` et les contrôles les plus ciblés couvrant le changement. Les modifications documentaires seules ne nécessitent pas de build.
