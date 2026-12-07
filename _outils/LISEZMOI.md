# Outils du site

Ce dossier n'est pas publié : GitHub Pages ignore les dossiers dont le nom commence par `_`.

## Avant chaque publication

```bash
python3 _outils/maj_site.py
```

Le script met à jour toutes les pages `.html`, en français (racine) et en espagnol (`es/`) :

- **le menu et le pied de page**, identiques partout dans chaque langue, avec la rubrique en cours mise en avant, et le **bouton FR / ES** en haut à droite ;
- **l'aperçu de partage** (WhatsApp, Facebook) à partir du titre et de la description de chaque page, et les liens `hreflang` qui indiquent à Google la version de l'autre langue, ainsi que le script de mesure d'audience Umami (constante `UMAMI`) ;
- **le numéro de version des CSS et JS** (`?v=…`), calculé à partir du contenu de chaque fichier : un fichier modifié est rechargé par les navigateurs, un fichier inchangé reste en cache ;
- **`sitemap.xml`**, avec toutes les pages des deux langues sauf la 404.

Il vérifie aussi les liens internes (page ou ancre introuvable), les exercices appelés par les pages, et signale une page qui n'existe que dans une langue. S'il signale un problème, il s'arrête avec la liste « À corriger ».

## Les deux langues

Chaque page existe deux fois, avec le même nom de fichier : `cours.html` en français, `es/cours.html` en espagnol.
Le bouton FR / ES passe de l'une à l'autre. Une modification de texte se fait donc **dans les deux fichiers**.

- Les pages de `es/` portent `<html lang="es">` et appellent les fichiers communs avec `../` (`../style.css`, `../assets/…`, `../exercices.js`).
- Les scripts d'exercices sont communs aux deux langues : ils lisent la langue de la page et choisissent leurs textes.
  - `exercices.js` : chaque question peut avoir un objet `es:{…}` qui remplace ses champs en espagnol (`why`, et `fr` quand l'indice n'est pas une traduction). Sans `es.fr`, l'indice reste la traduction française.
  - fichiers `*-data.js` des situations : `whoHintEs`, `toWhoEs`, l'indice espagnol en 5e élément de chaque phrase de `quien`, l'explication espagnole en 3e élément de chaque mauvaise réponse du dialogue.
- La 404 n'existe qu'en français (GitHub Pages n'en sert qu'une).

## Modifier le menu

Le menu est décrit en haut de `maj_site.py`, en français et en espagnol :

- `MENU` : les liens principaux (Accueil, À propos, Cours, Tarifs, Exercices, Contact) ;
- `EXERCICES` : les catégories du sous-menu « Exercices », chacune liée à sa section de `exercices.html`.

Modifier la liste dans les deux langues, puis relancer le script : toutes les pages sont mises à jour.

## Ajouter une page

Copier une page existante du même genre, changer son `<title>`, sa description et son contenu, puis lancer le script. Il ajoute la page au sitemap et met son menu à jour. Faire de même dans `es/` pour la version espagnole (le script signale une page sans traduction). Penser à ajouter sa carte dans `exercices.html` et `es/exercices.html`.

## Polices

Les polices sont hébergées dans `assets/polices/` (licence SIL OFL 1.1, fichiers `OFL-*.txt` à garder à côté) :
Fraunces pour les titres, Nunito Sans pour le texte, Caveat pour la touche manuscrite de l'accueil.
Elles ne contiennent que les caractères latins (français, espagnol). Le script ajoute dans chaque page
le préchargement de Fraunces et de Nunito Sans.
