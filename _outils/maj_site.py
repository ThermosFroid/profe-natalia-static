#!/usr/bin/env python3
"""Met à jour les parties communes du site, à lancer avant chaque publication :

    python3 _outils/maj_site.py

Ce que fait le script, sur toutes les pages .html de la racine (en français)
et du dossier es/ (en espagnol, mêmes noms de fichiers) :
  1. réécrit l'en-tête (menu, bouton FR / ES) et le pied de page à partir des
     modèles ci-dessous, dans la langue de la page, en marquant le lien de la
     rubrique en cours (aria-current) ;
  2. réécrit le bloc « partage » (aperçu WhatsApp / Facebook, adresse canonique,
     icônes PNG) à partir du <title> et de la description de chaque page,
     ajoute le script de mesure d'audience Umami (UMAMI ci-dessous),
     et ajoute l'ancre #contenu sur <main> pour le lien « Aller au contenu » ;
  3. met sur chaque CSS et JS local un numéro de version tiré de son contenu
     (?v=...), pour que les navigateurs rechargent un fichier dès qu'il change ;
  4. régénère sitemap.xml ;
  5. vérifie les liens internes (page ou ancre introuvable) et les exercices
     appelés par data-exo / data-set ;
  6. vérifie que chaque page française et sa version espagnole ont la même
     structure (exercices, ancres, images, titres), la typographie française
     (guillemets « », espace avant : ; ? !), et que titres et descriptions sont
     présents et uniques dans chaque langue ;
  7. signale, sans bloquer, les classes CSS utilisées mais jamais définies dans
     style.css, et les règles de style.css que plus rien n'utilise ;
  8. régénère catalogue-exercices.js, la liste de tous les exercices (catégories,
     cartes de exercices.html, étapes, exercices, niveaux, en français et en
     espagnol), lue par la page Gestion des exercices et l'espace élève.

Avec --verifier, le script ne modifie aucun fichier : il échoue si une page
n'est pas à jour ou s'il reste un problème. C'est ce que lance le crochet git
avant chaque commit (voir _outils/LISEZMOI.md).

Pour ajouter une page au menu : modifier MENU ci-dessous (les deux langues) ;
le sous-menu de l'espace élève se règle dans TEXTES (espace_*). Puis relancer le script.
Le dossier _outils n'est pas publié par GitHub Pages (les dossiers qui commencent par _ sont ignorés).
"""
import datetime
import glob
import hashlib
import html
import json
import os
import re
import sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://profenatalia.fr/'

# Les deux langues du site. Les pages espagnoles sont dans es/, avec les mêmes
# noms de fichiers que les pages françaises : le bouton FR / ES passe de l'une à l'autre.
LANGUES = ['fr', 'es']
DOSSIER = {'fr': '', 'es': 'es/'}

# Menu principal : (page, libellé). « Espace élève » porte le sous-menu de l'espace (voir entete()).
MENU = {
    'fr': [
        ('index.html', 'Accueil'),
        ('a-propos.html', 'À propos'),
        ('cours.html', 'Cours'),
        ('tarifs.html', 'Tarifs'),
        ('contact.html', 'Contact'),
        ('espace.html', 'Espace élève'),
    ],
    'es': [
        ('index.html', 'Inicio'),
        ('a-propos.html', 'Sobre mí'),
        ('cours.html', 'Clases'),
        ('tarifs.html', 'Tarifas'),
        ('contact.html', 'Contacto'),
        ('espace.html', 'Mi espacio'),
    ],
}

# Les petits textes de l'en-tête, du pied de page et de l'aperçu de partage.
TEXTES = {
    'fr': dict(skip='Aller au contenu', nav='Navigation principale', menu='Ouvrir le menu',
               langues='Langue du site',
               sortir='Se déconnecter',
               # Sous-menu de l'espace : libellé pour l'administratrice, puis (libellé, description) de chaque ligne.
               prof='Espace prof',
               espace_admin=('Administration', 'Élèves et résultats'),
               espace_agenda=('Mes cours et agenda', 'Demandes, agenda et disponibilités'),
               espace_biblio=('Bibliothèque', 'Livres et prêts'),
               espace_tdb=('Tableau de bord', 'Heures, recettes et élèves'),
               espace_accueil=('Mon accueil', 'Prochain cours, repaso et voyage'),
               espace_ex=('Mes exercices', 'Conjugaison, grammaire, vocabulaire…'),
               espace_res=('Mes résultats', 'Vos scores et le détail de vos erreurs'),
               espace_cours=('Mes cours et agenda', 'Demander un cours et vos cours à venir'),
               espace_livres=('Bibliothèque', 'Livres à emprunter et vos emprunts'),
               # En-tête des pages de l'espace, une fois connecté : (page, libellé court de la barre, libellé du menu
               # sur téléphone, classe). Classes si-admin / si-eleve comme dans le sous-menu. Voir entete().
               barre=[('admin.html', 'Élèves', 'Administration', 'si-admin'),
                      ('mes-cours.html', 'Agenda', 'Agenda', 'si-admin'),
                      ('bibliotheque.html', 'Bibliothèque', 'Bibliothèque', 'si-admin'),
                      # « Dashboard » : exception voulue au site sans mot anglais (choix du 2026-12-20, DECISIONS.md)
                      ('tableau-de-bord.html', 'Dashboard', 'Tableau de bord', 'si-admin'),
                      ('espace.html', 'Accueil', 'Mon accueil', 'si-eleve'),
                      ('exercices.html', 'Exercices', 'Mes exercices', ''),
                      ('mes-resultats.html', 'Résultats', 'Mes résultats', ''),
                      ('mes-cours.html', 'Agenda', 'Mon agenda', 'si-eleve'),
                      ('bibliotheque.html', 'Bibliothèque', 'Bibliothèque', 'si-eleve')],
               compte='Mon compte', accueil=('Accueil du site', 'Cours, tarifs, contact…'),
               nom='Français', locale='fr_FR',
               image="Profe Natalia, cours d'espagnol avec une prof colombienne",
               pied=('Mentions légales', 'Aucun cookie de suivi.')),
    'es': dict(skip='Ir al contenido', nav='Navegación principal', menu='Abrir el menú',
               langues='Idioma del sitio',
               sortir='Cerrar sesión',
               prof='Espacio profe',
               espace_admin=('Administración', 'Alumnos y resultados'),
               espace_agenda=('Mis clases y agenda', 'Solicitudes, agenda y horarios'),
               espace_biblio=('Biblioteca', 'Libros y préstamos'),
               espace_tdb=('Panel de control', 'Horas, ingresos y estudiantes'),
               espace_accueil=('Mi inicio', 'Próxima clase, repaso y viaje'),
               espace_ex=('Mis ejercicios', 'Conjugación, gramática, vocabulario…'),
               espace_res=('Mis resultados', 'Tus puntajes y el detalle de tus errores'),
               espace_cours=('Mis clases y agenda', 'Pide una clase y mira tus próximas clases'),
               espace_livres=('Biblioteca', 'Libros para pedir prestados y tus préstamos'),
               barre=[('admin.html', 'Alumnos', 'Administración', 'si-admin'),
                      ('mes-cours.html', 'Agenda', 'Agenda', 'si-admin'),
                      ('bibliotheque.html', 'Biblioteca', 'Biblioteca', 'si-admin'),
                      ('tableau-de-bord.html', 'Dashboard', 'Panel de control', 'si-admin'),
                      ('espace.html', 'Inicio', 'Mi inicio', 'si-eleve'),
                      ('exercices.html', 'Ejercicios', 'Mis ejercicios', ''),
                      ('mes-resultats.html', 'Resultados', 'Mis resultados', ''),
                      ('mes-cours.html', 'Agenda', 'Mi agenda', 'si-eleve'),
                      ('bibliotheque.html', 'Biblioteca', 'Biblioteca', 'si-eleve')],
               compte='Mi cuenta', accueil=('Inicio del sitio', 'Clases, tarifas, contacto…'),
               nom='Español', locale='es_CO',
               image='Profe Natalia, clases de español con una profe colombiana',
               pied=('Aviso legal', 'Sin cookies de seguimiento.')),
}

