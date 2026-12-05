#!/usr/bin/env python3
"""Met à jour les parties communes du site, à lancer avant chaque publication :

    python3 _outils/maj_site.py

Ce que fait le script, sur toutes les pages .html de la racine :
  1. réécrit l'en-tête (menu) et le pied de page à partir des modèles ci-dessous,
     en marquant le lien de la rubrique en cours (aria-current) ;
  2. réécrit le bloc « partage » (aperçu WhatsApp / Facebook, adresse canonique,
     icônes PNG) à partir du <title> et de la description de chaque page,
     et ajoute l'ancre #contenu sur <main> pour le lien « Aller au contenu » ;
  3. met sur chaque CSS et JS local un numéro de version tiré de son contenu
     (?v=...), pour que les navigateurs rechargent un fichier dès qu'il change ;
  4. régénère sitemap.xml ;
  5. vérifie les liens internes (page ou ancre introuvable) et les exercices
     appelés par data-exo / data-set.

Pour ajouter une page ou une catégorie d'exercices au menu : modifier MENU ou
EXERCICES ci-dessous, puis relancer le script. Le dossier _outils n'est pas
publié par GitHub Pages (les dossiers qui commencent par _ sont ignorés).
"""
import datetime
import glob
import hashlib
import html
import os
import re
import sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://thermosfroid.github.io/profe-natalia-static/'

# Menu principal : (page, libellé). « Exercices » porte le sous-menu.
MENU = [
    ('index.html', 'Accueil'),
    ('a-propos.html', 'À propos'),
    ('cours.html', 'Cours'),
    ('exercices.html', 'Exercices'),
    ('contact.html', 'Contact'),
]

# Sous-menu « Exercices » : une entrée par catégorie (ancre de exercices.html).
EXERCICES = [
    ('conjugaison', 'Conjugaison', 'Temps du passé, subjonctif, conditionnel'),
    ('grammaire', 'Grammaire', 'Ser ou estar, por ou para, phrases avec si'),
    ('prononciation', 'Prononciation', 'Syllabes, accent tonique, r et rr'),
    ('vocabulaire', 'Vocabulaire', 'Mots du quotidien, expressions colombiennes'),
    ('situations', 'Situations', 'Restaurant, hôtel, médecin, entretien…'),
]

# Pages sans rubrique active dans le menu, et pages hors du sitemap.
SANS_RUBRIQUE = {'mentions-legales.html', '404.html'}
HORS_SITEMAP = {'404.html'}

PIED = '''<footer>
<div class="wrap">
<span>© Profe Natalia · profenatalia.fr</span>
<a href="mentions-legales.html">Mentions légales</a>
<span>Aucun cookie de suivi.</span>
</div>
</footer>'''


def rubrique(page):
    """Le lien du menu à marquer comme actif pour cette page."""
    if page in SANS_RUBRIQUE:
        return None
    if page in dict(MENU):
        return page
    return 'exercices.html'  # toutes les pages d'exercices


def entete(page):
    actif = rubrique(page)
    cur = lambda href: ' aria-current="page"' if href == actif else ''
    sous = ''.join(f'<a href="exercices.html#{k}">{t}<small>{d}</small></a>' for k, t, d in EXERCICES)
    liens = []
    for href, label in MENU:
        if href == 'exercices.html':
            liens.append(
                f'<div class="has-sub"><a href="{href}"{cur(href)}>{label}</a>'
                '<button class="sub-btn" type="button" aria-expanded="false" aria-controls="sub-ex" '
                'aria-label="Ouvrir la liste des exercices">▾</button>'
                f'<div class="submenu" id="sub-ex">{sous}</div></div>')
        else:
            liens.append(f'<a href="{href}"{cur(href)}>{label}</a>')
    # La classe js (posée tout de suite) permet de replier le menu sur téléphone ;
    # sans JavaScript, le menu reste affiché en entier.
    bouton = ('<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-principal" aria-label="Ouvrir le menu">'
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bars" d="M4 7h16M4 12h16M4 17h16"/><path class="x" d="M6 6l12 12M18 6L6 18"/></svg></button>')
    return ('<header>\n<script>document.documentElement.classList.add(\'js\')</script>\n'
            '<a class="skip" href="#contenu">Aller au contenu</a>\n<div class="top">\n'
            '<a class="logo" href="index.html"><img src="assets/logo.svg" width="40" height="40" alt="">Profe Natalia</a>\n'
            + bouton + '\n<nav id="menu-principal" aria-label="Navigation principale">\n' + '\n'.join(liens) + '\n</nav>\n</div>\n</header>')


def partage(page, h):
    titre = html.unescape(re.search(r'<title>(.*?)</title>', h)[1])
    desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)">', h)[1])
    url = BASE if page == 'index.html' else BASE + page
    q = lambda s: html.escape(s, quote=True)
    return f'''<!-- partage -->
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Profe Natalia">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="{q(titre)}">
<meta property="og:description" content="{q(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/apercu.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Profe Natalia, cours d'espagnol avec une prof colombienne">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/icone-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/icone-180.png">
<link rel="preload" href="assets/polices/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/polices/nunito-sans.woff2" as="font" type="font/woff2" crossorigin>
<!-- /partage -->'''


