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
- **`sitemap.xml`**, avec les pages publiques des deux langues. En sont exclues la 404 et les pages réservées (administration, et toute page qui charge `espace.js` : espace élève et pages d'exercices), qui reçoivent `<meta name="robots" content="noindex">` dans le bloc « partage » : un visiteur venu de Google n'y trouverait que la connexion.

Il vérifie aussi les liens internes (page ou ancre introuvable), les exercices appelés par les pages (dans `_prive/contenu/`, ou dans `demo.js` pour la page de démo), et signale une page qui n'existe que dans une langue. Il vérifie enfin que chaque page et sa version espagnole ont la même structure (exercices, ancres, images, liens, nombre de sections et de titres), la typographie française (guillemets « », espace avant `: ; ? !`, en épargnant les morceaux d'espagnol), que titres et descriptions sont présents et uniques dans chaque langue, et que chaque exercice a son aide-mémoire « Revoir la règle » ou « Revoir la conjugaison » (sauf le vocabulaire, les situations, la démo et les révisions : `SANS_AIDE_MEMOIRE`). Il signale aussi, sans bloquer (« À surveiller »), les classes CSS sans style et les règles de `style.css` que plus rien n'utilise.

S'il signale un problème, il s'arrête avec la liste « À corriger ».

`python3 _outils/maj_site.py --verifier` fait les mêmes vérifications sans rien modifier, et échoue aussi si une page n'est pas à jour.
C'est ce que lance le **crochet git avant chaque commit** (`_prive/hooks/pre-commit`, installé par `sh _prive/installer.sh`) :
un commit qui touche des pages, du CSS ou du JS est refusé tant qu'il reste un point « À corriger ».
Pour passer outre exceptionnellement : `git commit --no-verify`.

La documentation du site (conventions, décisions déjà prises), la configuration de Claude Code (`.claude/`) et
les agents de relecture sont dans le dépôt privé : voir `_prive/LISEZMOI.md`.

## Les deux langues

Chaque page existe deux fois, avec le même nom de fichier : `cours.html` en français, `es/cours.html` en espagnol.
Le bouton FR / ES passe de l'une à l'autre. Une modification de texte se fait donc **dans les deux fichiers**.

- Les pages de `es/` portent `<html lang="es">` et appellent les fichiers communs avec `../` (`../style.css`, `../assets/…`, `../exercices.js`).
- Les scripts d'exercices sont communs aux deux langues : ils lisent la langue de la page et choisissent leurs textes.
  - questions de `exercices.js` (dans `_prive/contenu/exos.js`) : chaque question peut avoir un objet `es:{…}` qui remplace ses champs en espagnol (`why`, et `fr` quand l'indice n'est pas une traduction). Sans `es.fr`, l'indice reste la traduction française.
  - situations (`_prive/contenu/situacion-*.js`) : `whoHintEs`, `toWhoEs`, l'indice espagnol en 5e élément de chaque phrase de `quien`, l'explication espagnole en 3e élément de chaque mauvaise réponse du dialogue.
- La 404 n'existe qu'en français (GitHub Pages n'en sert qu'une).

## Modifier le menu

Le menu est décrit en haut de `maj_site.py`, en français et en espagnol :

- `MENU` : les liens principaux (Accueil, À propos, Cours, Tarifs, Contact, Espace élève) ;
- `TEXTES` (`prof`, `espace_admin`, `espace_ex`, `espace_res`) : le sous-menu de l'espace, affiché une fois connectée
  (Mes exercices, Mes résultats, Se déconnecter ; pour une administratrice, « Espace prof » et Administration en premier).

Modifier la liste dans les deux langues, puis relancer le script : toutes les pages sont mises à jour.

## Ajouter une page

Copier une page existante du même genre, changer son `<title>`, sa description et son contenu, puis lancer le script. Il met son menu à jour et l'ajoute au sitemap (sauf une page d'exercices, qui charge `espace.js` : elle est mise en `noindex`). Faire de même dans `es/` pour la version espagnole (le script signale une page sans traduction). Penser à ajouter sa carte dans `exercices.html` et `es/exercices.html`.