# Pages sans rubrique active dans le menu, et pages hors du sitemap.
SANS_RUBRIQUE = {'mentions-legales.html', '404.html', 'demo.html'}  # demo.html : publique, hors de l'espace élève
HORS_SITEMAP = {'404.html'}
# Pages normales (menu, aperçu de partage…) mais absentes du sitemap et marquées <meta name="robots" content="noindex">.
# S'y ajoutent d'office les pages qui chargent espace.js (exercices réservés aux élèves, espace élève) :
# un visiteur venu de Google n'y trouverait que la connexion. Voir non_indexee().
NON_INDEXEES = {'admin.html', 'gestion-exercices.html', 'bibliotheque.html', 'mes-cours.html', 'tableau-de-bord.html'}
NOINDEX = '<meta name="robots" content="noindex">'

# Aide-mémoire (« Revoir la conjugaison », « Revoir la règle » : details.aide-conj) : chaque bloc d'exercice
# (.exblock avec data-exo) en a un, sauf le vocabulaire et les situations (data-set, pages ci-dessous),
# la démo (extrait du présent) et les blocs de révision des pages de conjugaison (tous les verbes mélangés).
SANS_AIDE_MEMOIRE = {'expresiones.html', 'familia.html', 'demo.html'}
BLOCS_SANS_AIDE = {'revision'}

# Contenu des exercices, réservé aux élèves : il n'est pas dans le dépôt public (voir .gitignore),
# mais envoyé vers Firebase par _outils/publier-exercices.html. Sert ici à vérifier les pages.
CONTENU = '_prive/contenu'

# Mesure d'audience Umami (sans cookie). data-domains : rien n'est compté en local.
# data-exclude-search / data-exclude-hash : Umami ne garde que le chemin de la page, jamais ce qui suit « ? » ou « # »
# (aucune donnée personnelle ne doit pouvoir partir chez Umami par l'adresse).
UMAMI = ('<script defer src="https://cloud.umami.is/script.js" '
         'data-website-id="3a65151e-e16f-4216-9893-0920f0434be8" data-domains="profenatalia.fr" '
         'data-exclude-search="true" data-exclude-hash="true"></script>')
# Adresse de la page d'origine envoyée aux autres sites : seulement le domaine (c'est aussi le choix par défaut
# des navigateurs, l'écrire le garantit).
REFERRER = '<meta name="referrer" content="strict-origin-when-cross-origin">'


def langue(chemin):
    return 'es' if chemin.startswith('es/') else 'fr'


def pied(lang):
    legal, cookies = TEXTES[lang]['pied']
    return f'''<footer>
<div class="wrap">
<span>© Profe Natalia · profenatalia.fr</span>
<a href="mentions-legales.html">{legal}</a>
<span>{cookies}</span>
</div>
</footer>'''


def traduction(chemin, lang):
    """La même page dans l'autre langue (son chemin depuis la racine), ou son accueil si elle n'existe pas."""
    page = os.path.basename(chemin)
    autre = DOSSIER[lang] + page
    return autre if os.path.exists(autre) else DOSSIER[lang] + 'index.html'


def relatif(depuis, cible):
    """Lien de la page « depuis » vers le fichier « cible » (chemins depuis la racine)."""
    return os.path.relpath(cible, os.path.dirname(depuis) or '.').replace(os.sep, '/')


def rubrique(page):
    """Le lien du menu à marquer comme actif pour cette page."""
    if page in SANS_RUBRIQUE:
        return None
    if page in dict(MENU['fr']):
        return page
    return 'espace.html'  # pages d'exercices et administration : rubrique de l'espace élève


