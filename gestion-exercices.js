// Page Gestion des exercices (gestion-exercices.html), réservée aux administratrices : ouvrir ou fermer les exercices
// d'un élève, un par un, par étape, par page, par catégorie, par niveau ou à partir d'une recherche.
// On y arrive seulement par le bouton « Gérer les exercices » d'un élève, dans le tableau de l'Administration :
// l'élève passe par le stockage de session (pn-gestion-eleve), jamais dans l'adresse (comptée par Umami).
// Les exercices ouverts sont rangés dans la fiche de l'élève (eleves/{email}, champ ouverts : clé → date d'ouverture) ;
// les règles Firestore ne laissent lire à l'élève que le contenu de ceux-là. La liste de tous les exercices vient
// de catalogue-exercices.js (généré par maj_site.py). Rien n'est enregistré avant « Enregistrer ».
import { quandPret } from './espace.js?v=9cf67324';
import { db, T, esc, erreur, doc, getDoc, updateDoc, Timestamp } from './firebase.js?v=7f54ab02';
import { CATALOGUE } from './catalogue-exercices.js?v=95364042';

const sec = document.getElementById('gestion');
const L = T(0, 1);  // indice de la langue dans le catalogue : [français, espagnol]
const NIVEAUX = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const rang = n => NIVEAUX.indexOf(n);
const ICO = {
  ok: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  cadenas: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  fleche: '<svg class="ico fleche" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
  loupe: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
};
const sans = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();  // recherche sans accents
const insec = t => esc(t).replace(/ -/g, ' ‑');  // « en -ar » : pas de coupure au tiret

// Tous les exercices, à plat. Carte : id pour la page (presente, gramatica-gustar), titre, info, niveau dans la langue.
const GROUPES = CATALOGUE.map(g => ({id: g.id, titre: g.titre[L], cartes: g.cartes.map(c => ({
  id: c.page + (c.ancre ? '-' + c.ancre : ''), titre: c.titre[L], info: c.info[L], niveau: c.niveau,
  etapes: c.etapes.map(e => ({titre: e.titre[L], ex: e.ex.map(x => ({cle: x.cle, nom: x.nom[L], sous: x.sous[L], niv: x.niv}))}))
}))}));
const TOUS = [];
GROUPES.forEach(g => g.cartes.forEach(c => c.etapes.forEach(et => et.ex.forEach(e => TOUS.push({k: e.cle, g, c, et, e})))));
const CLES = new Set(TOUS.map(x => x.k));

let eleve = null;            // {email, nom}
let enregistre = new Map();  // clé → date d'ouverture, tel que dans la base
let ouverts = new Set();     // ce qui est choisi à l'écran
let filtre = 'tous', recherche = '', niveauChoisi = null;
const deplies = new Set();   // pages dépliées

quandPret(async s => {
  if(!s || !s.admin){
    sec.hidden = true;
    if(s) document.querySelector('.acces .wrap').insertAdjacentHTML('beforeend',
      `<p class="acces-msg non reserve">${T('Cette page est réservée à l\'administration du site.', 'Esta página está reservada a la administración del sitio.')}</p>`);
    return;
  }
  sec.hidden = false;
  const zone = sec.querySelector('.wrap');
  let email = '';
  try { email = sessionStorage.getItem('pn-gestion-eleve') || ''; } catch(err){}
  const retour = `<p><a class="lien-suite" href="admin.html">${T('← Tous les élèves', '← Todos los estudiantes')}</a></p>`;
  if(!email){
    zone.innerHTML = retour + `<div class="card vide"><p>${T('Choisissez d\'abord un élève dans le tableau de l\'Administration : bouton « Gérer les exercices ».',
      'Elige primero un estudiante en la tabla de Administración: botón «Gestionar los ejercicios».')}</p></div>`;
    return;
  }
  zone.innerHTML = `<p class="muted">${T('Chargement…', 'Cargando…')}</p>`;
  try {
    const d = await getDoc(doc(db, 'eleves', email));
    if(!d.exists()){ zone.innerHTML = retour + `<p class="acces-msg non">${T('Cette fiche n\'existe plus.', 'Esta ficha ya no existe.')}</p>`; return; }
    eleve = {email, nom: d.data().nom || email};
    enregistre = new Map(Object.entries(d.data().ouverts || {}).filter(([k]) => CLES.has(k)));
  } catch(err){ zone.innerHTML = retour + `<p class="acces-msg non">${esc(erreur(err))}</p>`; return; }
  ouverts = new Set(enregistre.keys());
  // Pages dépliées au départ : celles qui sont ouvertes en partie
  GROUPES.flatMap(g => g.cartes).forEach(c => {
    const ex = TOUS.filter(x => x.c === c), n = ex.filter(x => ouverts.has(x.k)).length;
    if(ex.length > 1 && n > 0 && n < ex.length) deplies.add(c.id);
  });
  monter(zone, retour);
  rendre();
});