## Polices

Les polices sont hébergées dans `assets/polices/` (licence SIL OFL 1.1, fichiers `OFL-*.txt` à garder à côté) :
Fraunces pour les titres, Nunito Sans pour le texte, Caveat pour la touche manuscrite de l'accueil.
Elles ne contiennent que les caractères latins (français, espagnol). Le script ajoute dans chaque page
le préchargement de Fraunces et de Nunito Sans.

## Espace élève (Firebase)

Les exercices sont réservés aux élèves connectés. Le site reste sur GitHub Pages ; les comptes, le contenu
des exercices et les résultats sont dans Firebase (projet `profe-natalia`, formule gratuite Spark).

- `firebase.js` : la connexion au projet (configuration publique, pas un secret).
- `espace.js` : formulaire de connexion, ouverture des exercices, enregistrement des résultats. Chargé sur
  toutes les pages d'exercices, sur `espace.html` (l'accueil de l'élève), `mes-resultats.html` et les pages de l'espace (`admin.html`, `bibliotheque.html`,
  `mes-cours.html`, `gestion-exercices.html`, `tableau-de-bord.html`).
- `accueil-espace.js` : l'accueil de l'élève (`espace.html`) : prochain cours, anecdote de la semaine (`semanas.js`, dessins
  `assets/semanas/`), voyage en Colombie (`voyage.js`), progrès, et le repaso de ses erreurs ou un défi du jour, joués par
  `exercices.js` dans une fenêtre (collection `repasos`, un document par élève).
- `admin.js` : la page Administration (ajouter, suspendre, supprimer des élèves ; voir leurs résultats ; combien d'exercices
  sont ouverts à chacun, et le bouton « Gérer les exercices »).