def ligne_espace(page):
    """La ligne du sous-menu de l'espace à marquer comme active pour cette page."""
    if page in ('espace.html', 'mes-resultats.html', 'admin.html', 'bibliotheque.html', 'mes-cours.html', 'tableau-de-bord.html'):
        return page
    if page == 'gestion-exercices.html':
        return 'admin.html'  # sans ligne à elle dans le menu : on y arrive depuis le tableau des élèves de l'Administration
    if page in SANS_RUBRIQUE or page in dict(MENU['fr']):
        return None
    return 'exercices.html'  # exercices.html et toutes les pages d'exercices


def entete(chemin, espace=False):
    """L'en-tête de la page. espace : page de l'espace élève (voir page_espace), qui a en plus l'en-tête de l'espace."""
    lang, page = langue(chemin), os.path.basename(chemin)
    t = TEXTES[lang]
    pre = relatif(chemin, '.') + '/' if '/' in chemin else ''  # « ../ » pour les pages de es/
    actif = rubrique(page)
    # Rubrique active : « page » si c'est la page elle-même ; « true » si la page est une ligne du sous-menu
    # (exercices, administration), pour qu'une seule ligne soit annoncée comme la page en cours.
    cur = lambda href: (f' aria-current="{"page" if href == page else "true"}"' if href == actif else '')
    # Sous-menu de l'espace : Administration, Mes cours et agenda, Bibliothèque et Tableau de bord (administratrices seulement, classe si-admin), accueil de l'élève (si-eleve), exercices,
    # résultats, Mes cours et agenda et Bibliothèque pour les élèves (même page, autre description, classe si-eleve), déconnexion. Le lien espace.html?sortir déconnecte (espace.js), depuis n'importe quelle page.
    ligne = ligne_espace(page)
    def entree(href, texte, classe=''):
        nom, detail = texte
        c = f' class="{classe}"' if classe else ''
        ac = ' aria-current="page"' if href == ligne else ''
        return f'<a{c} href="{href}"{ac}>{nom}<small>{detail}</small></a>'
    sous = (entree('admin.html', t['espace_admin'], 'si-admin')
            + entree('mes-cours.html', t['espace_agenda'], 'si-admin')
            + entree('bibliotheque.html', t['espace_biblio'], 'si-admin')
            + entree('tableau-de-bord.html', t['espace_tdb'], 'si-admin')
            + entree('espace.html', t['espace_accueil'], 'si-eleve')
            + entree('exercices.html', t['espace_ex'])
            + entree('mes-resultats.html', t['espace_res'])
            + entree('mes-cours.html', t['espace_cours'], 'si-eleve')
            + entree('bibliotheque.html', t['espace_livres'], 'si-eleve')
            + '<a class="sortir" href="espace.html?sortir"><svg viewBox="0 0 24 24" aria-hidden="true">'
              '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/></svg>'
              f'{t["sortir"]}</a>')
    liens = []
    for href, label in MENU[lang]:
        if href == 'espace.html':
            # Libellé « Espace élève », ou « Espace prof » pour une administratrice (classe admin, voir plus bas).
            # Non connecté (et sans JavaScript) : le lien .esp-lien vers la page de connexion, sans flèche ni sous-menu.
            # Connecté : le bouton .esp-btn à sa place, qui ouvre le sous-menu (style.css, nav.js).
            noms = f'<span class="lib-eleve">{label}</span><span class="lib-prof">{t["prof"]}</span>'
            liens.append(
                f'<div class="has-sub vitrine"><a class="esp-lien" href="{href}"{cur(href)}>{noms}</a>'
                f'<button class="esp-btn" type="button" aria-expanded="false" aria-controls="sub-espace"{cur(href)}>'
                f'{noms}<span class="fleche" aria-hidden="true">▾</span></button>'
                f'<div class="submenu" id="sub-espace">{sous}</div></div>')
        else:
            liens.append(f'<a class="vitrine" href="{href}"{cur(href)}>{label}</a>' if espace else f'<a href="{href}"{cur(href)}>{label}</a>')
    # Bouton de langue, en haut à droite : la langue en cours, et un lien vers la même page dans l'autre langue.
    choix = []
    for l in LANGUES:
        nom = TEXTES[l]['nom']
        if l == lang:
            choix.append(f'<span aria-current="true" title="{nom}" lang="{l}">{l.upper()}</span>')
        else:
            choix.append(f'<a href="{relatif(chemin, traduction(chemin, l))}" hreflang="{l}" lang="{l}" title="{nom}" '
                         f'aria-label="{nom}">{l.upper()}</a>')
    langues = f'<div class="langs" role="group" aria-label="{t["langues"]}">' + ''.join(choix) + '</div>'
    # La classe js (posée tout de suite) permet de replier le menu sur téléphone ;
    # sans JavaScript, le menu reste affiché en entier.
    # La classe connecte (même script) affiche le sous-menu de l'espace élève : espace.js note dans le
    # navigateur (localStorage « pn-connecte ») qu'une élève est connectée, et l'efface à la déconnexion.
    # De même, « pn-admin » (classe admin) affiche « Espace prof » et la ligne Administration.
    logo = f'<a class="logo{" vitrine" if espace else ""}" href="index.html"><img src="{pre}assets/logo.svg" width="40" height="40" alt="">Profe Natalia</a>\n'
    outils, classe = '', ''
    if espace:
        # En-tête de l'espace (choix du 2026-12-18, maquette _prive/maquettes/en-tete-espace.html) : une fois connecté
        # (classe connecte), les rubriques de la vitrine (classe vitrine) laissent la place aux pages de l'espace (classe
        # esp-seul), à plat ; à droite, le bouton au prénom (« Mon compte » si on ne le connaît pas) ouvre « Accueil du site »
        # et « Se déconnecter ». Sur téléphone, ces deux liens sont en bas du menu (menu-site). Non connecté (ou sans
        # JavaScript) : l'en-tête habituel. Le prénom vient du navigateur (localStorage « pn-prenom », noté par espace.js).
        classe = ' class="esp"'
        icone = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>'
        maison = icone('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>')
        porte = icone('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>')
        for c, href, lib in (('si-eleve', 'espace.html', MENU[lang][-1][1]), ('si-admin', 'admin.html', t['prof'])):
            logo += (f'<a class="logo esp-seul {c}" href="{href}"><img src="{pre}assets/logo.svg" width="40" height="40" alt="">'
                     f'<span class="nom">Profe Natalia<span class="etiq-espace">{lib}</span></span></a>\n')
        ici = ligne_espace(page)
        for href, court, long, c in t['barre']:
            ac = ' aria-current="page"' if href == ici else ''
            classes = ' '.join(filter(None, ('esp-seul lien-esp', c)))
            liens.append(f'<a class="{classes}" href="{href}"{ac}><span class="court">{court}</span>'
                         f'<span class="long">{long}</span></a>')
        accueil, detail = t['accueil']
        liens.append(f'<a class="esp-seul menu-site" href="index.html">{maison}{accueil}</a>')
        liens.append(f'<a class="esp-seul menu-site" href="espace.html?sortir">{porte}{t["sortir"]}</a>')
        outils = (f'<div class="has-sub compte esp-seul"><button class="esp-btn" type="button" aria-expanded="false" aria-controls="sub-compte">'
                  f'<span class="prenom">{t["compte"]}</span><span class="fleche" aria-hidden="true">▾</span></button>'
                  '<script>try{(function(b,p){if(p)b.firstChild.textContent=p})(document.currentScript.previousElementSibling,localStorage.getItem(\'pn-prenom\'))}catch(e){}</script>'
                  f'<div class="submenu" id="sub-compte"><a class="site" href="index.html">{maison}<span>{accueil}<small>{detail}</small></span></a>'
                  f'<a class="sortir" href="espace.html?sortir">{porte}{t["sortir"]}</a></div></div>')
    bouton = (f'<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-principal" aria-label="{t["menu"]}">'
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bars" d="M4 7h16M4 12h16M4 17h16"/><path class="x" d="M6 6l12 12M18 6L6 18"/></svg></button>')
    return (f'<header{classe}>\n<script>document.documentElement.classList.add(\'js\');'
            'try{if(localStorage.getItem(\'pn-connecte\'))document.documentElement.classList.add(\'connecte\');'
            'if(localStorage.getItem(\'pn-admin\'))document.documentElement.classList.add(\'admin\')}catch(e){}</script>\n'
            f'<a class="skip" href="#contenu">{t["skip"]}</a>\n<div class="top">\n'
            + logo + bouton + f'\n<nav id="menu-principal" aria-label="{t["nav"]}">\n' + '\n'.join(liens) + '\n</nav>\n'
            + '<div class="outils">' + outils + langues + '</div>\n</div>\n</header>')


def adresse(chemin):
    return BASE + (chemin[:-len('index.html')] if chemin.endswith('index.html') else chemin)


def page_espace(chemin, h):
    """Page de l'espace élève, qui prend l'en-tête de l'espace une fois connecté : les pages réservées (non_indexee)
    et exercices.html."""
    return non_indexee(chemin, h) or os.path.basename(chemin) == 'exercices.html'


def non_indexee(chemin, h):
    """Page à garder hors de Google : listée dans NON_INDEXEES, ou réservée aux élèves (elle charge espace.js)."""
    return os.path.basename(chemin) in NON_INDEXEES or re.search(r'src="(?:\.\./)?espace\.js', h) is not None


def partage(chemin, h):
    lang = langue(chemin)
    t = TEXTES[lang]
    pre = relatif(chemin, '.') + '/' if '/' in chemin else ''
    titre = html.unescape(re.search(r'<title>(.*?)</title>', h)[1])
    desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)">', h)[1])
    url = adresse(chemin)
    q = lambda s: html.escape(s, quote=True)
    # Versions dans les deux langues, pour que Google montre la bonne à chacun.
    page = os.path.basename(chemin)
    alternates = ''.join(f'<link rel="alternate" hreflang="{l}" href="{adresse(DOSSIER[l] + page)}">\n'
                         for l in LANGUES if os.path.exists(DOSSIER[l] + page))
    if alternates.count('hreflang') > 1:
        alternates += f'<link rel="alternate" hreflang="x-default" href="{adresse(page)}">\n'
    else:
        alternates = ''
    autres = ''.join(f'<meta property="og:locale:alternate" content="{TEXTES[l]["locale"]}">\n'
                     for l in LANGUES if l != lang and alternates)
    robots = NOINDEX + '\n' if non_indexee(chemin, h) else ''
    return f'''<!-- partage -->
{robots}{REFERRER}
<link rel="canonical" href="{url}">
{alternates}<meta property="og:type" content="website">
<meta property="og:site_name" content="Profe Natalia">
<meta property="og:locale" content="{t['locale']}">
{autres}<meta property="og:title" content="{q(titre)}">
<meta property="og:description" content="{q(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/apercu.jpg?v={version('assets/apercu.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{q(t['image'])}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{pre}assets/icone-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="{pre}assets/icone-180.png">
<link rel="preload" href="{pre}assets/polices/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{pre}assets/polices/nunito-sans.woff2" as="font" type="font/woff2" crossorigin>
{UMAMI}
<!-- /partage -->'''


