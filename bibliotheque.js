// Page Bibliothèque : les livres en espagnol que Profe Natalia prête à ses élèves, et les prêts.
// Réservée aux comptes de la collection « admins », comme la page Administration.
//
// Firestore (voir firestore.rules) :
//   livres/{id}       titre (seul champ obligatoire), auteur, isbn, type, pages, age, niveau, pays, resume,
//                     exemplaires, bilingue, miniature (petite image JPEG en data URL, pour le tableau),
//                     couverture (true si la grande image existe), ajoute, modifie
//   couvertures/{id}  image : la couverture en grand, lue seulement à l'ouverture d'une fiche
//   prets/{id}        livre, titre et nom (copies, pour garder l'historique lisible), eleve (e-mail),
//                     debut, retour (date prévue), rendu (null tant que le livre n'est pas revenu), note
// Formule Spark : pas de Storage, et 1 Mo au plus par document. Les photos sont donc réduites
// dans le navigateur avant l'envoi (reduire()), et la grande image est rangée à part de la fiche.
//
// Une section de bibliotheque.html : #biblio. Les deux onglets (Livres, Prêts) et les fenêtres
// (fiche, ajout / modification, prêt) sont construits ici.
import { quandPret } from './espace.js?v=63236288';
import {
  db, T, ES, esc, erreur, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, collection, serverTimestamp
} from './firebase.js?v=078723ba';

const sec = document.getElementById('biblio');
const NIVEAUX = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
// Types de livre : code enregistré, libellé français, libellé espagnol
const TYPES = [
  ['roman', 'Roman', 'Novela'], ['contes', 'Nouvelles et contes', 'Cuentos y relatos'],
  ['facile', 'Lecture facile', 'Lectura graduada'], ['bd', 'Bande dessinée', 'Cómic'],
  ['enfants', 'Livre pour enfants', 'Libro infantil'], ['album', 'Album illustré', 'Libro álbum'],
  ['poesie', 'Poésie', 'Poesía'], ['theatre', 'Théâtre', 'Teatro'],
  ['documentaire', 'Documentaire', 'Libro informativo'], ['autre', 'Autre', 'Otro']
];
const PAYS = ES
  ? ['Colombia', 'México', 'España', 'Argentina', 'Chile', 'Perú', 'Cuba', 'Uruguay', 'Venezuela', 'Ecuador']
  : ['Colombie', 'Mexique', 'Espagne', 'Argentine', 'Chili', 'Pérou', 'Cuba', 'Uruguay', 'Venezuela', 'Équateur'];
const CHAMPS = ['titre', 'auteur', 'isbn', 'type', 'age', 'niveau', 'pays', 'resume'];
const PAR_PAGE = 20;           // historique des prêts : 20 lignes, puis « Voir les 20 suivants »
const MINI = [88, 132, 20000];  // miniature : largeur, hauteur, poids maximal (caractères)
const GRANDE = [360, 540, 700000];

let livres = [], prets = [], eleves = [];
let ouvert = 'livres', nbPrets = PAR_PAGE;
let enCours = null;            // livre ouvert dans une fenêtre
let couv = {etat: 'garder'};   // couverture du formulaire : garder, nouvelle ({image, mini}) ou aucune

// --- Petits outils ---
const $ = s => sec.querySelector(s) || document.querySelector(s);
const nomType = c => { const t = TYPES.find(x => x[0] === c); return t ? (ES ? t[2] : t[1]) : ''; };
const enDate = v => v && v.toDate ? v.toDate() : v instanceof Date ? v : null;
const aujourdhui = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const dans = n => { const d = aujourdhui(); d.setDate(d.getDate() + n); return d; };
const jour = d => d ? d.toLocaleDateString(ES ? 'es-CO' : 'fr-FR',
  {day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() ? {year: 'numeric'} : {})}) : '';