- `gestion-exercices.js` : la page Gestion des exercices (administratrices seulement, sans entrée dans le menu : on y arrive
  depuis le tableau de l'Administration) : ouvrir ou fermer les exercices d'un élève (fiche `eleves`, champ `ouverts`).
- `catalogue-exercices.js` : **généré par `maj_site.py`** à partir de `exercices.html` et des pages d'exercices (FR et ES) :
  catégories, cartes, étapes et exercices, avec leur niveau et la clé de leurs résultats (`res`). Un exercice = un bloc `.exblock` (clé `page:ancre`,
  `presente:tener`), ou une page sans bloc (clé `page`, `numeros`). Pour qu'un exercice puisse être ouvert, son bloc doit
  être montré par une carte de `exercices.html` et, sur une page de conjugaison, par une pastille du sommaire (le script
  le vérifie). Sur toute page à sommaire « Votre parcours », FR et ES, le script signale aussi un bloc sans pastille.
  Les étapes ne passent dans le catalogue que pour une carte sans ancre dont le sommaire a des titres d'étape et plusieurs pastilles par étape (conjugaison) ; les situations (sommaire sans étapes) et les cartes à ancre gardent la liste simple. Changer l'ancre d'un bloc change sa clé : les élèves devront se le voir rouvrir.
- `cartes-exercices.js` : sur `exercices.html`, pour un élève connecté, les cartes « Pas encore ouvert », « 3 sur 22
  exercices ouverts », « Nouveau », et le bandeau des exercices ouverts depuis moins d'une semaine.
- `bibliotheque.js` : la page Bibliothèque (administratrices seulement) : les livres prêtés aux élèves
  (collections `livres`, `couvertures`, `prets`). Les photos de couverture sont réduites dans le navigateur
  avant l'envoi (pas de Storage en formule Spark) : une miniature dans la fiche du livre, la grande image à part.
- `tableau-de-bord.js` : la page Tableau de bord (administratrices seulement) : heures, recettes et élèves d'une période,
  calculés dans le navigateur à partir des cours, des élèves et des personnes sans compte (rien n'est enregistré),
  graphiques en SVG sans bibliothèque, deux fichiers CSV faits dans le navigateur.
- `firestore.rules` : les règles de sécurité, publiées par `npm run regles` dans `_prive/outils-node/` (voir plus bas).
- Les moteurs (`exercices.js`, `match.js`, `situacion.js`, `numeros.js`, `saludos.js`) sont publics mais
  ne contiennent plus les questions : ils s'inscrivent dans `window.LANCEURS` et `espace.js` les lance avec
  le contenu des exercices de la page ouverts à l'élève, lu dans Firestore (`exercices/<clé>`, un document par exercice ;
  les règles refusent les autres). Les exercices fermés gardent leur place, avec un cadenas.

### Le contenu des exercices : `_prive/`

Les questions, images et dialogues sont dans `_prive/contenu/` : ce dossier est **exclu du dépôt**
(`.gitignore`), puisque le dépôt GitHub est public. Il a son propre dépôt **privé** :
`ThermosFroid/profe-natalia-prive` (`_prive/` est un dépôt git à part, avec son `LISEZMOI.md`).
Sur un autre ordinateur, après avoir cloné le site : `git clone https://github.com/ThermosFroid/profe-natalia-prive.git _prive`.

Après toute modification d'un exercice :

1. lancer le serveur local, puis ouvrir `http://localhost:8765/_outils/publier-exercices.html` ;
2. vérifier le tableau (« Tout est cohérent »), se connecter avec un compte administrateur, cliquer sur « Publier » :
   un document par exercice (`exercices/<clé>`) ; ceux des exercices retirés du site sont effacés.
3. enregistrer dans le dépôt privé : `cd _prive && git add -A && git commit -m "…" && git push`.

Ajouter un exercice : sa question dans `_prive/contenu/exos.js` (ou son jeu dans `images.js`, sa situation
dans `situacion-<nom>.js`), son bloc dans la page (`data-exo`, `data-set`), puis `maj_site.py` et la publication.

### Réglages dans la console Firebase (une fois)

1. **Authentication > Mode de connexion** : « Adresse e-mail/Mot de passe » activé.
   **Paramètres > Domaines autorisés** : `profenatalia.fr` (et `localhost`, présent par défaut).
2. **Règles Firestore** : `cd _prive/outils-node && npm run regles` (tests, puis publication de `firestore.rules` par l'outil
   Firebase, après `npx firebase login` une fois sur l'ordinateur). Sans l'outil : *Firestore Database > Règles*, coller
   le contenu de `firestore.rules`, puis « Publier ».
3. **Comptes administrateurs** : *Authentication > Utilisateurs > Ajouter un utilisateur* (e-mail + mot de passe
   provisoire), copier son « UID utilisateur », puis *Firestore > Commencer une collection* `admins`,
   document dont l'ID est cet UID (un champ au choix, par exemple `nom`). Le mot de passe se change ensuite
   avec « Mot de passe oublié ? » sur la page Espace élève.
4. **Authentication > Modèles > Réinitialisation du mot de passe** : c'est l'e-mail que reçoit une nouvelle élève
   (et celui du mot de passe oublié). Nom de l'expéditeur : `Profe Natalia`. Objet et texte conseillés :
   « Profe Natalia : choisissez votre mot de passe » / « ¡Hola! Pour accéder aux exercices de Profe Natalia,
   choisissez votre mot de passe en cliquant sur ce lien : %LINK% … Si vous n'avez rien demandé, ignorez ce message. »

### Gestion des élèves

Page `admin.html` (lien « Administration » une fois connecté) : ajouter une élève (nom, e-mail, langue de l'e-mail)
crée son compte et lui envoie l'e-mail pour choisir son mot de passe. « Suspendre » coupe l'accès sans rien effacer ;
« Supprimer » efface l'élève, ses résultats, son repaso et l'historique de ses prêts de livres (refusé tant qu'elle a un livre chez elle ; son compte de connexion reste dans *Authentication*, à supprimer à la main).

Page `bibliotheque.html` (« Bibliothèque » dans le menu de l'Espace prof) : les livres (ajout, fiche, modification, suppression)
et les prêts (prêter, livre rendu, modifier la date de retour prévue, ou celle du rendu, et la note, supprimer). Le lien « Livres » de la page Administration ouvre les prêts d'une élève.
Les mentions légales annoncent une suppression des données un an après la fin des cours.