# Mode vérification (--verifier) : rien n'est écrit, les fichiers qui auraient changé sont listés.
VERIFIER = '--verifier' in sys.argv[1:]
A_JOUR = []  # fichiers pas à jour (mode vérification)


def ecrit(chemin, texte):
    if VERIFIER:
        A_JOUR.append(chemin)
    else:
        with open(chemin, 'w', encoding='utf-8') as f:
            f.write(texte)


def version(fichier, cache={}):
    """Empreinte courte du contenu : elle change seulement si le fichier change."""
    if fichier not in cache:
        with open(os.path.join(RACINE, fichier), 'rb') as f:
            cache[fichier] = hashlib.sha1(f.read()).hexdigest()[:8]
    return cache[fichier]


def versions_modules():
    """Les modules JavaScript (espace.js, admin.js…) s'importent entre eux (from './firebase.js', ou import('./firebase.js')) :
    on met aussi un numéro de version sur ces imports. On recommence tant que quelque chose change,
    car le numéro d'un module dépend de ceux qu'il importe."""
    modifies = set()
    for _ in range(5):
        change = False
        for js in sorted(glob.glob('*.js')):
            avant = open(js, encoding='utf-8').read()
            def avec_version(m):
                return f"{m[1]}./{m[2]}?v={hashlib.sha1(open(m[2], 'rb').read()).hexdigest()[:8]}{m[3]}"
            apres = re.sub(r"(from '|import\(')\./([\w-]+\.js)(?:\?v=\w+)?(')", avec_version, avant)
            if apres != avant:
                ecrit(js, apres)
                modifies.add(js)
                change = True
        if not change or VERIFIER:
            return sorted(modifies)
    sys.exit('versions des modules : les imports tournent en rond.')


