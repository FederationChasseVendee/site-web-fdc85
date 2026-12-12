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

Les variantes et icônes fournies sont dans `public/assets/identite/logos/`. `logo-horizontal.svg` est un recadrage du logo rectangulaire fourni, sans modification de son dessin. Le livre de marque réserve le logo fixe aux fonds sans photographie ; préserver ses proportions et sa lisibilité.

Privilégier la nature, la faune, la flore et les actions de la Fédération ; le livre de marque exclut les photographies de tableaux de chasse. Les droits des images des maquettes doivent être vérifiés avant publication.

## Accessibilité et décisions

Le site s'inspire des maquettes : fonds blancs et sable, vert profond et ocre, grandes photographies, titres sur bandeaux et cartes sobres. Utiliser des contrastes suffisants plutôt que reproduire les superpositions peu lisibles. Conserver les liens visibles, y compris sans survol.

Le texte courant est à une taille normale et confortable (base 1rem), avec des titres hiérarchisés sans surdimensionnement. Écrire court et supprimer les explications redondantes. Conserver des cibles faciles à activer, un focus visible et un usage complet au clavier, au toucher et au zoom ; ne pas remplacer les libellés par des icônes seules. L'utilisateur a retenu le principe des maquettes « La Fédération » et « Nos formations » ; leurs chiffres et photographies restent à vérifier séparément.
