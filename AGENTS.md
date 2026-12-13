# Consignes pour la refonte FDC 85

## Sources de décision

- Lire `PRODUCT.md` pour le périmètre et les contraintes confirmés.
- Lire `docs/refonte/personas-et-navigation.md` pour les personas, les parcours, le regroupement des contenus et les propositions à valider.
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

Lors de l’import d’un nouvel arrêté d’ouverture et de clôture ou d’un autre arrêté de la saison qui modifie les périodes de chasse, mettre systématiquement à jour `src/content/hunting-season.ts` dans la même pull request : dates générales et particulières vérifiées, conditions et liens officiels. Le calendrier et l’agenda d’accueil utilisent cette source commune.

Écrire de façon concise : ne pas ajouter de texte explicatif, de répétitions ou de remplissage lorsqu'une information ou une action est déjà claire. Préserver les avertissements utiles et les informations nécessaires aux démarches.

La moyenne d'âge élevée appelle une lecture confortable, pas une police surdimensionnée : conserver une hiérarchie équilibrée et assez d'informations visibles. Prévoir des liens explicites, des cibles faciles à activer, un focus visible, un usage au clavier et un zoom sans perte d'information. Le bouton « Menu » présente les rubriques et les raccourcis prioritaires sans défilement sur un écran d'ordinateur courant. Les sous-rubriques restent accessibles depuis les pages de rubrique, sans dépendre du survol.

## Direction visuelle

- Prendre le site public actuel comme référence. Avant de modifier une interface, lire `.github/skills/identite-fdc85/SKILL.md` et regarder la page existante la plus proche. Ne pas repartir des anciennes maquettes ni du graphisme FDC 41.
- Réutiliser les jetons de `src/styles/global.css` et les composants ou modèles existants (`PageHeader`, `SmartLink`, carrefours, index et fiches). Ne pas recréer localement une palette, une typographie ou un style de composant équivalent. Si un nouveau motif doit servir à plusieurs pages, le définir une fois dans le système commun et documenter son usage dans le skill.
- Préserver ce qui a rendu le site plus clair : une photo qui laisse lire les accès rapides dès l'arrivée, les actualités ensuite, et un menu où les rubriques et les raccourcis ne se mélangent pas. Ne pas reproduire une maquette en l'habillant seulement de ses couleurs : comparer d'abord la composition, l'ordre et la hiérarchie.
- Garder les liens explicites, sans double chevron décoratif, et les textes courts. Sur ordinateur et mobile, comparer le rendu à une page de référence sans réduire le texte ni les cibles pour faire tenir le contenu. Vérifier aussi le clavier, le focus et le zoom.

Cette référence interne ne vaut pas validation globale par la cliente. Ne pas créer de `DESIGN.md` concurrent avant validation de la direction visuelle.

## Architecture du code

- Les routes `src/pages/` assemblent les écrans ; les gabarits `src/templates/` rendent les collections ; `src/components/` porte les blocs d'interface. Garder les textes et liens éditoriaux dans `src/content/` lorsqu'un schéma les prévoit. Pour une composition propre à une page, isoler le bloc dédié plutôt que d'étendre le gabarit commun avec des tests sur l'URL.
- Placer dans `src/lib/` les règles métier utilisées à plusieurs endroits ou testables sans DOM. Une même règle ne doit pas diverger entre le build et le navigateur : pour une échéance calendaire en Vendée, fixer explicitement le fuseau `Europe/Paris` et couvrir le passage à minuit. Pour une donnée calculée au build qui doit rester à jour, préciser ce qui la rafraîchit après le déploiement.
- Chaque composant possède ses styles et ses points d'accroche DOM. Garder dans `global.css` les styles de base et les motifs réellement partagés ; conserver les styles propres à un bloc dans son `<style>` Astro. Si une adaptation est nécessaire, exposer une variante explicite plutôt que cibler les classes internes d'un enfant via `:global()`. Ne pas ajouter de `!important` pour résoudre un conflit local de spécificité. Supprimer les styles qui n'ont plus d'usage en même temps que leur balisage.
- Si plusieurs composants doivent réagir au même état navigateur, définir le contrat (lecture et événement de changement) dans un module partagé. Ne pas lire les sélecteurs, attributs de visibilité ou clés d'état internes d'un autre composant.
- Tester les règles par leur interface et les interactions par leurs effets observables. Utiliser les contrôles du HTML généré pour vérifier les liens, la sémantique et les invariants de publication, pas l'ordre des attributs ni les classes de présentation. Réserver les commentaires aux contraintes que le code n'explique pas : source d'un calcul, règle métier non évidente ou particularité du navigateur.

## Travail dans le dépôt

Respecter `.github/copilot-instructions.md` : branche dédiée, commit et pull request pour chaque modification ; aucune fusion sans accord explicite.

Lors de toute modification de l’infrastructure du site (hébergement, DNS, certificats, déploiement, accès ou supervision), mettre à jour [le guide d’exploitation](EXPLOITATION.md) dans la même pull request, y compris les liens, procédures et captures concernés.

Pour du code, utiliser les commandes existantes de `package.json` et les contrôles les plus ciblés couvrant le changement. Les modifications documentaires seules ne nécessitent pas de build.