# --- Catalogue des exercices (catalogue-exercices.js) ---
# Un exercice = un bloc .exblock d'une page d'exercices (clé « page:ancre », presente:tener), ou toute la page quand elle
# n'a qu'un exercice sans bloc (clé « page », numeros). La prof ouvre les exercices un par un à chaque élève
# (gestion-exercices.html) : la fiche de l'élève garde les clés ouvertes, et les règles Firestore ne laissent lire
# que le contenu de celles-là (collection exercices, même clé).
CATALOGUE = 'catalogue-exercices.js'
NIVEAU = r'\b([ABC][12](?:–[ABC][12])?)\b'


def texte_seul(fragment):
    """Le texte d'un morceau de HTML, sans balises, espaces regroupées."""
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', fragment)).split())


def niveau_bas(niveau):
    """« A1–A2 » → « A1 » : le niveau à partir duquel l'exercice s'ouvre avec « Ouvrir tout un niveau »."""
    return niveau.split('–')[0]


def cartes_exercices(lang):
    """Les catégories et les cartes de exercices.html dans une langue : [(id, titre, [(href, titre, info, niveau)])]."""
    h = contenu_principal(open(DOSSIER[lang] + 'exercices.html', encoding='utf-8').read())
    groupes = []
    for m in re.finditer(r'<section class="[^"]*" id="(\w+)">(.*?)</section>', h, re.S):
        cartes = []
        for c in re.finditer(r'<a class="card" href="([^"]+)"><h3>(.*?)</h3><span class="muted">(.*?)</span>', m[2]):
            muet = texte_seul(c[3])
            info, _, niveau = muet.rpartition(' · ')
            cartes.append((c[1], texte_seul(c[2]), info, niveau))
        if cartes:
            groupes.append((m[1], texte_seul(re.search(r'<h2>(.*?)</h2>', m[2])[1]), cartes))
    return groupes


# Clé de chaque bloc dans les résultats des élèves (« presente:tener » → « pres_tener »), remplie par exercices_page()
CLES_RESULTAT = {}


def cle_resultat(corps):
    """La clé que le moteur donne à suivi.fin pour cet exercice : data-cle de la carte (situations), data-exo,
    ou « images » pour un plateau de vocabulaire (match.js)."""
    m = re.search(r'data-cle="(\w+)"', corps) or re.search(r'data-exo="(\w+)"', corps)
    return m[1] if m else 'images' if 'id="board"' in corps else ''


def exercices_page(chemin):
    """Les exercices d'une page : [(ancre, titre h2, niveau de la pastille ou '')], et les étapes de son sommaire :
    [(titre, [(ancre, nom, sous-titre)])]. Sommaire sans étapes (situations) : une seule étape, de titre vide."""
    h = contenu_principal(open(chemin, encoding='utf-8').read())
    blocs = []
    parts = re.split(r'<div class="exblock[^"]*" id="([^"]+)">', h)
    for ancre, corps in zip(parts[1::2], parts[2::2]):
        titre = re.search(r'<h2[^>]*>(.*?)</h2>', corps, re.S)
        pill = re.search(r'<span class="pill[^"]*">([^<]*)</span>', corps)
        niveau = re.search(NIVEAU, pill[1]) if pill else None
        blocs.append((ancre, texte_seul(titre[1]) if titre else ancre, niveau[1] if niveau else ''))
        CLES_RESULTAT[os.path.basename(chemin)[:-5] + ':' + ancre] = cle_resultat(corps)
    def puces(zone):
        ps = []
        for a in re.finditer(r'<a class="puce-exo[^"]*" href="#([^"]+)">(.*?)</a>', zone, re.S):
            nom, _, sous = a[2].partition('<small')
            ps.append((a[1], texte_seul(nom), texte_seul('<small' + sous) if sous else ''))
        return ps
    etapes = []
    for e in re.finditer(r'<li class="etape">(.*?)</li>', h, re.S):
        # Titre de l'étape, sans sa pastille de niveau (« Les bases A1–A2 »)
        titre = re.sub(r'<span class="pill[^"]*">.*?</span>', '', re.search(r'<h3>(.*?)<span class="etape-compte">', e[1], re.S)[1])
        etapes.append((texte_seul(titre), puces(e[1])))
    nav = re.search(r'<nav class="sommaire-conj".*?</nav>', h, re.S)
    if nav and not etapes:
        etapes.append(('', puces(nav[0])))
    return blocs, etapes


