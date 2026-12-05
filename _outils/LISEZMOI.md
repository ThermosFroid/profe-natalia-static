# Outils du site

Ce dossier n'est pas publié : GitHub Pages ignore les dossiers dont le nom commence par `_`.

## Avant chaque publication

```bash
python3 _outils/maj_site.py
```

Le script met à jour toutes les pages `.html` :

- **le menu et le pied de page**, identiques partout, avec la rubrique en cours mise en avant ;
- **l'aperçu de partage** (WhatsApp, Facebook) à partir du titre et de la description de chaque page ;
- **le numéro de version des CSS et JS** (`?v=…`), calculé à partir du contenu de chaque fichier : un fichier modifié est rechargé par les navigateurs, un fichier inchangé reste en cache ;
- **`sitemap.xml`**, avec toutes les pages sauf la 404.

Il vérifie aussi les liens internes (page ou ancre introuvable) et les exercices appelés par les pages. S'il signale un problème, il s'arrête avec la liste « À corriger ».

## Modifier le menu

Le menu est décrit en haut de `maj_site.py` :

- `MENU` : les liens principaux (Accueil, À propos, Cours, Exercices, Contact) ;
- `EXERCICES` : les catégories du sous-menu « Exercices », chacune liée à sa section de `exercices.html`.

Modifier la liste, puis relancer le script : les 19 pages sont mises à jour.

## Ajouter une page

Copier une page existante du même genre, changer son `<title>`, sa description et son contenu, puis lancer le script. Il ajoute la page au sitemap et met son menu à jour. Penser à ajouter sa carte dans `exercices.html`.

## Polices

Les polices sont hébergées dans `assets/polices/` (licence SIL OFL 1.1, fichiers `OFL-*.txt` à garder à côté) :
Fraunces pour les titres, Nunito Sans pour le texte, Caveat pour la touche manuscrite de l'accueil.
Elles ne contiennent que les caractères latins (français, espagnol). Le script ajoute dans chaque page
le préchargement de Fraunces et de Nunito Sans.