const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const ecart = d => Math.round((d - aujourdhui()) / 864e5);
const pl = (n, fr, es, frs = fr + 's', ess = es + 's') => `${n} ${n > 1 ? T(frs, ess) : T(fr, es)}`;
const enCoursDe = l => prets.filter(p => p.livre === l.id && !p.rendu).sort((a, b) => a.retour - b.retour);
const dispo = l => l.exemplaires - enCoursDe(l).length;
const enRetard = p => !p.rendu && p.retour < aujourdhui();
const prenom = p => (p.nom || p.eleve).split(' ')[0];
const nomEleve = email => (eleves.find(x => x.email === email) || {}).nom || email;
const COULEURS = ['c0', 'c1', 'c2', 'c3'];  // classes de couleur des couvertures sans photo
const couleur = id => COULEURS[[...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 4];
// (pas de double point après un mois abrégé : « jusqu'au 25 déc. »)
function dire(el, t, ok){ el.textContent = t.replace(/\.\.$/, '.'); el.className = 'acces-msg ' + (ok ? 'ok' : 'non'); }

// Couverture : la photo si elle existe, sinon un aplat de couleur avec le titre
function couv1(l, cls = '', image = l.miniature){
  return image ? `<div class="couv ${cls}"><img src="${esc(image)}" alt=""></div>`
    : `<div class="couv ${couleur(l.id || '')} ${cls}" aria-hidden="true">${esc(l.titre)}</div>`;
}

quandPret(s => {
  if(!s || !s.admin){
    sec.hidden = true;
    if(s) document.querySelector('.acces .wrap').insertAdjacentHTML('beforeend',
      `<p class="acces-msg non reserve">${T('Cette page est réservée à l\'administration du site.', 'Esta página está reservada a la administración del sitio.')}</p>`);
    return;
  }
  monter();
  charger(true);
});

// --- Construction de la page ---
function monter(){
  sec.hidden = false;
  sec.querySelector('.wrap').innerHTML = `
    <div class="lv stats" id="chiffres"></div>
    <div class="barre-onglets">
      <div class="onglets" role="tablist" aria-label="${T('Parties de la page', 'Partes de la página')}" id="onglets"></div>
      <button class="btn b" type="button" id="ajouter">${T('+ Ajouter un livre', '+ Agregar un libro')}</button>
    </div>
    <div id="livres" class="panneau" role="tabpanel" aria-labelledby="onglet-livres">
      <div class="biblio-filtres">
        <input type="search" id="cherche" placeholder="${T('Chercher un titre, un auteur, un ISBN…', 'Buscar un título, un autor, un ISBN…')}" aria-label="${T('Chercher un livre', 'Buscar un libro')}">
        <select id="f-niveau" aria-label="${T('Niveau', 'Nivel')}"><option value="">${T('Tous les niveaux', 'Todos los niveles')}</option>${NIVEAUX.map(n => `<option>${n}</option>`).join('')}</select>
        <select id="f-type" aria-label="${T('Type de livre', 'Tipo de libro')}"><option value="">${T('Tous les types', 'Todos los tipos')}</option>${TYPES.map(t => `<option value="${t[0]}">${nomType(t[0])}</option>`).join('')}</select>
        <select id="f-statut" aria-label="${T('Statut', 'Estado')}">
          <option value="">${T('Tous les livres', 'Todos los libros')}</option><option value="dispo">${T('Disponibles', 'Disponibles')}</option>
          <option value="prete">${T('Prêtés', 'Prestados')}</option><option value="retard">${T('En retard', 'Vencidos')}</option></select>
        <label class="case"><input type="checkbox" id="f-bilingue"> ${T('Éditions bilingues', 'Ediciones bilingües')}</label>
      </div>
      <p class="acces-msg" id="msg-livres" aria-live="polite"></p>
      <div id="liste-livres"><p class="muted">${T('Chargement…', 'Cargando…')}</p></div>
    </div>
    <div id="prets" class="panneau" role="tabpanel" aria-labelledby="onglet-prets" hidden>
      <div class="biblio-filtres">
        <select id="f-eleve" aria-label="${T('Élève', 'Estudiante')}"></select>
        <select id="f-prets" aria-label="${T('Prêts à afficher', 'Préstamos que mostrar')}">
          <option value="cours">${T('En cours', 'En curso')}</option><option value="tous">${T('Tous, rendus compris', 'Todos, también los devueltos')}</option></select>
      </div>
      <p class="bilan-eleve" id="bilan-eleve" hidden></p>
      <p class="acces-msg" id="msg-prets" aria-live="polite"></p>
      <div class="liste" id="liste-prets"></div>
      <div class="voir-plus" id="voir-plus" hidden><button class="btn o clair petit" type="button"></button></div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', fenetres());

  // Onglets : clic, et flèches gauche / droite au clavier
  $('#onglets').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if(b) onglet(b.getAttribute('aria-controls')); });
  $('#onglets').addEventListener('keydown', e => {
    if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    onglet(ouvert === 'livres' ? 'prets' : 'livres');
    $('#onglet-' + ouvert).focus();
  });
  $('#ajouter').addEventListener('click', () => ouvrirLivre(null));
  ['#cherche', '#f-niveau', '#f-type', '#f-statut', '#f-bilingue'].forEach(s => $(s).addEventListener('input', afficherLivres));
  ['#f-prets', '#f-eleve'].forEach(s => $(s).addEventListener('change', () => { nbPrets = PAR_PAGE; afficherPrets(); }));
  $('#voir-plus button').addEventListener('click', () => { nbPrets += PAR_PAGE; afficherPrets(); });
  // Un clic sur la ligne d'un livre (hors boutons) ouvre sa fiche
  $('#liste-livres').addEventListener('click', e => {
    const tr = e.target.closest('tr[data-id]');
    if(tr && !e.target.closest('button')) ouvrirFiche(livres.find(x => x.id === tr.dataset.id));
  });
  document.addEventListener('click', actions);
  document.querySelectorAll('[data-fermer]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  formulaireLivre();
  formulairePret();
  formulaireModifPret();
}

// Lit les livres, les prêts et (la première fois) la liste des élèves, puis affiche tout.
async function charger(debut = false){
  try {
    const lire = async nom => (await getDocs(collection(db, nom))).docs.map(d => ({id: d.id, ...d.data()}));
    const [l, p, e] = await Promise.all([lire('livres'), lire('prets'), debut ? lire('eleves') : null]);
    livres = l.map(x => ({...x, exemplaires: x.exemplaires || 1}));
    prets = p.map(x => ({...x, debut: enDate(x.debut) || new Date(), retour: enDate(x.retour), rendu: enDate(x.rendu)}));
    if(e){
      eleves = e.map(x => ({email: x.id, nom: x.nom, actif: x.actif})).sort((a, b) => a.nom.localeCompare(b.nom));
      $('#f-eleve').innerHTML = `<option value="">${T('Tous les élèves', 'Todos los estudiantes')}</option>`
        + eleves.map(x => `<option value="${esc(x.email)}">${esc(x.nom)}</option>`).join('');
      // Arrivée depuis la page Administration (lien « Livres ») : bibliotheque.html?eleve=…#prets
      const venue = new URLSearchParams(location.search).get('eleve');
      if(venue && eleves.some(x => x.email === venue)){ $('#f-eleve').value = venue; $('#f-prets').value = 'tous'; }
      onglet(location.hash === '#prets' || venue ? 'prets' : 'livres');
    }
  } catch(err){ $('#liste-livres').innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; return; }
  tout();
}

function tout(){ chiffres(); afficherLivres(); afficherPrets(); }

// --- Onglets : un seul panneau visible ; l'adresse (#livres, #prets) garde l'onglet ouvert ---
function onglet(nom){
  ouvert = nom === 'prets' ? 'prets' : 'livres';
  $('#livres').hidden = ouvert !== 'livres';
  $('#prets').hidden = ouvert !== 'prets';
  $('#ajouter').hidden = ouvert !== 'livres';
  document.querySelectorAll('#onglets [role=tab]').forEach(b => {
    const oui = b.getAttribute('aria-controls') === ouvert;
    b.setAttribute('aria-selected', oui); b.tabIndex = oui ? 0 : -1;
  });
  history.replaceState(null, '', location.search + '#' + ouvert);
}

// Les quatre chiffres, et les compteurs des onglets
function chiffres(){
  const cours = prets.filter(p => !p.rendu), retard = cours.filter(enRetard).length;
  $('#chiffres').innerHTML = `
    <div class="card"><small>${T('Livres', 'Libros')}</small><strong>${livres.length}</strong></div>
    <div class="card"><small>${T('Exemplaires disponibles', 'Ejemplares disponibles')}</small><strong>${livres.reduce((t, l) => t + Math.max(dispo(l), 0), 0)}</strong></div>
    <div class="card"><small>${T('Prêtés', 'Prestados')}</small><strong>${cours.length}</strong></div>
    <div class="card"><small>${T('En retard', 'Vencidos')}</small><strong${retard ? ' class="rouge"' : ''}>${retard}</strong></div>`;
  // aria-label : le texte complet, même quand l'écran étroit n'affiche que les nombres
  const tab = (nom, texte, comptes, label) => `<button class="onglet" type="button" role="tab" id="onglet-${nom}" aria-controls="${nom}"
    aria-label="${label}" aria-selected="${ouvert === nom}" tabindex="${ouvert === nom ? 0 : -1}">${texte}${comptes}</button>`;
  $('#onglets').innerHTML = tab('livres', T('Livres', 'Libros'), `<span class="compte-onglet">${livres.length}</span>`, T(`Livres : ${livres.length}`, `Libros: ${livres.length}`))
    + tab('prets', T('Prêts', 'Préstamos'),
      `<span class="compte-onglet">${cours.length}<span class="mot">&nbsp;${T('en cours', 'en curso')}</span></span>`
      + (retard ? `<span class="compte-onglet rouge">${retard}<span class="mot">&nbsp;${T('en retard', 'vencido' + (retard > 1 ? 's' : ''))}</span></span>` : ''),
      T(`Prêts : ${cours.length} en cours${retard ? `, dont ${retard} en retard` : ''}`, `Préstamos: ${cours.length} en curso${retard ? `, ${retard} vencido${retard > 1 ? 's' : ''}` : ''}`));
}

// --- Statuts ---
function statutPret(p){
  if(p.rendu) return `<span class="note-score gris">${T('Rendu le', 'Devuelto el')} ${jour(p.rendu)}</span>`;
  if(enRetard(p)) return `<span class="note-score non">${T(`En retard de ${-ecart(p.retour)} j`, `Vencido hace ${-ecart(p.retour)} día${-ecart(p.retour) > 1 ? 's' : ''}`)}</span>`;
  return `<span class="note-score moyen">${T('Prêté', 'Prestado')}</span>`;
}

// Statut d'un livre et boutons de prêt (tableau et fiche), selon ses exemplaires
function etat(l){
  const cours = enCoursDe(l), d = dispo(l), n = l.exemplaires, seul = n === 1;
  let badge;
  if(!cours.length) badge = `<span class="note-score oui">${T('Disponible', 'Disponible')}</span>${n > 1 ? `<span class="page">${pl(n, 'exemplaire', 'ejemplar', 'exemplaires', 'ejemplares')}</span>` : ''}`;
  else if(seul) badge = statutPret(cours[0]);
  else if(d > 0) badge = `<span class="note-score oui">${T(`${d} sur ${n} disponible${d > 1 ? 's' : ''}`, `${d} de ${n} disponible${d > 1 ? 's' : ''}`)}</span>`;
  else badge = `<span class="note-score ${cours.some(enRetard) ? 'non' : 'moyen'}">${T('Tous prêtés', 'Todos prestados')}</span>`;
  const lignes = cours.map(p => `<span class="page">${T('à', 'prestado a')} <b>${esc(p.nom || p.eleve)}</b>, ${enRetard(p) ? T('retour prévu le', 'devolución prevista el') : T('retour le', 'devolución el')} ${jour(p.retour)}${!seul && enRetard(p)
    ? ` <span class="retard">${T(`en retard de ${-ecart(p.retour)} j`, `vencido hace ${-ecart(p.retour)} día${-ecart(p.retour) > 1 ? 's' : ''}`)}</span>` : ''}</span>`).join('');
  const boutons = `<div class="pile">${d > 0 ? `<button class="btn y petit" type="button" data-a="preter">${T('Prêter', 'Prestar')}</button>` : ''}${cours.map(p =>
    `<button class="btn b petit" type="button" data-a="rendu" data-p="${p.id}">${seul ? T('Livre rendu', 'Libro devuelto') : T(`Rendu par ${esc(prenom(p))}`, `Devuelto por ${esc(prenom(p))}`)}</button>`).join('')}</div>`;
  return {statut: badge + lignes, boutons};
}

// Petite ligne sous le titre : auteur · type · âge · bilingue
const details = l => [l.auteur, nomType(l.type), l.age, l.bilingue ? T('bilingue FR / ES', 'bilingüe FR / ES') : ''].filter(Boolean).map(esc).join(' · ');

// --- Onglet Livres ---
function afficherLivres(){
  const q = $('#cherche').value.trim().toLowerCase(), niv = $('#f-niveau').value, typ = $('#f-type').value,
    st = $('#f-statut').value, bil = $('#f-bilingue').checked;
  const liste = livres.filter(l => {
    const cours = enCoursDe(l);
    if(q && ![l.titre, l.auteur, l.isbn, l.pays, nomType(l.type), l.age].join(' ').toLowerCase().includes(q)) return false;
    if(niv && l.niveau !== niv) return false;
    if(typ && l.type !== typ) return false;
    if(bil && !l.bilingue) return false;
    if(st === 'dispo' && dispo(l) < 1) return false;
    if(st === 'prete' && !cours.length) return false;
    if(st === 'retard' && !cours.some(enRetard)) return false;
    return true;
  }).sort((a, b) => a.titre.localeCompare(b.titre));
  const zone = $('#liste-livres');
  if(!livres.length){ zone.innerHTML = `<div class="card vide"><p>${T('Aucun livre pour l\'instant : ajoutez le premier avec « + Ajouter un livre ».', 'Todavía no hay libros: agrega el primero con «+ Agregar un libro».')}</p></div>`; return; }
  if(!liste.length){ zone.innerHTML = `<div class="card vide"><p>${T('Aucun livre ne correspond.', 'Ningún libro coincide.')}</p></div>`; return; }
  zone.innerHTML = `<div class="tab-wrap"><table class="tab tab-livres"><thead><tr>
    <th aria-label="${T('Couverture', 'Portada')}"></th><th>${T('Livre', 'Libro')}</th><th>${T('Niveau', 'Nivel')}</th><th>${T('Pays', 'País')}</th>
    <th>${T('Statut', 'Estado')}</th><th>${T('Prêt', 'Préstamo')}</th><th class="gestion">${T('Fiche du livre', 'Ficha del libro')}</th></tr></thead><tbody>
    ${liste.map(l => { const e = etat(l); return `<tr data-id="${l.id}">
      <td class="td-couv">${couv1(l, 'mini')}</td>
      <td class="td-livre"><button class="lien-livre" type="button" data-a="fiche">${esc(l.titre)}</button>${details(l) ? `<span class="page">${details(l)}</span>` : ''}</td>
      <td class="td-niveau">${l.niveau ? `<span class="pill b">${esc(l.niveau)}</span>` : ''}</td>
      <td class="td-pays">${l.pays ? `<span class="etiq">${esc(l.pays)}</span>` : ''}</td>
      <td class="statut">${e.statut}</td>
      <td class="td-pret">${e.boutons}</td>
      <td class="gestion td-actions"><div class="actions">
        <button class="lien" type="button" data-a="modifier">${T('Modifier', 'Editar')}</button>
        <button class="lien rouge" type="button" data-a="suppr">${T('Supprimer', 'Eliminar')}</button>
      </div></td></tr>`; }).join('')}</tbody></table></div>`;
}

// --- Onglet Prêts ---
function afficherPrets(){
  const tous = $('#f-prets').value === 'tous', el = $('#f-eleve').value;
  const bilan = $('#bilan-eleve');
  bilan.hidden = !el;
  if(el){
    const siens = prets.filter(p => p.eleve === el), nom = nomEleve(el);
    bilan.innerHTML = `<b>${esc(nom)}</b>${T(' : ', ': ')}${pl(siens.filter(p => !p.rendu).length, 'livre', 'libro')} ${T('en ce moment', 'en este momento')}, ${pl(siens.length, 'emprunt', 'préstamo')} ${T('en tout', 'en total')}.`;
  }
  // En cours d'abord (les plus en retard en tête), puis les prêts rendus, du plus récent au plus ancien
  const liste = prets.filter(p => (tous || !p.rendu) && (!el || p.eleve === el))
    .sort((a, b) => (!!a.rendu - !!b.rendu) || (a.rendu ? b.rendu - a.rendu : a.retour - b.retour));
  const reste = liste.length - nbPrets, plus = $('#voir-plus');
  plus.hidden = reste <= 0;
  plus.firstElementChild.textContent = reste <= PAR_PAGE ? T(`Voir les ${reste} derniers`, `Ver los ${reste} últimos`)
    : T(`Voir les ${PAR_PAGE} suivants (${reste} restants)`, `Ver los ${PAR_PAGE} siguientes (quedan ${reste})`);
  const zone = $('#liste-prets');
  if(!liste.length){
    zone.innerHTML = `<div class="card vide"><p>${el ? T(`Aucun prêt${tous ? '' : ' en cours'} pour ${esc(nomEleve(el))}.`, `Ningún préstamo${tous ? '' : ' en curso'} para ${esc(nomEleve(el))}.`) : T('Aucun livre prêté en ce moment.', 'Ningún libro prestado en este momento.')}</p></div>`;
    return;
  }
  zone.innerHTML = `<div class="tab-wrap"><table class="tab tab-prets"><thead><tr>
    <th>${T('Livre', 'Libro')}</th><th>${T('Élève', 'Estudiante')}</th><th class="date">${T('Prêté le', 'Prestado el')}</th><th class="date">${T('Retour prévu', 'Devolución prevista')}</th><th>${T('Statut', 'Estado')}</th><th>${T('Retour du livre', 'Devolución del libro')}</th><th class="gestion">${T('Gestion du prêt', 'Gestión del préstamo')}</th></tr></thead><tbody>
    ${liste.slice(0, nbPrets).map(p => { const l = livres.find(x => x.id === p.livre); return `<tr class="${p.rendu ? 'rendu' : ''}"${l ? ` data-id="${l.id}"` : ''}>
      <td class="livre-cell">${l ? `<button class="lien-livre" type="button" data-a="fiche">${esc(l.titre)}</button>` : `<b class="titre">${esc(p.titre)}</b>`}${p.note ? `<span class="page">${esc(p.note)}</span>` : ''}</td>
      <td><button class="lien-eleve" type="button" data-eleve="${esc(p.eleve)}" title="${T('Voir tous ses prêts', 'Ver todos sus préstamos')}">${esc(p.nom || p.eleve)}</button></td>
      <td class="date">${jour(p.debut)}</td>
      <td class="date">${jour(p.retour)}</td>
      <td>${statutPret(p)}</td>
      <td>${p.rendu ? '' : `<button class="btn b petit" type="button" data-a="rendu" data-p="${p.id}">${T('Rendu', 'Devuelto')}</button>`}</td>
      <td class="gestion"><div class="actions">
        <button class="lien" type="button" data-a="modif-pret" data-p="${p.id}">${T('Modifier', 'Editar')}</button>
        <button class="lien rouge" type="button" data-a="suppr-pret" data-p="${p.id}">${T('Supprimer', 'Eliminar')}</button>
      </div></td>
    </tr>`; }).join('')}</tbody></table></div>`;
}

// --- Fenêtres : fiche (lecture seule), ajout / modification, prêt ---
function fenetres(){
  const opt = (liste, vide = '—') => `<option value="">${vide}</option>` + liste;
  return `
<dialog class="fenetre" id="fen-fiche" aria-labelledby="fiche-titre">
  <div class="fen-corps">
    <div class="fen-tete"><div class="eyebrow">Ficha del libro</div><button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button></div>
    <div id="fiche-contenu"></div>
  </div>
</dialog>
<dialog class="fenetre" id="fen-livre" aria-labelledby="fen-livre-titre">
  <form class="fen-corps" novalidate>
    <div class="fen-tete"><div><div class="eyebrow">Libro</div><h2 id="fen-livre-titre"></h2></div><button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button></div>
    <div class="champs">
      <label class="large">${T('Titre', 'Título')}<input name="titre" maxlength="300" required></label>
      <label><span>${T('Auteur', 'Autor')} <small>${T('facultatif', 'opcional')}</small></span><input name="auteur" maxlength="200"></label>
      <label><span>ISBN <small>${T('facultatif', 'opcional')}</small></span><input name="isbn" maxlength="20" inputmode="numeric" placeholder="978…"></label>
      <label><span>${T('Type', 'Tipo')} <small>${T('facultatif', 'opcional')}</small></span><select name="type">${opt(TYPES.map(t => `<option value="${t[0]}">${nomType(t[0])}</option>`).join(''))}</select></label>
      <label><span>${T('Nombre de pages', 'Número de páginas')} <small>${T('facultatif', 'opcional')}</small></span><input name="pages" type="number" min="1" max="5000" inputmode="numeric"></label>
      <label><span>${T('Âge conseillé', 'Edad recomendada')} <small>${T('facultatif, pour les enfants', 'opcional, para niños')}</small></span><input name="age" maxlength="40" placeholder="${T('3-6 ans, 8 ans et +…', '3-6 años, 8 años o más…')}"></label>
      <label><span>${T('Nombre d\'exemplaires', 'Número de ejemplares')}</span><input name="exemplaires" type="number" min="1" max="50" value="1" inputmode="numeric" required></label>
      <label><span>${T('Niveau', 'Nivel')} <small>${T('facultatif', 'opcional')}</small></span><select name="niveau">${opt(NIVEAUX.map(n => `<option>${n}</option>`).join(''))}</select></label>
      <label><span>${T('Pays', 'País')} <small>${T('facultatif', 'opcional')}</small></span><input name="pays" maxlength="60" list="pays-liste"></label>
      <label class="case large"><input type="checkbox" name="bilingue"> ${T('Édition bilingue (français / espagnol)', 'Edición bilingüe (francés / español)')}</label>
      <div class="large">
        <span class="etiquette-champ">${T('Couverture', 'Portada')} <small>${T('facultatif', 'opcional')}</small></span>
        <div class="couv-choix">
          <div id="couv-apercu"></div>
          <div class="actions">
            <label class="btn b petit">${T('Choisir une photo', 'Elegir una foto')}<input type="file" accept="image/*" id="couv-photo" hidden></label>
            <button class="lien rouge" type="button" id="couv-suppr">${T('Retirer la couverture', 'Quitar la portada')}</button>
            <span class="note" id="couv-note"></span>
          </div>
        </div>
      </div>
      <label class="large"><span>${T('Résumé ou 4<sup>e</sup> de couverture', 'Resumen o contraportada')} <small>${T('facultatif', 'opcional')}</small></span><textarea name="resume" maxlength="4000"></textarea></label>
    </div>
    <p class="acces-msg" aria-live="polite"></p>
    <div class="boutons"><button class="btn b" type="submit">${T('Enregistrer', 'Guardar')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
  </form>
  <datalist id="pays-liste">${PAYS.map(p => `<option>${p}</option>`).join('')}</datalist>
</dialog>
<dialog class="fenetre" id="fen-pret" aria-labelledby="fen-pret-titre">
  <form class="fen-corps" novalidate>
    <div class="fen-tete"><div><div class="eyebrow">Préstamo</div><h2 id="fen-pret-titre">${T('Prêter un livre', 'Prestar un libro')}</h2></div><button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button></div>
    <div class="pret-livre" id="pret-livre"></div>
    <label>${T('Élève', 'Estudiante')}<select name="eleve" required></select></label>
    <label>${T('Retour prévu le', 'Devolución prevista el')}<input type="date" name="retour" required></label>
    <div class="raccourcis" role="group" aria-label="${T('Durée du prêt', 'Duración del préstamo')}"><button type="button" data-sem="2">${T('2 semaines', '2 semanas')}</button><button type="button" data-sem="3">${T('3 semaines', '3 semanas')}</button><button type="button" data-sem="4">${T('1 mois', '1 mes')}</button></div>
    <label><span>${T('Note', 'Nota')} <small>${T('facultatif (état du livre…)', 'opcional (estado del libro…)')}</small></span><textarea name="note" maxlength="300"></textarea></label>
    <p class="acces-msg" aria-live="polite"></p>
    <div class="boutons"><button class="btn b" type="submit">${T('Prêter', 'Prestar')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
  </form>
</dialog>
<dialog class="fenetre" id="fen-modif-pret" aria-labelledby="fen-modif-titre">
  <form class="fen-corps" novalidate>
    <div class="fen-tete"><div><div class="eyebrow">Préstamo</div><h2 id="fen-modif-titre">${T('Modifier le prêt', 'Editar el préstamo')}</h2></div><button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button></div>
    <div class="pret-livre" id="modif-livre"></div>
    <label class="si-rendu">${T('Rendu le', 'Devuelto el')}<input type="date" name="rendu"></label>
    <label class="si-cours">${T('Retour prévu le', 'Devolución prevista el')}<input type="date" name="retour"></label>
    <div class="raccourcis si-cours" role="group" aria-label="${T('Repousser le retour', 'Aplazar la devolución')}"><button type="button" data-plus="7">${T('+ 1 semaine', '+ 1 semana')}</button><button type="button" data-plus="14">${T('+ 2 semaines', '+ 2 semanas')}</button><button type="button" data-plus="30">${T('+ 1 mois', '+ 1 mes')}</button></div>
    <label><span>${T('Note', 'Nota')} <small>${T('facultatif (état du livre…)', 'opcional (estado del libro…)')}</small></span><textarea name="note" maxlength="300"></textarea></label>
    <p class="acces-msg" aria-live="polite"></p>
    <div class="boutons"><button class="btn b" type="submit">${T('Enregistrer', 'Guardar')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
  </form>
</dialog>`;
}

// Fiche du livre, en lecture seule ; la grande couverture arrive juste après
async function ouvrirFiche(l){
  if(!l) return;
  const e = etat(l), d = dispo(l), fen = document.getElementById('fen-fiche');
  const histo = prets.filter(x => x.livre === l.id).sort((a, b) => b.debut - a.debut);
  const ligne = (t, v) => v ? `<dt>${t}</dt><dd>${v}</dd>` : '';
  document.getElementById('fiche-contenu').innerHTML = `<div class="fiche" data-id="${l.id}">
    ${couv1(l)}
    <div class="fiche-info">
      <h2 id="fiche-titre">${esc(l.titre)}</h2>
      ${l.auteur ? `<span class="auteur">${esc(l.auteur)}</span>` : ''}
      <dl>${ligne(T('Type', 'Tipo'), esc(nomType(l.type)))}${ligne(T('Pages', 'Páginas'), l.pages ? esc(l.pages) : '')}${ligne(T('Âge conseillé', 'Edad recomendada'), esc(l.age))}
        ${ligne(T('Édition', 'Edición'), l.bilingue ? T('bilingue français / espagnol', 'bilingüe francés / español') : '')}
        ${ligne(T('Exemplaires', 'Ejemplares'), l.exemplaires > 1 ? `${l.exemplaires} (${T(`${d} disponible${d > 1 ? 's' : ''}`, `${d} disponible${d > 1 ? 's' : ''}`)})` : '')}
        ${ligne('ISBN', esc(l.isbn))}${ligne(T('Niveau', 'Nivel'), l.niveau ? `<span class="pill b">${esc(l.niveau)}</span>` : '')}${ligne(T('Pays', 'País'), esc(l.pays))}</dl>
      <div class="statut-fiche">${e.statut}</div>
      <div class="actions">${e.boutons}<button class="btn o clair petit" type="button" data-a="modifier">${T('Modifier', 'Editar')}</button></div>
    </div>
  </div>
  <div class="fiche-bloc"><h3>${T('Résumé', 'Resumen')}</h3>${l.resume ? `<p class="resume">${esc(l.resume)}</p>` : `<p class="muted">${T('Pas de résumé.', 'Sin resumen.')}</p>`}</div>
  <div class="fiche-bloc"><h3>${T('Prêts de ce livre', 'Préstamos de este libro')}</h3>${!histo.length ? `<p class="muted">${T('Jamais prêté pour l\'instant.', 'Todavía no se ha prestado.')}</p>`
    : `<ul class="historique">${histo.map(x => `<li><b>${esc(x.nom || x.eleve)}</b><span class="muted">${T('du', 'del')} ${jour(x.debut)} ${T('au', 'al')} ${jour(x.rendu || x.retour)}</span>${statutPret(x)}</li>`).join('')}</ul>`}</div>`;
  if(!fen.open) fen.showModal();
  if(l.couverture){
    const image = await grandeCouverture(l.id);
    const c = document.querySelector('#fiche-contenu .fiche[data-id="' + l.id + '"] > .couv');
    if(image && c) c.outerHTML = couv1(l, '', image);
  }
}

async function grandeCouverture(id){
  try { const d = await getDoc(doc(db, 'couvertures', id)); return d.exists() ? d.data().image : ''; }
  catch(err){ return ''; }
}

// Réduit une photo (JPEG) pour qu'elle tienne dans Firestore : largeur et hauteur maximales, poids maximal
async function reduire(fichier, [l, h, max], qualite){
  const img = await createImageBitmap(fichier);
  const r = Math.min(1, l / img.width, h / img.height);
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);  // fond blanc pour les images transparentes
  ctx.drawImage(img, 0, 0, c.width, c.height);
  let url = c.toDataURL('image/jpeg', qualite);
  while(url.length > max && qualite > .3){ qualite -= .1; url = c.toDataURL('image/jpeg', qualite); }
  if(url.length > max) throw new Error(T('image trop lourde', 'imagen demasiado pesada'));
  return url;
}

// --- Formulaire d'un livre ---
function formulaireLivre(){
  const fen = document.getElementById('fen-livre'), f = fen.querySelector('form'), msg = f.querySelector('.acces-msg');
  f.titre.addEventListener('input', apercu);
  document.getElementById('couv-photo').addEventListener('change', async e => {
    const fichier = e.target.files[0]; e.target.value = '';
    if(!fichier) return;
    const note = document.getElementById('couv-note');
    note.textContent = T('Préparation de la photo…', 'Preparando la foto…');
    try {
      couv = {etat: 'nouvelle', image: await reduire(fichier, GRANDE, .82), mini: await reduire(fichier, MINI, .75)};
      note.textContent = '';
    } catch(err){ note.textContent = T('Cette image n\'a pas pu être lue. Essayez une photo en JPEG ou en PNG.', 'No se pudo leer esta imagen. Prueba con una foto en JPEG o PNG.'); }
    apercu();
  });
  document.getElementById('couv-suppr').addEventListener('click', () => { couv = {etat: 'aucune'}; apercu(); });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const titre = f.titre.value.trim();
    if(!titre){ dire(msg, T('Le titre est obligatoire.', 'El título es obligatorio.')); f.titre.focus(); return; }
    const v = Object.fromEntries(CHAMPS.map(k => [k, f[k].value.trim()]));
    v.pages = parseInt(f.pages.value, 10) > 0 ? Math.min(parseInt(f.pages.value, 10), 5000) : null;
    // On ne descend pas sous le nombre d'exemplaires prêtés en ce moment
    v.exemplaires = Math.min(Math.max(parseInt(f.exemplaires.value, 10) || 1, enCours ? enCoursDe(enCours).length : 1, 1), 50);
    v.bilingue = f.bilingue.checked;
    v.modifie = serverTimestamp();
    if(couv.etat === 'nouvelle'){ v.miniature = couv.mini; v.couverture = true; }
    if(couv.etat === 'aucune'){ v.miniature = ''; v.couverture = false; }
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true; dire(msg, T('Enregistrement…', 'Guardando…'), true);
    try {
      let id = enCours && enCours.id;
      if(id) await updateDoc(doc(db, 'livres', id), v);
      else id = (await addDoc(collection(db, 'livres'), {miniature: '', couverture: false, ...v, ajoute: serverTimestamp()})).id;
      if(couv.etat === 'nouvelle') await setDoc(doc(db, 'couvertures', id), {image: couv.image});
      if(couv.etat === 'aucune' && enCours && enCours.couverture) await deleteDoc(doc(db, 'couvertures', id));
      fen.close();
      dire($('#msg-livres'), enCours ? T(`« ${titre} » est modifié.`, `«${titre}» fue modificado.`) : T(`« ${titre} » est ajouté à la bibliothèque.`, `«${titre}» se agregó a la biblioteca.`), true);
      await charger();
    } catch(err){ dire(msg, erreur(err)); }
    btn.disabled = false;
  });
}

function apercu(){
  const f = document.querySelector('#fen-livre form'), l = {id: enCours ? enCours.id : '', titre: f.titre.value || T('Sans couverture', 'Sin portada')};
  const image = couv.etat === 'nouvelle' ? couv.image : couv.etat === 'garder' && enCours ? (couv.image || enCours.miniature) : '';
  document.getElementById('couv-apercu').innerHTML = couv1(l, '', image);
  document.getElementById('couv-suppr').hidden = !image;
}

async function ouvrirLivre(l){
  const fen = document.getElementById('fen-livre'), f = fen.querySelector('form');
  enCours = l; couv = {etat: 'garder'};
  f.reset(); f.querySelector('.acces-msg').className = 'acces-msg'; f.querySelector('.acces-msg').textContent = '';
  document.getElementById('couv-note').textContent = '';
  document.getElementById('fen-livre-titre').textContent = l ? T('Modifier le livre', 'Editar el libro') : T('Ajouter un livre', 'Agregar un libro');
  if(l){
    for(const k of CHAMPS) f[k].value = l[k] || '';
    f.pages.value = l.pages || ''; f.exemplaires.value = l.exemplaires; f.bilingue.checked = !!l.bilingue;
  }
  apercu();
  fen.showModal(); f.titre.focus();
  if(l && l.couverture){  // la grande image remplace la miniature dès qu'elle arrive
    const image = await grandeCouverture(l.id);
    if(image && enCours === l && couv.etat === 'garder'){ couv.image = image; apercu(); }
  }
}

// --- Formulaire de prêt ---
function formulairePret(){
  const fen = document.getElementById('fen-pret'), f = fen.querySelector('form'), msg = f.querySelector('.acces-msg');
  fen.querySelectorAll('[data-sem]').forEach(b => b.addEventListener('click', () => { f.retour.value = iso(dans(7 * b.dataset.sem)); }));
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const email = f.eleve.value, retour = f.retour.value ? new Date(f.retour.value + 'T00:00') : null;
    if(!email){ dire(msg, T('Choisissez à qui prêter le livre.', 'Elige a quién prestar el libro.')); return; }
    if(!retour || retour < aujourdhui()){ dire(msg, T('Choisissez une date de retour à venir.', 'Elige una fecha de devolución futura.')); return; }
    const el = eleves.find(x => x.email === email), l = enCours, btn = f.querySelector('[type=submit]');
    btn.disabled = true; dire(msg, T('Enregistrement…', 'Guardando…'), true);
    try {
      await addDoc(collection(db, 'prets'), {livre: l.id, titre: l.titre, eleve: email, nom: el ? el.nom : email,
        debut: serverTimestamp(), retour, rendu: null, note: f.note.value.trim()});
      fen.close();
      dire($('#msg-livres'), T(`« ${l.titre} » est prêté à ${el ? el.nom : email} jusqu'au ${jour(retour)}.`, `«${l.titre}» se prestó a ${el ? el.nom : email} hasta el ${jour(retour)}.`), true);
      await charger();
    } catch(err){ dire(msg, erreur(err)); }
    btn.disabled = false;
  });
}

// --- Modifier un prêt : date de retour prévue et note ---
let pretEnCours = null;
function formulaireModifPret(){
  const fen = document.getElementById('fen-modif-pret'), f = fen.querySelector('form'), msg = f.querySelector('.acces-msg');
  // Raccourcis : à partir de la date affichée dans le champ
  fen.querySelectorAll('[data-plus]').forEach(b => b.addEventListener('click', () => {
    const d = f.retour.value ? new Date(f.retour.value + 'T00:00') : aujourdhui();
    d.setDate(d.getDate() + +b.dataset.plus); f.retour.value = iso(d);
  }));
  f.addEventListener('submit', async e => {
    e.preventDefault();
    // Prêt en cours : on change la date prévue. Prêt rendu : on corrige la date à laquelle le livre est revenu.
    const p = pretEnCours, champ = p.rendu ? f.rendu : f.retour, debut = new Date(p.debut); debut.setHours(0, 0, 0, 0);
    const date = champ.value ? new Date(champ.value + 'T00:00') : null;
    if(!date || date < debut){ dire(msg, T('Choisissez une date après la date du prêt.', 'Elige una fecha posterior a la del préstamo.')); return; }
    if(p.rendu && date > aujourdhui()){ dire(msg, T('Le livre ne peut pas être rendu à une date à venir.', 'El libro no puede devolverse en una fecha futura.')); return; }
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true; dire(msg, T('Enregistrement…', 'Guardando…'), true);
    try {
      await updateDoc(doc(db, 'prets', p.id), {[p.rendu ? 'rendu' : 'retour']: date, note: f.note.value.trim()});
      fen.close();
      dire($('#msg-prets'), p.rendu ? T(`Prêt de « ${p.titre} » modifié : rendu le ${jour(date)}.`, `Préstamo de «${p.titre}» modificado: devuelto el ${jour(date)}.`)
        : T(`Prêt de « ${p.titre} » modifié : retour prévu le ${jour(date)}.`, `Préstamo de «${p.titre}» modificado: devolución prevista el ${jour(date)}.`), true);
      await charger();
    } catch(err){ dire(msg, erreur(err)); }
    btn.disabled = false;
  });
}

function ouvrirModifPret(p){
  const fen = document.getElementById('fen-modif-pret'), f = fen.querySelector('form'), l = livres.find(x => x.id === p.livre);
  pretEnCours = p; f.reset();
  f.querySelector('.acces-msg').className = 'acces-msg'; f.querySelector('.acces-msg').textContent = '';
  f.retour.value = iso(p.retour); f.retour.min = iso(p.debut); f.note.value = p.note || '';
  if(p.rendu){ f.rendu.value = iso(p.rendu); f.rendu.min = iso(p.debut); f.rendu.max = iso(aujourdhui()); }
  fen.querySelectorAll('.si-cours').forEach(x => { x.hidden = !!p.rendu; });
  fen.querySelectorAll('.si-rendu').forEach(x => { x.hidden = !p.rendu; });
  document.getElementById('modif-livre').innerHTML = `${l ? couv1(l) : ''}<div><b class="titre-pret">${esc(p.titre)}</b><span class="muted">${T('prêté à', 'prestado a')} ${esc(p.nom || p.eleve)} ${T('le', 'el')} ${jour(p.debut)}${p.rendu ? `, ${T('rendu le', 'devuelto el')} ${jour(p.rendu)}` : ''}</span></div>`;
  fen.showModal(); (p.rendu ? f.rendu : f.retour).focus();
}

function ouvrirPret(l){
  const fen = document.getElementById('fen-pret'), f = fen.querySelector('form');
  enCours = l; f.reset();
  f.querySelector('.acces-msg').className = 'acces-msg'; f.querySelector('.acces-msg').textContent = '';
  f.retour.value = iso(dans(21)); f.retour.min = iso(aujourdhui());
  // Seuls les élèves dont l'accès est actif ; ceux qui ont déjà ce livre ne sont pas proposés
  const deja = enCoursDe(l).map(p => p.eleve);
  f.eleve.innerHTML = `<option value="">${T('Choisir dans la liste…', 'Elige de la lista…')}</option>`
    + eleves.filter(x => x.actif && !deja.includes(x.email)).map(x => `<option value="${esc(x.email)}">${esc(x.nom)}</option>`).join('');
  document.getElementById('pret-livre').innerHTML = `${couv1(l)}<div><b class="titre-pret">${esc(l.titre)}</b>${l.auteur ? `<span class="muted">${esc(l.auteur)}</span>` : ''}</div>`;
  fen.showModal();
}

// --- Boutons des tableaux et de la fiche ---
async function actions(e){
  const nom = e.target.closest('[data-eleve]');
  if(nom){  // nom d'un élève dans les prêts : on ne garde que les siens, rendus compris
    $('#f-eleve').value = nom.dataset.eleve; $('#f-prets').value = 'tous'; nbPrets = PAR_PAGE; afficherPrets(); onglet('prets');
    return;
  }
  const b = e.target.closest('button[data-a]'); if(!b) return;
  const l = livres.find(x => x.id === b.closest('[data-id]')?.dataset.id);
  const p = prets.find(x => x.id === b.dataset.p);
  const msg = b.closest('#prets') ? $('#msg-prets') : $('#msg-livres');
  const fiche = document.getElementById('fen-fiche'), dansFiche = fiche.contains(b);
  if(dansFiche && b.dataset.a !== 'rendu') fiche.close();
  try {
    switch(b.dataset.a){
      case 'fiche': ouvrirFiche(l); break;
      case 'preter': ouvrirPret(l); break;
      case 'modifier': ouvrirLivre(l); break;
      case 'suppr':
        if(enCoursDe(l).length){ dire(msg, T(`« ${l.titre} » est prêté en ce moment : attendez qu'il soit rendu pour le supprimer.`, `«${l.titre}» está prestado: espera a que lo devuelvan para eliminarlo.`)); break; }
        if(!confirm(T(`Supprimer « ${l.titre} » de la bibliothèque ? L'historique de ses prêts est gardé.`, `¿Eliminar «${l.titre}» de la biblioteca? Se conserva el historial de sus préstamos.`))) break;
        await deleteDoc(doc(db, 'livres', l.id));
        if(l.couverture) await deleteDoc(doc(db, 'couvertures', l.id));
        dire(msg, T(`« ${l.titre} » est supprimé.`, `«${l.titre}» fue eliminado.`), true);
        await charger(); break;
      case 'rendu': {
        b.disabled = true;
        await updateDoc(doc(db, 'prets', p.id), {rendu: serverTimestamp()});
        dire(msg, T(`« ${p.titre} » est rendu : il est de nouveau sur l'étagère.`, `«${p.titre}» fue devuelto: ya está de nuevo en el estante.`), true);
        await charger();
        if(dansFiche) ouvrirFiche(livres.find(x => x.id === p.livre));
        break;
      }
      case 'suppr-pret':  // efface le prêt et sa trace dans l'historique (erreur de saisie, prêt à oublier)
        if(!confirm(T(`Supprimer définitivement le prêt de « ${p.titre} » à ${p.nom || p.eleve} ? Il disparaîtra aussi de l'historique.${p.rendu ? '' : ' Le livre redeviendra disponible.'}`,
          `¿Eliminar definitivamente el préstamo de «${p.titre}» a ${p.nom || p.eleve}? También desaparecerá del historial.${p.rendu ? '' : ' El libro volverá a estar disponible.'}`))) break;
        b.disabled = true;
        await deleteDoc(doc(db, 'prets', p.id));
        dire(msg, T(`Le prêt de « ${p.titre} » à ${p.nom || p.eleve} est supprimé.`, `El préstamo de «${p.titre}» a ${p.nom || p.eleve} fue eliminado.`), true);
        await charger(); break;
      case 'modif-pret': ouvrirModifPret(p); break;
    }
  } catch(err){ dire(msg, erreur(err)); b.disabled = false; }
}