def catalogue(signale):
    """Écrit catalogue-exercices.js à partir des cartes de exercices.html et des pages d'exercices, FR et ES."""
    fr, es = cartes_exercices('fr'), cartes_exercices('es')
    if [(g[0], [c[0] for c in g[2]]) for g in fr] != [(g[0], [c[0] for c in g[2]]) for g in es]:
        signale('exercices.html', 'cartes différentes entre exercices.html et es/exercices.html : catalogue non mis à jour')
        return
    groupes, vues = [], set()
    for (gid, gfr, cfr), (_, ges, ces) in zip(fr, es):
        cartes = []
        for (href, tfr, ifr, niv), (_, tes, ies, _) in zip(cfr, ces):
            fichier, _, ancre = href.partition('#')
            page = fichier[:-len('.html')]
            blocs_fr, etapes_fr = exercices_page(fichier)
            blocs_es, etapes_es = exercices_page('es/' + fichier)
            noms_es = dict((a, t) for a, t, _ in blocs_es)
            # Les exercices de la carte : un seul bloc (lien avec ancre), tous ceux de la page, ou la page entière.
            blocs = [b for b in blocs_fr if b[0] == ancre] if ancre else blocs_fr
            def exo(a, nom, sous, n):
                cle = page + ':' + a if a else page
                vues.add(cle)
                # Page d'un seul exercice sans bloc : un plateau (images), ou un moteur qui porte le nom de la page (numeros, saludos)
                res = CLES_RESULTAT.get(cle) if a else cle_resultat(contenu_principal(open(fichier, encoding='utf-8').read())) or page
                if not res:
                    signale(fichier, f'exercice {cle} : clé des résultats introuvable (data-exo ou data-cle)')
                return {'cle': cle, 'res': res, 'nom': nom, 'sous': sous, 'niveau': n or niv}
            if not blocs:
                etapes = [{'titre': ['', ''], 'ex': [exo('', [tfr, tes], ['', ''], niv)]}]
            elif etapes_fr and not ancre and all(t for t, _ in etapes_fr) and any(len(ps) > 1 for _, ps in etapes_fr):
                # Étapes reprises dans le catalogue pour les pages de conjugaison seulement : les situations n'ont pas
                # d'étapes (titre vide), et les autres pages ont une carte par exercice ; la liste simple suffit à la page de gestion.
                puces_es = {a: (n, s) for _, ps in etapes_es for a, n, s in ps}
                niveaux = {a: n for a, _, n in blocs_fr}
                etapes = [{'titre': [t, te], 'ex': [exo(a, [n, puces_es.get(a, (n, ''))[0]], [s, puces_es.get(a, ('', s))[1]], niveaux.get(a, ''))
                                                      for a, n, s in ps]}
                          for (t, ps), (te, _) in zip(etapes_fr, etapes_es)]
            else:
                etapes = [{'titre': ['', ''], 'ex': [exo(a, [t, noms_es.get(a, t)], ['', ''], n) for a, t, n in blocs]}]
            if ancre and not blocs:
                signale('exercices.html', f'carte {href} : bloc #{ancre} introuvable dans {fichier}')
            cartes.append({'page': page, 'ancre': ancre, 'titre': [tfr, tes], 'info': [ifr, ies], 'niveau': niv, 'etapes': etapes})
        groupes.append({'id': gid, 'titre': [gfr, ges], 'cartes': cartes})
    # Un bloc d'exercice qu'aucune carte ne montre ne pourrait jamais être ouvert.
    # Sur une page à sommaire « Votre parcours », chaque bloc a sa pastille, dans les deux langues.
    for _, _, cartes in fr:
        for fichier in {c[0].partition('#')[0] for c in cartes}:
            for f in (fichier, 'es/' + fichier):
                blocs, etapes = exercices_page(f)
                for a, _, _ in blocs:
                    if f == fichier and fichier[:-5] + ':' + a not in vues:
                        signale(fichier, f'exercice #{a} sans carte dans exercices.html : il ne pourra pas être ouvert aux élèves')
                    if etapes and a not in {x for _, ps in etapes for x, _, _ in ps}:
                        signale(f, f'exercice #{a} sans pastille dans le sommaire « Votre parcours »')
    for g in groupes:
        for c in g['cartes']:
            for e in c['etapes']:
                for x in e['ex']:
                    if not re.fullmatch(NIVEAU, x['niveau']):
                        signale(c['page'] + '.html', f'niveau introuvable pour l\'exercice {x["cle"]}')
                    x['niv'] = niveau_bas(x['niveau'])
    lignes = ',\n'.join('  ' + json.dumps(g, ensure_ascii=False, separators=(',', ':')) for g in groupes)
    texte = ('// Fichier généré par _outils/maj_site.py à partir de exercices.html et des pages d\'exercices (FR et ES) :\n'
             '// ne pas le modifier à la main. Chaque catégorie de exercices.html, ses cartes, leurs étapes et leurs exercices.\n'
             '// Exercice : cle (« page:ancre », ou « page » pour une page d\'un seul exercice sans bloc), res (clé de ses\n'
             '// résultats, avec la page), nom et sous-titre [français, espagnol], niveau (« A1–A2 ») et niv (le plus bas : « A1 »). Lu par gestion-exercices.js, admin.js,\n'
             '// cartes-exercices.js et accueil-espace.js.\n'
             'export const CATALOGUE = [\n' + lignes + '\n];\n')
    if not os.path.exists(CATALOGUE) or open(CATALOGUE, encoding='utf-8').read() != texte:
        ecrit(CATALOGUE, texte)
        return [CATALOGUE]
    return []


def remplace_un(motif, nouveau, texte, page, quoi):
    resultat, n = re.subn(motif, lambda _: nouveau, texte, count=1, flags=re.S)
    if n != 1:
        sys.exit(f'{page} : {quoi} introuvable, page non modifiée.')
    return resultat


def contenu_principal(h):
    """Le <main> de la page, sans ses scripts ni ses styles."""
    m = re.search(r'<main\b.*?</main>', h, re.S)
    return re.sub(r'<(script|style)\b.*?</\1>', '', m[0] if m else '', flags=re.S)


def structure(page, h):
    """Ce qui doit être identique entre une page et sa traduction. Les images propres
    à une langue (capture-fr.webp / capture-es.webp) comptent comme la même image."""
    m = contenu_principal(h)
    # Liens internes, ramenés à la racine du site (« ../assets/x.pdf » depuis es/ = « assets/x.pdf »),
    # et les pages vers leur nom seul (cours.html depuis es/ désigne es/cours.html).
    dossier = os.path.dirname(page)
    internes = [os.path.relpath(os.path.normpath(os.path.join(dossier, l)), dossier) if l.endswith('.html') or '.html#' in l
                else os.path.normpath(os.path.join(dossier, l)) if not l.startswith('#') else l
                for l in re.findall(r'href="([^"]+)"', m) if not re.match(r'(https?:|mailto:|tel:)', l)]
    return {
        'exercices (data-exo)': re.findall(r'data-exo="(\w+)"', m),
        'jeux (data-set)': re.findall(r'data-set="(\w+)"', m),
        'ancres (id)': re.findall(r'\bid="([^"]+)"', m),
        'images': [re.sub(r'-(fr|es)(\.\w+)$', r'\2', os.path.basename(s))
                   for s in re.findall(r'<img\b[^>]*\bsrc="([^"?]+)', m)],
        'liens internes': internes,
        'sections': [m.count('<section')],
        'titres h2': [m.count('<h2')],
        'titres h3': [m.count('<h3')],
    }