def version(fichier, cache={}):
    """Empreinte courte du contenu : elle change seulement si le fichier change."""
    if fichier not in cache:
        with open(os.path.join(RACINE, fichier), 'rb') as f:
            cache[fichier] = hashlib.sha1(f.read()).hexdigest()[:8]
    return cache[fichier]


def remplace_un(motif, nouveau, texte, page, quoi):
    resultat, n = re.subn(motif, lambda _: nouveau, texte, count=1, flags=re.S)
    if n != 1:
        sys.exit(f'{page} : {quoi} introuvable, page non modifiée.')
    return resultat


def main():
    os.chdir(RACINE)
    pages = sorted(glob.glob('*.html'))
    modifiees = []
    problemes = {}  # message -> pages concernées
    signale = lambda page, msg: problemes.setdefault(msg, []).append(page)
    ids = {}

    for page in pages:
        avant = open(page, encoding='utf-8').read()
        h = remplace_un(r'<header>.*?</header>', entete(page), avant, page, 'en-tête')
        h = remplace_un(r'<footer>.*?</footer>', PIED, h, page, 'pied de page')
        h = remplace_un(r'<main(?: id="contenu")?>', '<main id="contenu">', h, page, 'balise <main>')
        if page not in HORS_SITEMAP:
            h = re.sub(r'\n<!-- partage -->.*?<!-- /partage -->', '', h, flags=re.S)
            if '<meta name="description"' not in h:
                sys.exit(f'{page} : description introuvable, page non modifiée.')
            h = re.sub(r'(<meta name="description" content="[^"]*">)',
                       lambda m: m[1] + '\n' + partage(page, h), h, count=1)

        def avec_version(m):
            fichier = m[2]
            if not os.path.exists(fichier):
                signale(page, f'fichier {fichier} introuvable')
                return m[0]
            return f'{m[1]}{fichier}?v={version(fichier)}"'
        h = re.sub(r'((?:src|href)=")([\w./-]+\.(?:js|css))(?:\?v=\w+)?"', avec_version, h)

        if h != avant:
            open(page, 'w', encoding='utf-8').write(h)
            modifiees.append(page)
        ids[page] = set(re.findall(r'\bid="([^"]+)"', h))

    # Vérifications : liens internes, ancres, exercices appelés.
    exos = open('exercices.js', encoding='utf-8').read() + open('match.js', encoding='utf-8').read()
    for page in pages:
        h = open(page, encoding='utf-8').read()
        if page == '404.html':
            continue  # ses liens passent par <base>
        for lien in re.findall(r'(?:href|data-suite)="([^"]+)"', h):
            if re.match(r'(https?:|mailto:|tel:)', lien) or lien.startswith(('assets/', 'style.css')):
                continue
            cible, _, ancre = lien.partition('#')
            cible = cible or page
            if cible not in ids:
                signale(page, f'lien vers {lien} : page introuvable')
            elif ancre and ancre not in ids[cible]:
                signale(page, f'lien vers {lien} : ancre introuvable')
        for cle in re.findall(r'data-exo="(\w+)"', h):
            if not re.search(rf'\b{cle}: \[', exos):
                signale(page, f'exercice « {cle} » absent de exercices.js')
        for cle in re.findall(r'data-set="(\w+)"', h):
            if f'SETS.{cle} =' not in exos:
                signale(page, f'jeu d\'images « {cle} » absent de match.js')

    # Sitemap.
    jour = datetime.date.today().isoformat()
    urls = [BASE if p == 'index.html' else BASE + p for p in pages if p not in HORS_SITEMAP]
    sitemap = ('<?xml version="1.0" encoding="UTF-8"?>\n'
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
               + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
    if not os.path.exists('sitemap.xml') or open('sitemap.xml', encoding='utf-8').read() != sitemap:
        open('sitemap.xml', 'w', encoding='utf-8').write(sitemap)
        modifiees.append('sitemap.xml')

    print(f'{len(pages)} pages vues, {len(modifiees)} fichiers modifiés' + (' : ' + ', '.join(modifiees) if modifiees else '.'))
    if problemes:
        print('\nÀ corriger :')
        for msg, ou in problemes.items():
            ou = sorted(set(ou))
            print(f'  - {msg} ({ou[0]})' if len(ou) == 1 else f'  - {msg} ({len(ou)} pages)')
        sys.exit(1)
    print('Aucun lien cassé.')


if __name__ == '__main__':
    main()