function monter(zone, retour){
  const nom = esc(eleve.nom);
  zone.innerHTML = retour + `
    <div class="fiche-tete">
      <div>
        <div class="eyebrow">Ejercicios</div>
        <h2>${T(`Les exercices de ${nom}`, `Los ejercicios de ${nom}`)}</h2>
        <p class="muted">${T(`Cliquez sur un exercice pour l'ouvrir ou le fermer, puis enregistrez. ${nom} voit les exercices fermés avec un cadenas.`,
          `Haz clic en un ejercicio para abrirlo o cerrarlo, y luego guarda. ${nom} ve los ejercicios cerrados con un candado.`)}</p>
      </div>
      <div class="chiffres">
        <div class="chiffre"><strong id="ch-ouv"></strong><span>${T('exercices ouverts', 'ejercicios abiertos')}</span></div>
        <div class="chiffre"><strong id="ch-ferme"></strong><span>${T('encore fermés', 'todavía cerrados')}</span></div>
      </div>
      <div class="barre-double" aria-hidden="true"><i class="b-ouv"></i></div>
      <div class="legende-barre"><span><i class="leg-ouv"></i>${T('Ouverts', 'Abiertos')}</span><span><i class="leg-ferme"></i>${T('Fermés', 'Cerrados')}</span>
        <a class="lien-suite" href="admin.html#admin-resultats" data-resultats>${T(`Voir les résultats de ${nom} →`, `Ver los resultados de ${nom} →`)}</a></div>
    </div>
    <div class="outil-niveau">
      <h3>${T('Ouvrir tout un niveau d\'un coup', 'Abrir todo un nivel de una vez')}</h3>
      <p>${T('Ouvrez d\'un coup tous les exercices de ce niveau et des niveaux inférieurs. Rien ne se ferme : vous ajustez ensuite à la main.',
        'Abre de una vez todos los ejercicios de este nivel y de los niveles inferiores. Nada se cierra: luego ajustas a mano.')}</p>
      <div class="niveaux" id="niveaux"></div>
      <div class="confirm-niveau" id="confirm-niveau" hidden></div>
    </div>
    <div class="outils-exos">
      <label class="recherche">${ICO.loupe}<span class="sr-only">${T('Chercher un exercice', 'Buscar un ejercicio')}</span>
        <input type="search" id="recherche" placeholder="${T('Chercher : tener, gustar, restaurante…', 'Buscar: tener, gustar, restaurante…')}" autocomplete="off"></label>
      <div class="onglets" role="group" aria-label="${T('Afficher', 'Mostrar')}" id="filtres"></div>
      <div class="trouves" id="trouves" aria-live="polite"></div>
    </div>
    <div class="legende-puces" aria-hidden="true">
      <span><span class="puce-ouv ouvert"><span>ser</span>${ICO.ok}</span>${T('Ouvert', 'Abierto')}</span>
      <span><span class="puce-ouv"><span>ser</span>${ICO.cadenas}</span>${T('Fermé', 'Cerrado')}</span>
      <span><span class="puce-ouv ouvert change"><span>ser</span>${ICO.ok}</span>${T('Changé, pas encore enregistré', 'Cambiado, todavía sin guardar')}</span>
    </div>
    <div class="gestion-exos">
      <nav class="nav-cat" aria-labelledby="titre-cat"><h3 id="titre-cat">${T('Catégories', 'Categorías')}</h3><div class="liens-cat" id="nav-cat"></div></nav>
      <div id="liste-exos"></div>
    </div>
    <div class="barre-enreg" id="barre-enreg" hidden></div>
    <p class="acces-msg enregistre" id="enregistre" aria-live="polite"></p>`;
  zone.addEventListener('click', clic);
  zone.querySelector('#recherche').addEventListener('input', e => { recherche = e.target.value.trim(); rendre(); });
  // « Voir les résultats » : l'élève passe à l'Administration par le stockage de session, comme à l'aller
  zone.querySelector('[data-resultats]').addEventListener('click', () => { try { sessionStorage.setItem('pn-resultats-eleve', eleve.email); } catch(err){} });
}

// Un exercice passe-t-il le filtre et la recherche ?
const visible = x => {
  if(filtre === 'ouverts' && !ouverts.has(x.k)) return false;
  if(filtre === 'fermes' && ouverts.has(x.k)) return false;
  if(recherche){
    const t = sans([x.e.nom, x.e.sous, x.c.titre, x.c.info, x.et.titre, x.g.titre].join(' '));
    if(!sans(recherche).split(/\s+/).every(m => t.includes(m))) return false;
  }
  return true;
};
const compte = liste => liste.filter(x => ouverts.has(x.k)).length;
const barre = (n, t) => `<span class="mini-barre" aria-hidden="true"><i style="width:${t ? Math.round(n / t * 100) : 0}%"></i></span>`;
const sur = (n, t) => T(`${n} sur ${t} ouverts`, `${n} de ${t} abiertos`);
// « Tout ouvrir » seulement s'il reste un exercice fermé, « Tout fermer » seulement s'il y en a un d'ouvert
const actions = (cible, n, t) => `<span class="actions">${n < t ? `<button class="lien" type="button" data-tout="${cible}:1">${T('Tout ouvrir', 'Abrir todo')}</button>` : ''}${
  n ? `<button class="lien" type="button" data-tout="${cible}:0">${T('Tout fermer', 'Cerrar todo')}</button>` : ''}</span>`;
const basculer = (liste, ouvrir) => liste.forEach(x => ouvrir ? ouverts.add(x.k) : ouverts.delete(x.k));
const changements = () => ({plus: [...ouverts].filter(k => !enregistre.has(k)).length, moins: [...enregistre.keys()].filter(k => !ouverts.has(k)).length});

// Pastille d'un exercice : un clic l'ouvre ou le ferme (bleu plein : ouvert ; blanc, bord en tirets, cadenas : fermé)
function puce(x, nom = x.e.nom, sous = x.e.sous){
  const o = ouverts.has(x.k), change = o !== enregistre.has(x.k);
  return `<button class="puce-ouv${o ? ' ouvert' : ''}${change ? ' change' : ''}" type="button" aria-pressed="${o}" data-k="${esc(x.k)}"
    title="${o ? T('Ouvert : cliquer pour fermer', 'Abierto: haz clic para cerrarlo') : T('Fermé : cliquer pour ouvrir', 'Cerrado: haz clic para abrirlo')}"><span>${insec(nom)}${
    sous ? `<small>${esc(sous)}</small>` : ''}</span>${o ? ICO.ok : ICO.cadenas}${change ? `<span class="sr-only">${T(', pas encore enregistré', ', todavía sin guardar')}</span>` : ''}</button>`;
}

function rendre(){
  const filtreActif = filtre !== 'tous' || recherche;
  let h = '';
  GROUPES.forEach(g => {
    const exG = TOUS.filter(x => x.g === g);
    if(!exG.some(visible)) return;
    h += `<section class="cat" id="cat-${g.id}" aria-labelledby="titre-${g.id}"><div class="cat-tete"><h3 id="titre-${g.id}">${esc(g.titre)}</h3>
      <span class="compte">${sur(compte(exG), exG.length)}</span>${actions('g:' + g.id, compte(exG), exG.length)}</div>`;
    // Les pages de plusieurs exercices : un bloc chacune ; les cartes d'un seul exercice : réunies dans un bloc
    const seules = g.cartes.filter(c => TOUS.filter(x => x.c === c).length === 1);
    g.cartes.filter(c => !seules.includes(c)).forEach(c => {
      const exC = TOUS.filter(x => x.c === c);
      if(!exC.some(visible)) return;
      const n = compte(exC), ouvre = deplies.has(c.id) || filtreActif;
      h += `<div class="bloc"><div class="bloc-tete">
        <button class="deplier" type="button" aria-expanded="${!!ouvre}" aria-controls="corps-${c.id}" data-deplier="${c.id}">${ICO.fleche}
          <span><strong>${esc(c.titre)}</strong><small>${esc(c.info)}</small></span><span class="niv-pill">${esc(c.niveau)}</span></button>
        <div class="bloc-etat"><span class="bloc-compte"><span>${T(`<b>${n}</b> sur ${exC.length} ouverts`, `<b>${n}</b> de ${exC.length} abiertos`)}</span>${barre(n, exC.length)}</span>
          ${actions('c:' + c.id, n, exC.length)}</div></div>
        <div class="bloc-corps" id="corps-${c.id}"${ouvre ? '' : ' hidden'}>${c.etapes.map((et, i) => {
          const exE = TOUS.filter(x => x.et === et), visE = exE.filter(visible);
          if(!visE.length) return '';
          const tout = compte(exE) === exE.length;
          return et.titre ? `<div class="etape-ouv"><div class="etape-nom"><small>${T('Étape', 'Etapa')} ${i + 1}</small><b>${esc(et.titre)}</b>
              <button class="lien" type="button" data-tout="e:${c.id}:${i}:${tout ? 0 : 1}">${tout ? T('Fermer l\'étape', 'Cerrar la etapa') : T('Ouvrir l\'étape', 'Abrir la etapa')}</button></div>
              <div class="puces-ouv">${visE.map(x => puce(x)).join('')}</div></div>`
            : `<div class="etape-ouv seule"><div class="puces-ouv">${visE.map(x => puce(x)).join('')}</div></div>`;
        }).join('')}</div></div>`;
    });
    const visS = seules.flatMap(c => TOUS.filter(x => x.c === c)).filter(visible);
    if(visS.length) h += `<div class="bloc"><div class="bloc-corps seules"><div class="puces-ouv">${visS.map(x => puce(x, x.c.titre, x.c.info + ' · ' + x.c.niveau)).join('')}</div></div></div>`;
    h += '</section>';
  });
  sec.querySelector('#liste-exos').innerHTML = h || `<p class="vide-filtre">${T('Aucun exercice ne correspond.', 'Ningún ejercicio coincide.')}${recherche ? T(' Essayez un autre mot.', ' Prueba con otra palabra.') : ''}</p>`;
  majChiffres();
}

function majChiffres(){
  const t = TOUS.length, o = ouverts.size;
  sec.querySelector('#ch-ouv').innerHTML = `${o} <small>/ ${t}</small>`;
  sec.querySelector('#ch-ferme').textContent = t - o;
  sec.querySelector('.b-ouv').style.width = (o / t * 100) + '%';
  // Catégories (colonne de gauche)
  sec.querySelector('#nav-cat').innerHTML = GROUPES.map(g => {
    const ex = TOUS.filter(x => x.g === g), n = compte(ex);
    return `<a href="#cat-${g.id}"><span>${esc(g.titre)}<small>${n}/${ex.length}</small></span>${barre(n, ex.length)}</a>`;
  }).join('');
  // Filtres
  const nb = {tous: t, ouverts: o, fermes: t - o};
  sec.querySelector('#filtres').innerHTML = [['tous', T('Tous', 'Todos')], ['ouverts', T('Ouverts', 'Abiertos')], ['fermes', T('Fermés', 'Cerrados')]].map(([v, l]) =>
    `<button class="onglet" type="button" aria-pressed="${filtre === v}" data-filtre="${v}">${l} <span class="compte-onglet">${nb[v]}</span></button>`).join('');
  // Résultat de la recherche, avec « ouvrir tout ce qui est trouvé »
  const trouves = sec.querySelector('#trouves');
  if(recherche){
    const v = TOUS.filter(visible), fermes = v.filter(x => !ouverts.has(x.k)).length;
    trouves.innerHTML = `<span>${v.length > 1 ? T(`${v.length} exercices trouvés`, `${v.length} ejercicios encontrados`) : T(`${v.length} exercice trouvé`, `${v.length} ejercicio encontrado`)}</span>`
      + (fermes ? `<button class="btn b petit" type="button" data-ouvrir-trouves>${fermes > 1 ? T(`Ouvrir les ${fermes} fermés`, `Abrir los ${fermes} cerrados`) : T('Ouvrir le fermé', 'Abrir el cerrado')}</button>` : '')
      + `<button class="lien" type="button" data-effacer>${T('Effacer la recherche', 'Borrar la búsqueda')}</button>`;
  } else trouves.innerHTML = '';
  niveaux();
  barreEnreg();
}

// Boutons de niveau : combien d'exercices fermés chacun ouvrirait (ce niveau et ceux en dessous)
function niveaux(){
  sec.querySelector('#niveaux').innerHTML = NIVEAUX.map((n, i) => {
    const reste = TOUS.filter(x => rang(x.e.niv) <= i && !ouverts.has(x.k)).length;
    return `<button class="niv-btn${reste ? '' : ' complet'}" type="button" aria-pressed="${niveauChoisi === i}" data-niveau="${i}"><b>${n}</b><small>${
      reste ? T(`${reste} à ouvrir`, `${reste} por abrir`) : T('✓ tout ouvert', '✓ todo abierto')}</small></button>`;
  }).join('');
  const z = sec.querySelector('#confirm-niveau');
  if(niveauChoisi === null){ z.hidden = true; return; }
  const reste = TOUS.filter(x => rang(x.e.niv) <= niveauChoisi && !ouverts.has(x.k)).length;
  const de = niveauChoisi ? T(`des niveaux A1 à ${NIVEAUX[niveauChoisi]}`, `de los niveles A1 a ${NIVEAUX[niveauChoisi]}`) : T('du niveau A1', 'del nivel A1');
  z.hidden = false;
  z.innerHTML = reste
    ? `<p>${T(`Ouvrir les ${reste} exercices encore fermés ${de} ?`, `¿Abrir los ${reste} ejercicios todavía cerrados ${de}?`)}</p>
      <button class="btn b petit" type="button" data-confirmer>${T(`Ouvrir les ${reste}`, `Abrir los ${reste}`)}</button><button class="lien" type="button" data-annuler-niveau>${T('Annuler', 'Cancelar')}</button>`
    : `<p>${T(`Tous les exercices ${de} sont déjà ouverts.`, `Todos los ejercicios ${de} ya están abiertos.`)}</p><button class="lien" type="button" data-annuler-niveau>${T('Fermer', 'Cerrar')}</button>`;
}

// Barre du bas, dès qu'il y a un changement : ce qui va changer, Enregistrer, Annuler les changements
function barreEnreg(){
  const {plus, moins} = changements();
  const b = sec.querySelector('#barre-enreg');
  b.hidden = !(plus || moins);
  if(b.hidden) return;
  const parts = [plus && T(`<b>${plus}</b> ${plus > 1 ? 'exercices à ouvrir' : 'exercice à ouvrir'}`, `<b>${plus}</b> ${plus > 1 ? 'ejercicios por abrir' : 'ejercicio por abrir'}`),
    moins && T(`<b>${moins}</b> à fermer`, `<b>${moins}</b> por cerrar`)].filter(Boolean);
  b.innerHTML = `<p>${parts.join(T(' et ', ' y '))} ${T('pour', 'para')} ${esc(eleve.nom)}.</p><div class="actions"><button class="btn y" type="button" data-enregistrer>${T('Enregistrer', 'Guardar')}</button>
    <button class="lien" type="button" data-defaire>${T('Annuler les changements', 'Deshacer los cambios')}</button></div>`;
}

// Enregistre la liste des exercices ouverts : un exercice déjà ouvert garde sa date (étiquette « Nouveau » chez l'élève
// pendant une semaine), un nouveau prend la date du jour.
async function enregistrer(b){
  const msg = sec.querySelector('#enregistre');
  const carte = Object.fromEntries([...ouverts].map(k => [k, enregistre.get(k) || Timestamp.now()]));
  b.disabled = true;
  try {
    await updateDoc(doc(db, 'eleves', eleve.email), {ouverts: carte});
    enregistre = new Map(Object.entries(carte));
    msg.className = 'acces-msg ok enregistre';
    msg.textContent = T(`Enregistré. ${eleve.nom} voit les changements dès sa prochaine visite.`, `Guardado. ${eleve.nom} verá los cambios en su próxima visita.`);
  } catch(err){ msg.className = 'acces-msg non enregistre'; msg.textContent = erreur(err); b.disabled = false; return; }
  rendre();
}

// Un seul écouteur pour toute la zone
function clic(e){
  const b = e.target.closest('button');
  if(!b) return;
  const d = b.dataset, garde = d.k;  // pour rendre le focus à la pastille après l'affichage
  if(d.k){ ouverts.has(d.k) ? ouverts.delete(d.k) : ouverts.add(d.k); }
  else if(d.deplier){ deplies.has(d.deplier) ? deplies.delete(d.deplier) : deplies.add(d.deplier); }
  else if(d.tout){
    const [t, id, a, c] = d.tout.split(':');
    if(t === 'g') basculer(TOUS.filter(x => x.g.id === id && visible(x)), a === '1');
    if(t === 'c') basculer(TOUS.filter(x => x.c.id === id && visible(x)), a === '1');
    if(t === 'e'){ const et = TOUS.find(x => x.c.id === id).c.etapes[a]; basculer(TOUS.filter(x => x.et === et && visible(x)), c === '1'); }
  }
  else if(d.filtre){ filtre = d.filtre; }
  else if(d.niveau !== undefined){ niveauChoisi = niveauChoisi === Number(d.niveau) ? null : Number(d.niveau); }
  else if('confirmer' in d){ basculer(TOUS.filter(x => rang(x.e.niv) <= niveauChoisi), true); niveauChoisi = null; }
  else if('annulerNiveau' in d){ niveauChoisi = null; }
  else if('ouvrirTrouves' in d){ basculer(TOUS.filter(visible), true); }
  else if('effacer' in d){ recherche = ''; sec.querySelector('#recherche').value = ''; }
  else if('defaire' in d){ ouverts = new Set(enregistre.keys()); }
  else if('enregistrer' in d){ enregistrer(b); return; }
  else return;
  if(!('enregistrer' in d)) sec.querySelector('#enregistre').textContent = '';
  rendre();
  // Le focus revient au même bouton (pastille, dépliage, filtre…) après l'affichage
  const cible = garde ? `[data-k="${CSS.escape(garde)}"]` : d.deplier ? `[data-deplier="${d.deplier}"]` : d.filtre ? `[data-filtre="${d.filtre}"]`
    : d.niveau !== undefined ? `[data-niveau="${d.niveau}"]` : null;
  if(cible) sec.querySelector(cible)?.focus();
}

// Quitter la page avec des changements pas enregistrés : le navigateur demande confirmation
addEventListener('beforeunload', e => {
  if(!eleve) return;
  const {plus, moins} = changements();
  if(plus || moins) e.preventDefault();
});