def typographie(page, h, signale):
    """Français : guillemets « » plutôt que droits, espace avant : ; ? !
    Les morceaux d'espagnol (¿…? ¡…!) et les éléments lang="es" sont épargnés."""
    m = re.sub(r'<(\w+)\b[^>]*\blang="es"[^>]*>.*?</\1>', '', contenu_principal(h), flags=re.S)
    for texte in re.findall(r'>([^<]+)<', m):
        texte = html.unescape(texte)
        extrait = ' '.join(texte.split())[:60]
        if '"' in texte:
            signale(page, f'guillemets droits " " au lieu de « » : « {extrait} »')
        for p in re.finditer(r'([^\s¿¡(])([:;?!])(?=\s|$|[»)])', texte):
            if p[2] in '?!' and re.search(r'[¿¡]', texte[:p.start()]):
                continue
            signale(page, f'espace manquante avant « {p[2]} » : « {extrait} »')
            break


def coherence(pages, signale, surveille):
    lus = {p: open(p, encoding='utf-8').read() for p in pages}

    # Même structure en français et en espagnol.
    for page in pages:
        if langue(page) != 'fr' or not os.path.exists(DOSSIER['es'] + page):
            continue
        fr, es = structure(page, lus[page]), structure(DOSSIER['es'] + page, lus[DOSSIER['es'] + page])
        for quoi in fr:
            if fr[quoi] != es[quoi]:
                if fr[quoi] and isinstance(fr[quoi][0], int):
                    detail = f'{fr[quoi][0]} en français, {es[quoi][0]} en espagnol'
                else:
                    seul_fr = [x for x in fr[quoi] if x not in es[quoi]]
                    seul_es = [x for x in es[quoi] if x not in fr[quoi]]
                    detail = '; '.join(filter(None, [
                        seul_fr and 'seulement en français : ' + ', '.join(seul_fr),
                        seul_es and 'seulement en espagnol : ' + ', '.join(seul_es)])) or 'ordre différent'
                signale(page, f'{quoi} différents entre {page} et es/{page} ({detail})')

    # Typographie française.
    for page in pages:
        if langue(page) == 'fr':
            typographie(page, lus[page], signale)

    # Aide-mémoire sous chaque exercice (voir SANS_AIDE_MEMOIRE).
    for page in pages:
        if os.path.basename(page) in SANS_AIDE_MEMOIRE:
            continue
        for bloc in re.split(r'(?=<div class="exblock")', lus[page])[1:]:
            ancre = re.search(r'\bid="([^"]+)"', bloc)[1]
            if 'data-exo=' in bloc and 'class="aide-conj"' not in bloc and ancre not in BLOCS_SANS_AIDE:
                signale(page, f'exercice #{ancre} sans aide-mémoire (details.aide-conj entre .ex-side et la carte)')
            if re.search(r'</details>\s*</div>\s*<div class="card ex', bloc):
                signale(page, f'exercice #{ancre} : aide-mémoire dans .ex-side, à mettre juste après (sinon il reste étroit sur grand écran)')
            for t in re.findall(r'<table.*?</table>', bloc, re.S):
                if 'aide-conj' in bloc and '<caption' not in t and '<th' not in t:
                    signale(page, f'exercice #{ancre} : tableau de l\'aide-mémoire sans ligne de titre (caption)')
            if re.search(r'<details class="aide-conj">(?:(?!</details>).)*</table>\s*<p\b', bloc, re.S):
                signale(page, f'exercice #{ancre} : remarques de l\'aide-mémoire sans titre (div.a-savoir, « À savoir » / « Ten en cuenta »)')

    # Titres et descriptions : présents, et uniques dans chaque langue.
    for l in LANGUES:
        vus = {}
        for page in pages:
            if langue(page) != l or os.path.basename(page) in HORS_SITEMAP:
                continue
            for quoi, motif in (('<title>', r'<title>([^<]*)</title>'),
                                ('<meta name="description">', r'<meta name="description" content="([^"]*)">')):
                t = re.search(motif, lus[page])
                if not t or not t[1].strip():
                    signale(page, f'{quoi} absent ou vide')
                elif (quoi, t[1]) in vus:
                    signale(page, f'{quoi} identique à celui de {vus[quoi, t[1]]}')
                else:
                    vus[quoi, t[1]] = page

    # Classes CSS : utilisées sans être définies, ou définies sans être utilisées.
    css = re.sub(r'/\*.*?\*/|url\([^)]*\)', '', open('style.css', encoding='utf-8').read(), flags=re.S)
    definies = set(re.findall(r'\.(-?[a-zA-Z_][\w-]*)', css))
    utilisees = {}
    for page, h in lus.items():
        for classes in re.findall(r'\bclass="([^"]+)"', h):
            for c in classes.split():
                utilisees.setdefault(c, page)
    scripts = ''.join(open(f, encoding='utf-8').read() for f in glob.glob('*.js') + glob.glob(CONTENU + '/*.js'))
    for c in sorted(set(utilisees) - definies):
        if not re.search(rf'[\'"\s.]{re.escape(c)}\b', scripts):
            surveille(f'classe « {c} » sans style dans style.css ({utilisees[c]})')
    mortes = sorted(c for c in definies - set(utilisees) if not re.search(rf'\b{re.escape(c)}\b', scripts))
    if mortes:
        surveille('règles de style.css que plus rien n\'utilise : ' + ', '.join(mortes))


def main():
    os.chdir(RACINE)
    pages = sorted(glob.glob('*.html')) + sorted(glob.glob('es/*.html'))
    problemes = {}  # message -> pages concernées
    signale = lambda page, msg: problemes.setdefault(msg, []).append(page)
    # Le catalogue d'abord : les modules qui l'importent prennent ensuite son numéro de version.
    modifiees = catalogue(signale) or []
    modifiees += versions_modules()
    ids = {}
    hors_sitemap = set()

    for page in pages:
        nom = os.path.basename(page)
        dossier = os.path.dirname(page)
        avant = open(page, encoding='utf-8').read()
        attendu = langue(page)
        if not re.search(rf'<html lang="{attendu}">', avant):
            signale(page, f'la balise <html> doit porter lang="{attendu}"')
        h = remplace_un(r'<header(?: class="esp")?>.*?</header>', entete(page, page_espace(page, avant)), avant, page, 'en-tête')
        h = remplace_un(r'<footer>.*?</footer>', pied(attendu), h, page, 'pied de page')
        h = remplace_un(r'<main(?: id="contenu")?>', '<main id="contenu">', h, page, 'balise <main>')
        if nom not in HORS_SITEMAP:
            h = re.sub(r'\n<!-- partage -->.*?<!-- /partage -->', '', h, flags=re.S)
            h = h.replace('\n' + NOINDEX, '')  # désormais posé dans le bloc partage
            if '<meta name="description"' not in h:
                sys.exit(f'{page} : description introuvable, page non modifiée.')
            h = re.sub(r'(<meta name="description" content="[^"]*">)',
                       lambda m: m[1] + '\n' + partage(page, h), h, count=1)

        def avec_version(m):
            fichier = os.path.normpath(os.path.join(dossier, m[2]))
            if not os.path.exists(fichier):
                signale(page, f'fichier {m[2]} introuvable')
                return m[0]
            return f'{m[1]}{m[2]}?v={version(fichier)}"'
        h = re.sub(r'((?:src|href)=")([\w./-]+\.(?:js|css))(?:\?v=\w+)?"', avec_version, h)

        if h != avant:
            ecrit(page, h)
            modifiees.append(page)
        ids[page] = set(re.findall(r'\bid="([^"]+)"', h))
        if nom in HORS_SITEMAP or non_indexee(page, h):
            hors_sitemap.add(page)

    # Pages présentes dans une seule langue.
    for page in pages:
        nom = os.path.basename(page)
        if nom in HORS_SITEMAP:
            continue
        for l in LANGUES:
            if not os.path.exists(DOSSIER[l] + nom):
                signale(page, f'pas de version {TEXTES[l]["nom"].lower()} ({DOSSIER[l]}{nom})')

    # Vérifications : liens internes, ancres, exercices appelés.
    prive = os.path.isdir(CONTENU)
    exos = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(CONTENU + '/*.js')) if prive else ''
    # La page de démo (demo.html) porte son propre contenu, public : demo.js.
    if os.path.exists('demo.js'):
        exos += open('demo.js', encoding='utf-8').read()
    for page in pages:
        h = open(page, encoding='utf-8').read()
        if os.path.basename(page) == '404.html':
            continue  # ses liens passent par <base>
        dossier = os.path.dirname(page)
        for lien in re.findall(r'(?:href|data-suite|data-fin)="([^"]+)"', h):
            if re.match(r'(https?:|mailto:|tel:)', lien):
                continue
            cible, _, ancre = lien.partition('#')
            cible = os.path.normpath(os.path.join(dossier, cible)) if cible else page
            if not cible.endswith('.html'):
                if not os.path.exists(cible.split('?')[0]):
                    signale(page, f'lien vers {lien} : fichier introuvable')
            elif cible not in ids:
                signale(page, f'lien vers {lien} : page introuvable')
            elif ancre and ancre not in ids[cible]:
                signale(page, f'lien vers {lien} : ancre introuvable')
        if not prive:
            continue
        for cle in re.findall(r'data-exo="(\w+)"', h):
            if not re.search(rf'\b{cle}: \[', exos):
                signale(page, f'exercice « {cle} » absent de {CONTENU}/exos.js')
        for cle in re.findall(r'data-set="(\w+)"', h):
            if f'SETS.{cle} =' not in exos:
                signale(page, f'jeu d\'images « {cle} » absent de {CONTENU}/images.js')
            if 'id="quien"' in h and f'situaciones.{cle} =' not in exos:
                signale(page, f'situation « {cle} » absente de {CONTENU}/situacion-{cle}.js')

    # Sitemap.
    jour = datetime.date.today().isoformat()
    urls = [adresse(p) for p in pages if p not in hors_sitemap]
    sitemap = ('<?xml version="1.0" encoding="UTF-8"?>\n'
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
               + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
    if not os.path.exists('sitemap.xml') or open('sitemap.xml', encoding='utf-8').read() != sitemap:
        ecrit('sitemap.xml', sitemap)
        modifiees.append('sitemap.xml')

    surveiller = []
    coherence(pages, signale, surveiller.append)

    if VERIFIER:
        if A_JOUR:
            signale('python3 _outils/maj_site.py', 'pages pas à jour : ' + ', '.join(A_JOUR) + ' (lancer le script)')
        print(f'{len(pages)} pages vérifiées.')
    else:
        print(f'{len(pages)} pages vues, {len(modifiees)} fichiers modifiés' + (' : ' + ', '.join(modifiees) if modifiees else '.'))
    if surveiller:
        print('\nÀ surveiller (ne bloque pas) :')
        for msg in surveiller:
            print(f'  - {msg}')
    if not prive:
        print(f'(dossier {CONTENU} absent : contenu des exercices non vérifié)')
    if problemes:
        print('\nÀ corriger :')
        for msg, ou in problemes.items():
            ou = sorted(set(ou))
            print(f'  - {msg} ({ou[0]})' if len(ou) == 1 else f'  - {msg} ({len(ou)} pages)')
        sys.exit(1)
    print('Aucun lien cassé.')


if __name__ == '__main__':
    main()
