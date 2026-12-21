// Page « Mes cours et agenda » : les élèves demandent un cours dans un calendrier, la prof gère son agenda.
// Deux vues sur la même page, selon le compte connecté :
//   - élève : ses prochains cours, un calendrier de créneaux (libres, indisponibles, les siens), l'historique (monterEleve()) ;
//   - administratrice : agenda en grille horaire (7 h – 22 h), demandes à traiter, disponibilités (monterAdmin()).
// L'élève ne voit jamais rien des autres élèves : il lit ses propres cours et, pour les autres, seulement des créneaux
// occupés sans nom (collection « creneaux »).
//
// Firestore (voir firestore.rules) :
//   agenda/reglages   plages (par jour de la semaine, 0 = dimanche : [{de, a, f}], f : 'visio' seulement ou 'tous'),
//                     fermes ([{du, au}] : jours fermés), delai (heures minimales avant un cours), semaines (calendrier)
//   agenda/notes      fermes : {« du_au » : pourquoi} (raisons des jours fermés, lues par la prof seulement)
//   cours/{id}        eleve (e-mail ; vide pour une personne sans compte, avec contact : sa fiche contacts), nom, date (« AAAA-MM-JJ », heure de Paris), h (« HH:MM »), d (30, 45 ou 60 min),
//                     f ('visio' ou 'pres'), trajet (temps bloqué avant et après, en présentiel), trajetAvant et trajetApres
//                     (minutes, choisies par la prof ; 30 sans ces champs, et toujours pour une demande d'élève), statut ('demande',
//                     'confirme', 'refuse', 'annule'), mot (facultatif), prix (au jour de la demande), quand (début, instant),
//                     cree, modifie, par ('eleve' ou 'admin'), annulePar ('eleve' ou 'admin', pour un cours annulé),
//                     serie (facultatif : même identifiant pour les cours ajoutés ensemble par « Répéter »)
//                     Prix : tarif en vigueur (TARIF), ou tarif personnel de l'élève (fiche eleves, champ tarif, voir admin.js),
//                     ou 0 pour un cours offert par la prof (le premier cours, par exemple) ; pour une personne sans compte,
//                     le prix convenu avec elle (prérempli avec son tarif).
//   contacts/{id}     personnes sans compte (cours réservés hors du site, lues par la prof seulement) : nom (le prénom suffit),
//                     format habituel, tarif (même forme que celui d'un élève). Leurs cours n'apparaissent que dans l'agenda
//                     de la prof ; les élèves voient seulement le créneau grisé.
// Format habituel (fiche eleves ou contacts, champ format : 'visio', 'pres' ou 'tous') : il préchoisit le format de la
// demande d'un élève et de la fenêtre d'ajout de la prof ; on peut toujours choisir l'autre.
//   creneaux/{id}     date, debut, fin (minutes depuis minuit, trajet compris) : le temps pris par un cours confirmé ou demandé,
//                     ou par une indisponibilité, sans rien d'autre ; même identifiant que le cours ou l'indisponibilité.
//                     Lu par les élèves pour griser les créneaux pris.
//   indispos/{id}     date, de, a, pourquoi : indisponibilités ponctuelles de la prof (lues par elle seule)
// Notification : à chaque demande ou annulation d'un élève, la page appelle le script Google Apps Script (NOTIFICATION),
// qui vérifie le jeton de connexion et le cours, puis écrit à contact@profenatalia.fr (voir _prive/apps-script/).
// Dans l'autre sens, quand la prof confirme ou refuse une demande, ajoute, déplace ou annule un cours d'un élève avec compte,
// la page appelle le même script (prevenirEleve, firebase.js), qui écrit à l'élève depuis contact@profenatalia.fr.
// Seulement si la case « Prévenir … par e-mail » de la fenêtre est cochée (d'office selon le champ avis de l'élève, caseAvis) ;
// Accepter / Refuser, sans fenêtre, suivent ce réglage.
// Les heures sont toujours celles de Paris, même pour un élève connecté depuis un autre pays.
import { quandPret } from './espace.js?v=2c978855';
import {
  db, T, ES, esc, erreur, doc, getDoc, getDocs, setDoc, updateDoc, collection, query, where, serverTimestamp, writeBatch,
  Timestamp, NOTIFICATION, TARIF, montant, prevenirEleve, avisEleve, caseAvis, sansEmail
} from './firebase.js?v=71f226f9';

const sec = document.getElementById('mes-cours');
const TRAJET = 30, PAS = 15;   // trajet par défaut (avant et après un cours en présentiel), pas des heures
const TRAJET_MAX = 120;
const DUREES = [30, 45, 60];
const H0 = 7 * 60, H1 = 22 * 60;     // grille de l'agenda : de 7 h à 22 h, 1 px par minute
const REGLAGES = {plages: {}, fermes: [], delai: 12, semaines: 8};
const MOBILE = matchMedia('(max-width:720px)');

let moi = null, reglages = {...REGLAGES}, notes = {fermes: {}};
let monTarif = null;   // vue de l'élève : son tarif personnel, s'il en a un
let cours = [], creneaux = [], indispos = [], eleves = [], contacts = [];

// --- Dates et heures (toujours celles de Paris) ---
const FUSEAU = 'Europe/Paris', LOC = ES ? 'es-CO' : 'fr-FR';
const fmtParis = new Intl.DateTimeFormat('en-GB', {timeZone: FUSEAU, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
const parties = ms => Object.fromEntries(fmtParis.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
// Maintenant à Paris : la date (« AAAA-MM-JJ »), les minutes depuis minuit et l'instant
function maintenant(){ const ms = Date.now(), p = parties(ms); return {ms, date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute}; }
// Instant (en millisecondes) d'une heure de Paris
function instant(date, minutes){
  const [y, m, d] = date.split('-').map(Number), essai = Date.UTC(y, m - 1, d, 0, minutes), p = parties(essai);
  return essai - (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - essai);
}
const jourUTC = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const ajouteJ = (s, n) => { const d = jourUTC(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const jds = s => jourUTC(s).getUTCDay();
const lundiDe = s => ajouteJ(s, -((jds(s) + 6) % 7));
const Maj = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const dateLongue = s => Maj(jourUTC(s).toLocaleDateString(LOC, {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'}));
const jourCourt = s => Maj(jourUTC(s).toLocaleDateString(LOC, {weekday: 'short', timeZone: 'UTC'}));
const mois = s => jourUTC(s).toLocaleDateString(LOC, {month: 'long', timeZone: 'UTC'});
// « 23 mars » / « 23 de marzo », « 5 janv. » / « 5 ene. », « mardi » / « martes »
const jourMois = s => jourUTC(s).toLocaleDateString(LOC, {day: 'numeric', month: 'long', timeZone: 'UTC'});
const jourCourtMois = s => jourUTC(s).toLocaleDateString(LOC, {day: 'numeric', month: 'short', timeZone: 'UTC'});
const nomDuJour = s => jourUTC(s).toLocaleDateString(LOC, {weekday: 'long', timeZone: 'UTC'});
function titreSemaine(l){
  const f = ajouteJ(l, 6), a = jourUTC(l).getUTCDate(), b = jourUTC(f).getUTCDate(), meme = mois(l) === mois(f);
  return ES ? (meme ? `Del ${a} al ${b} de ${mois(f)}` : `Del ${a} de ${mois(l)} al ${b} de ${mois(f)}`)
    : (meme ? `Du ${a} au ${b} ${mois(f)}` : `Du ${a} ${mois(l)} au ${b} ${mois(f)}`);
}
const min = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const hh = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
// « 17 h 30 » en français, « 17:30 » en espagnol
const heure = m => ES ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
const horaire = c => `${heure(min(c.h))} – ${heure(min(c.h) + c.d)}`;
// Un cours offert (prix 0) s'affiche « Offert »
// Prix ronds comme sur la page Tarifs (« 9 € », « 8,50 € ») ; un cours offert est écrit « Offert »
const euros = n => n === 0 ? T('Offert', 'Gratis') : montant(n);
// Tarif personnel d'un élève : il vaut tant que sa date de fin (facultative) n'est pas passée à la date du cours
// Date de fin d'un tarif : « 1er juillet 2027 », « 30 de junio de 2027 »
const dateFin = s => jourUTC(s).toLocaleDateString(LOC, {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).replace(/^1 /, ES ? '1 ' : '1er ');
const tarifCourt = (t, date) => !!t && (!t.fin || date <= t.fin);
const prixNormal = (d, f) => TARIF[d] + (f === 'pres' ? TARIF.dep : 0);
const prix = (d, f, t, date) => tarifCourt(t, date) ? t[d] + (f === 'pres' ? t.dep : 0) : prixNormal(d, f);
// Tarif personnel de l'élève d'un cours : le sien pour un élève, celui de la liste des élèves pour la prof
const tarifDe = email => moi && !moi.admin ? monTarif : (eleves.find(x => x.email === email) || {}).tarif || null;
const prixDe = c => prix(c.d, c.f, tarifDe(c.eleve), c.date);
const duree = d => d === 60 ? '1 h' : d + ' min';
const format = f => f === 'pres' ? T('en présentiel', 'en persona') : T('en visio', 'en línea');
const quoi = c => `${duree(c.d)} ${format(c.f)} · ${euros(c.prix ?? prixDe(c))}`;
const occupe = c => c.statut === 'confirme' || c.statut === 'demande';
// Trajet d'un cours en minutes, avant et après (0 sans trajet) ; temps pris par un cours, trajet compris
const trajetDe = c => c.trajet ? [c.trajetAvant ?? TRAJET, c.trajetApres ?? TRAJET] : [0, 0];
const bornes = c => { const [av, ap] = trajetDe(c); return [min(c.h) - av, min(c.h) + c.d + ap]; };
const ferme = s => (reglages.fermes || []).find(f => s >= f.du && s <= f.au);
const plagesDu = s => (reglages.plages || {})[jds(s)] || [];
const $ = s => document.querySelector(s);
function dire(el, t, ok){ el.textContent = t; el.className = 'acces-msg ' + (ok ? 'ok' : 'non'); }
const STATUTS = {
  confirme: [T('Confirmé', 'Confirmada'), 'oui'], demande: [T('En attente', 'Pendiente'), 'moyen'],
  refuse: [T('Refusé', 'Rechazada'), 'non'], annule: [T('Annulé', 'Cancelada'), 'gris'], fait: [T('Fait', 'Dictada'), 'gris']
};
const pastille = s => `<span class="note-score ${STATUTS[s][1]}">${STATUTS[s][0]}</span>`;
const fermer = `<button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button>`;

// Document d'un cours, prêt à enregistrer (les règles vérifient chaque champ)
// (trajetAvant, trajetApres : seulement pour un cours de la prof ; une demande d'élève bloque toujours TRAJET minutes)
// (contact : personne sans compte, avec son prix convenu ; serie : cours ajoutés ensemble par « Répéter »)
function docCours({eleve, contact, serie, nom, date, h, d, f, trajet, trajetAvant, trajetApres, statut, mot, par, prix: p}){
  return {eleve, ...(contact ? {contact} : {}), ...(serie ? {serie} : {}), nom, date, h, d, f, trajet: f === 'pres' && !!trajet,
    ...(trajetAvant !== undefined ? {trajetAvant, trajetApres} : {}), statut, mot: mot || '',
    prix: p ?? prix(d, f, tarifDe(eleve), date), quand: Timestamp.fromMillis(instant(date, min(h))), par};
}
const docCreneau = c => { const [debut, fin] = bornes(c); return {date: c.date, debut, fin}; };

async function lireReglages(){
  const r = await getDoc(doc(db, 'agenda', 'reglages'));
  reglages = r.exists() ? {...REGLAGES, ...r.data()} : {...REGLAGES};
  return r.exists();
}

quandPret(s => {
  if(!s){ sec.hidden = true; return; }
  moi = s;
  sec.hidden = false;
  document.addEventListener('click', e => { const b = e.target.closest('[data-fermer]'); if(b) b.closest('dialog').close(); });
  s.admin ? monterAdmin() : monterEleve();
});

// Onglets en interrupteur (comme la Bibliothèque) : liste de [identifiant du panneau, libellé] ; l'adresse garde l'onglet ouvert
function onglets(zone, liste, ouvert, change){
  const dessiner = () => {
    zone.innerHTML = liste.map(([id, lib]) => `<button class="onglet" type="button" role="tab" id="onglet-${id}" aria-controls="${id}"
      aria-selected="${ouvert === id}" tabindex="${ouvert === id ? 0 : -1}">${lib()}</button>`).join('');
    liste.forEach(([id]) => { $('#' + id).hidden = id !== ouvert; });
    history.replaceState(null, '', location.search + '#' + ouvert);
  };
  const choisir = id => { ouvert = id; dessiner(); change && change(id); };
  zone.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if(b) choisir(b.getAttribute('aria-controls')); });
  zone.addEventListener('keydown', e => {
    if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const i = liste.findIndex(x => x[0] === ouvert), n = liste.length;
    choisir(liste[(i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n][0]);
    $('#onglet-' + ouvert).focus();
  });
  dessiner();
  return dessiner;
}

// Prévient Profe Natalia par e-mail (demande ou annulation) : le script reçoit seulement le jeton de connexion
// et l'identifiant du cours, et écrit l'e-mail à partir de la base. Réponse ignorée : le cours est déjà enregistré.
async function notifier(id, action){
  if(!NOTIFICATION || !moi.user) return;
  try {
    const jeton = await moi.user.getIdToken();
    await fetch(NOTIFICATION, {method: 'POST', mode: 'no-cors', body: JSON.stringify({jeton, cours: id, action})});
  } catch(err){ console.warn(err); }
}

// =====================================================================================================
// Vue des élèves
// =====================================================================================================
// Par défaut : 1 h en visio
// (le format habituel de sa fiche, s'il en a un, est préchoisi à la première lecture)
let choix = {d: 60, f: 'visio'}, formatPose = false, semaineE = null, premiere = null, derniere = null, demandeEnCours = null, annulation = null;
let dessinerOngletsE = () => {};

async function monterEleve(){
  sec.querySelector('.wrap').innerHTML = `
    <h2 class="titre-chez-moi">${T('Vos prochains cours', 'Tus próximas clases')}</h2>
    <p class="acces-msg" id="msg-cours" aria-live="polite"></p>
    <div class="prochains" id="prochains"><p class="muted">${T('Chargement…', 'Cargando…')}</p></div>
    <div class="barre-onglets"><div class="onglets" role="tablist" aria-label="${T('Parties de la page', 'Partes de la página')}" id="onglets"></div></div>
    <div id="demander" class="panneau" role="tabpanel" aria-labelledby="onglet-demander">
      <div class="choix-cours">
        <div><span class="etiquette-champ" id="lib-duree">${T('Durée', 'Duración')}</span>
          <span class="onglets" role="radiogroup" aria-labelledby="lib-duree" id="c-duree">${DUREES.map(d => `<button class="onglet" type="button" role="radio" data-v="${d}">${duree(d)}</button>`).join('')}</span></div>
        <div><span class="etiquette-champ" id="lib-format">${T('Format', 'Modalidad')}</span>
          <span class="onglets" role="radiogroup" aria-labelledby="lib-format" id="c-format"><button class="onglet" type="button" role="radio" data-v="visio">${T('En visio', 'En línea')}</button><button class="onglet" type="button" role="radio" data-v="pres">${T('En présentiel', 'En persona')}</button></span></div>
        <p class="prix-choisi" id="prix-choisi" aria-live="polite"></p>
      </div>
      <div class="nav-semaine">
        <button class="btn o clair petit" type="button" id="sem-prec" aria-label="${T('Semaine précédente', 'Semana anterior')}">← <span class="mot">&nbsp;${T('Semaine précédente', 'Semana anterior')}</span></button>
        <h3 id="sem-titre" aria-live="polite"></h3>
        <button class="btn o clair petit" type="button" id="sem-suiv" aria-label="${T('Semaine suivante', 'Semana siguiente')}"><span class="mot">${T('Semaine suivante', 'Semana siguiente')}&nbsp;</span> →</button>
      </div>
      <div class="semaine" id="semaine"></div>
      <div class="legende" aria-hidden="true"><span><i></i>${T('Libre : cliquez pour demander', 'Libre: haz clic para pedirla')}</span><span><i class="pris"></i>${T('Indisponible', 'No disponible')}</span><span><i class="moi"></i>${T('Votre cours confirmé', 'Tu clase confirmada')}</span><span><i class="attente"></i>${T('Votre demande, pas encore confirmée', 'Tu solicitud, todavía sin confirmar')}</span></div>
      <p class="note" id="note-cal" style="margin-top:14px"></p>
    </div>
    <div id="historique" class="panneau" role="tabpanel" aria-labelledby="onglet-historique" hidden><div class="liste" id="liste-hist"></div></div>`;
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="fenetre" id="f-demande" aria-labelledby="f-demande-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><div class="eyebrow">Pedir una clase</div><h2 id="f-demande-titre">${T('Demander ce cours', 'Pedir esta clase')}</h2></div>${fermer}</div>
  <div class="resume-cours"><span class="quand" id="d-quand"></span><b id="d-heure"></b><span id="d-quoi"></span></div>
  <label>${T('Un mot pour moi', 'Un mensaje para mí')} <small>${T('(facultatif : ce que vous aimeriez travailler, par exemple)', '(opcional: lo que te gustaría trabajar, por ejemplo)')}</small><textarea id="d-mot" maxlength="300"></textarea></label>
  <p class="note">${T('Je vous confirme le cours ici, sur cette page. Vous pourrez annuler sans frais jusqu\'à 24 heures avant le cours.', 'Te confirmo la clase aquí, en esta página. Puedes cancelarla sin costo hasta 24 horas antes de la clase.')}</p>
  <p class="acces-msg" id="d-msg" aria-live="polite"></p>
  <div class="boutons"><button class="btn y" type="button" id="d-envoyer">${T('Envoyer la demande', 'Enviar la solicitud')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
</form>
</dialog>
<dialog class="fenetre" id="f-annuler" aria-labelledby="f-annuler-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><h2 id="f-annuler-titre"></h2></div>${fermer}</div>
  <div class="resume-cours"><span class="quand" id="x-quand"></span><b id="x-heure"></b><span id="x-quoi"></span></div>
  <p>${T('Je suis prévenue par e-mail, et le créneau redevient libre.', 'Me llega un aviso por correo y el horario vuelve a quedar libre.')}</p>
  <p class="acces-msg" id="x-msg" aria-live="polite"></p>
  <div class="boutons"><button class="btn y" type="button" id="x-ok">${T('Oui, annuler', 'Sí, cancelar')}</button><button class="lien" type="button" data-fermer id="x-garder"></button></div>
</form>
</dialog>`);
  dessinerOngletsE = onglets($('#onglets'), [
    ['demander', () => T('Demander un cours', 'Pedir una clase')],
    ['historique', () => `${T('Historique', 'Historial')} <span class="compte-onglet">${historique().length}</span>`]
  ], location.hash === '#historique' ? 'historique' : 'demander');
  $('#c-duree').addEventListener('click', e => { const b = e.target.closest('.onglet'); if(b){ choix.d = +b.dataset.v; afficherChoix(); } });
  $('#c-format').addEventListener('click', e => { const b = e.target.closest('.onglet'); if(b){ choix.f = b.dataset.v; afficherChoix(); } });
  $('#sem-prec').addEventListener('click', () => { semaineE = ajouteJ(semaineE, -7); afficherSemaine(); });
  $('#sem-suiv').addEventListener('click', () => { semaineE = ajouteJ(semaineE, 7); afficherSemaine(); });
  $('#d-envoyer').addEventListener('click', envoyerDemande);
  $('#x-ok').addEventListener('click', annulerCours);
  await chargerEleve();
}

async function chargerEleve(){
  try {
    await lireReglages();
    const auj = maintenant().date;
    premiere = lundiDe(auj);
    derniere = ajouteJ(premiere, 7 * (Math.max(1, reglages.semaines) - 1));
    if(!semaineE) semaineE = premiere;
    const [c, o, f] = await Promise.all([
      getDocs(query(collection(db, 'cours'), where('eleve', '==', moi.email))),
      getDocs(query(collection(db, 'creneaux'), where('date', '>=', premiere), where('date', '<=', ajouteJ(derniere, 6)))),
      getDoc(doc(db, 'eleves', moi.email))]);
    cours = c.docs.map(x => ({id: x.id, ...x.data()}));
    // Sa fiche : son tarif personnel, s'il en a un (convenu avec la prof, voir admin.js), et son format habituel
    const fiche = f.exists() ? f.data() : {};
    monTarif = fiche.tarif || null;
    if(!formatPose){ formatPose = true; if(fiche.format === 'pres') choix.f = 'pres'; }
    creneaux = o.docs.map(x => ({id: x.id, ...x.data()}));
  } catch(err){ $('#prochains').innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; return; }
  // Déplacement : celui de son tarif personnel, s'il en a un
  const dep = tarifCourt(monTarif, maintenant().date) ? monTarif.dep : TARIF.dep, depTxt = montant(dep);
  $('#note-cal').textContent = T(`Un cours se demande au moins ${reglages.delai} heures à l'avance ; le calendrier montre les ${reglages.semaines} semaines à venir. Heure de Paris (France métropolitaine). En présentiel, autour de Lyon : ${dep ? `${depTxt} de déplacement en plus` : 'pas de frais de déplacement'}.`,
    `Una clase se pide con al menos ${reglages.delai} horas de anticipación; el calendario muestra las próximas ${reglages.semaines} semanas. Hora de París (Francia metropolitana). En persona, cerca de Lyon: ${dep ? `${depTxt} más por el desplazamiento` : 'sin gastos de desplazamiento'}.`);
  afficherProchains();
  afficherChoix();
  afficherHistorique();
  dessinerOngletsE();
}

// Créneaux d'un jour pour la durée et le format choisis : libres, pris (sans dire par qui) ou à l'élève
function creneauxDuJour(s){
  if(ferme(s)) return null;
  const n = maintenant(), limite = n.ms + reglages.delai * 3600e3;
  const miens = cours.filter(c => c.date === s && occupe(c));
  const pris = creneaux.filter(x => x.date === s);
  const tp = choix.f === 'pres' ? TRAJET : 0;  // en présentiel, il faut aussi la place du trajet
  const liste = [];
  for(const p of plagesDu(s)){
    if(choix.f === 'pres' && p.f === 'visio') continue;
    for(let m = min(p.de); m + choix.d <= min(p.a); m += PAS){
      if(liste.some(x => x.m === m)) continue;
      const mien = miens.find(c => min(c.h) === m);
      if(mien){ liste.push({m, etat: 'moi', cours: mien}); continue; }
      if(instant(s, m) < limite) continue;
      const occ = pris.some(x => m - tp < x.fin && x.debut < m + choix.d + tp);
      liste.push({m, etat: occ ? 'pris' : 'libre'});
    }
  }
  // Un cours de l'élève hors des plages proposées (ajouté par la prof) s'affiche quand même
  miens.filter(c => !liste.some(x => x.cours === c)).forEach(c => liste.push({m: min(c.h), etat: 'moi', cours: c}));
  return liste.sort((a, b) => a.m - b.m);
}

function afficherChoix(){
  for(const [id, cle] of [['c-duree', 'd'], ['c-format', 'f']])
    document.querySelectorAll(`#${id} .onglet`).forEach(b => {
      const on = String(choix[cle]) === b.dataset.v;
      b.setAttribute('aria-checked', on); b.setAttribute('aria-selected', on);
    });
  // Tarif personnel plus bas que le tarif normal : le prix normal barré, puis le sien, avec « Votre tarif préférentiel » ;
  // plus haut (ou égal) : seulement le sien, avec « Votre tarif » (le prix normal barré serait trompeur).
  // Puis sa date de fin, s'il en a une.
  const auj = maintenant().date, perso = tarifCourt(monTarif, auj);
  const p = prix(choix.d, choix.f, monTarif, auj), n = prixNormal(choix.d, choix.f);
  $('#prix-choisi').innerHTML = `${duree(choix.d)} ${format(choix.f)} : `.replace(' :', ES ? ':' : ' :')
    + (perso && p < n ? `<del><span class="sr-only">${T('Prix normal :', 'Precio normal:')} </span>${euros(n)}</del> <span class="sr-only">${T('votre prix :', 'tu precio:')} </span>` : '')
    + `<b>${euros(p)}</b>${perso ? `<span class="etiq">${p < n ? T('Votre tarif préférentiel', 'Tu tarifa preferencial') : T('Votre tarif', 'Tu tarifa')}</span>` : ''}`
    + (perso && monTarif.fin ? ` <span class="fin-tarif">${T('jusqu\'au', 'hasta el')} ${dateFin(monTarif.fin)}</span>` : '');
  afficherSemaine();
}

function afficherSemaine(){
  const box = $('#semaine');
  $('#sem-titre').textContent = titreSemaine(semaineE);
  $('#sem-prec').disabled = semaineE <= premiere;
  $('#sem-suiv').disabled = semaineE >= derniere;
  const auj = maintenant().date;
  let html = '';
  for(let i = 0; i < 7; i++){
    const s = ajouteJ(semaineE, i), nom = `<div class="jour-nom" aria-label="${esc(dateLongue(s))}">${esc(jourCourt(s))}<span>${jourUTC(s).getUTCDate()}</span></div>`;
    if(s < auj){ html += `<div class="jour passe">${nom}<p class="rien">${T('Passé', 'Pasado')}</p></div>`; continue; }
    const liste = creneauxDuJour(s);
    let zone;
    if(liste === null) zone = `<p class="rien">${T('Fermé', 'Cerrado')}</p>`;
    else if(!liste.length) zone = `<p class="rien">${T('Pas de créneau', 'Sin horarios')}</p>`;
    else zone = liste.map(c => {
      const lib = `${dateLongue(s)}, ${heure(c.m)}`;
      if(c.etat === 'libre') return `<button class="creneau" type="button" data-jour="${s}" data-m="${c.m}" aria-label="${esc(lib)}, ${T('libre', 'libre')}">${heure(c.m)}</button>`;
      if(c.etat === 'pris') return `<span class="creneau pris" aria-label="${esc(lib)}, ${T('indisponible', 'no disponible')}">${heure(c.m)}</span>`;
      const att = c.cours.statut === 'demande';
      return `<span class="creneau moi${att ? ' attente' : ''}" aria-label="${esc(lib)}, ${att ? T('votre demande, en attente', 'tu solicitud, pendiente') : T('votre cours', 'tu clase')}">${heure(c.m)}<small>${att ? T('demandé', 'solicitada') : T('votre cours', 'tu clase')}</small></span>`;
    }).join('');
    html += `<div class="jour">${nom}<div class="creneaux">${zone}</div></div>`;
  }
  box.innerHTML = html;
  box.querySelectorAll('button.creneau').forEach(b => b.addEventListener('click', () => ouvrirDemande(b.dataset.jour, +b.dataset.m)));
}

function ouvrirDemande(s, m){
  demandeEnCours = {date: s, h: hh(m), d: choix.d, f: choix.f};
  $('#d-quand').textContent = dateLongue(s);
  $('#d-heure').textContent = horaire(demandeEnCours);
  $('#d-quoi').textContent = quoi(demandeEnCours);
  $('#d-mot').value = '';
  $('#d-msg').textContent = ''; $('#d-msg').className = 'acces-msg';
  $('#d-envoyer').disabled = false;
  $('#f-demande').showModal();
}

// Enregistre la demande : le cours (statut « demande ») et son créneau pris, en une seule écriture ;
// juste avant, on relit les créneaux du jour, au cas où un autre élève aurait pris celui-ci entre-temps.
async function envoyerDemande(){
  const b = $('#d-envoyer'), msg = $('#d-msg'), c = demandeEnCours;
  b.disabled = true;
  try {
    const jour = await getDocs(query(collection(db, 'creneaux'), where('date', '==', c.date)));
    const tp = c.f === 'pres' ? TRAJET : 0, m = min(c.h);
    if(jour.docs.some(x => { const o = x.data(); return m - tp < o.fin && o.debut < m + c.d + tp; })){
      creneaux = creneaux.filter(x => x.date !== c.date).concat(jour.docs.map(x => ({id: x.id, ...x.data()})));
      afficherSemaine();
      dire(msg, T('Ce créneau vient d\'être pris : choisissez-en un autre.', 'Este horario acaba de ser tomado: elige otro.'));
      return;
    }
    const ref = doc(collection(db, 'cours'));
    const data = {...docCours({...c, eleve: moi.email, nom: moi.nom || '', trajet: c.f === 'pres', statut: 'demande',
      mot: $('#d-mot').value.trim().slice(0, 300), par: 'eleve'}), cree: serverTimestamp()};
    const lot = writeBatch(db);
    lot.set(ref, data);
    lot.set(doc(db, 'creneaux', ref.id), docCreneau(data));
    await lot.commit();
    notifier(ref.id, 'demande');
    $('#f-demande').close();
    dire($('#msg-cours'), T(`Demande envoyée pour le ${dateLongue(c.date).toLowerCase()} à ${heure(m)} : je vous la confirme ici.`,
      `Solicitud enviada para el ${dateLongue(c.date).toLowerCase()} a las ${heure(m)}: te la confirmo aquí.`), true);
    await chargerEleve();
  } catch(err){ dire(msg, erreur(err)); }
  finally { b.disabled = false; }
}

// Prochains cours : confirmés ou demandés, pas encore commencés
function afficherProchains(){
  const n = maintenant().ms;
  const liste = cours.filter(c => occupe(c) && c.quand.toMillis() > n).sort((a, b) => a.quand.toMillis() - b.quand.toMillis());
  const box = $('#prochains');
  if(!liste.length){ box.innerHTML = `<p class="muted">${T('Aucun cours prévu pour l\'instant : choisissez un créneau ci-dessous.', 'No tienes clases programadas por ahora: elige un horario aquí abajo.')}</p>`; return; }
  box.innerHTML = liste.map(c => {
    const plus24 = c.quand.toMillis() - n >= 24 * 3600e3, att = c.statut === 'demande';
    return `<div class="card carte-cours" data-id="${esc(c.id)}">
      <span class="quand">${esc(dateLongue(c.date))}</span><span class="heure-cours">${horaire(c)}</span><span class="quoi">${esc(quoi(c))}</span>
      <div class="actions">${pastille(c.statut)}${att || plus24 ? `<button class="lien" type="button" data-annuler>${att ? T('Annuler la demande', 'Cancelar la solicitud') : T('Annuler le cours', 'Cancelar la clase')}</button>` : ''}</div>
      ${!att && !plus24 ? `<p class="note">${T('Moins de 24 heures avant le cours : pour l\'annuler, <a href="contact.html">contactez-moi</a>.', 'Faltan menos de 24 horas para la clase: para cancelarla, <a href="contact.html">escríbeme</a>.')}</p>` : ''}
    </div>`;
  }).join('');
  box.querySelectorAll('[data-annuler]').forEach(b => b.addEventListener('click', () => {
    annulation = cours.find(c => c.id === b.closest('[data-id]').dataset.id);
    const att = annulation.statut === 'demande';
    $('#f-annuler-titre').textContent = att ? T('Annuler cette demande ?', '¿Cancelar esta solicitud?') : T('Annuler ce cours ?', '¿Cancelar esta clase?');
    $('#x-garder').textContent = att ? T('Garder la demande', 'Mantener la solicitud') : T('Garder le cours', 'Mantener la clase');
    $('#x-quand').textContent = dateLongue(annulation.date);
    $('#x-heure').textContent = horaire(annulation);
    $('#x-quoi').textContent = quoi(annulation);
    $('#x-msg').textContent = ''; $('#x-msg').className = 'acces-msg';
    $('#f-annuler').showModal();
  }));
}

// Annulation par l'élève : le cours passe à « annulé » et son créneau est libéré, en une seule écriture
// (les règles refusent l'annulation d'un cours confirmé à moins de 24 heures)
async function annulerCours(){
  const c = annulation, b = $('#x-ok');
  b.disabled = true;
  try {
    const lot = writeBatch(db);
    lot.update(doc(db, 'cours', c.id), {statut: 'annule', annulePar: 'eleve', modifie: serverTimestamp()});
    lot.delete(doc(db, 'creneaux', c.id));
    await lot.commit();
    notifier(c.id, 'annulation');
    $('#f-annuler').close();
    dire($('#msg-cours'), c.statut === 'demande' ? T('Votre demande est annulée.', 'Tu solicitud fue cancelada.') : T('Votre cours est annulé.', 'Tu clase fue cancelada.'), true);
    await chargerEleve();
  } catch(err){ dire($('#x-msg'), erreur(err)); }
  finally { b.disabled = false; }
}

// Historique : cours passés, annulés ou refusés, du plus récent au plus ancien
function historique(){
  const n = maintenant().ms;
  return cours.filter(c => !occupe(c) || c.quand.toMillis() <= n).sort((a, b) => b.quand.toMillis() - a.quand.toMillis());
}
function afficherHistorique(){
  const liste = historique(), zone = $('#liste-hist');
  if(!liste.length){ zone.innerHTML = `<div class="card vide"><p>${T('Vos cours passés apparaîtront ici.', 'Tus clases pasadas aparecerán aquí.')}</p></div>`; return; }
  zone.innerHTML = `<div class="tab-wrap" style="margin-top:24px"><table class="tab"><thead><tr><th>${T('Date', 'Fecha')}</th><th>${T('Horaire', 'Horario')}</th><th>${T('Cours', 'Clase')}</th><th>${T('Prix', 'Precio')}</th><th>${T('Statut', 'Estado')}</th></tr></thead><tbody>
    ${liste.map(c => `<tr><td class="date">${esc(dateLongue(c.date))}</td><td>${horaire(c)}</td><td>${duree(c.d)} ${format(c.f)}</td><td>${euros(c.prix ?? prixDe(c))}</td><td>${pastille(c.statut === 'confirme' ? 'fait' : c.statut)}</td></tr>`).join('')}
  </tbody></table></div>`;
}

// =====================================================================================================
// Vue de l'administratrice
// =====================================================================================================
let semaineA = null, jourA = 0, dessinerOngletsA = () => {}, enCours = null, modifie = null, plageEnCours = null;

async function monterAdmin(){
  sec.querySelector('.wrap').innerHTML = `
    <div class="lv stats" id="chiffres"></div>
    <div class="barre-onglets">
      <div class="onglets" role="tablist" aria-label="${T('Parties de la page', 'Partes de la página')}" id="onglets"></div>
      <button class="btn b" type="button" id="ajouter-cours">${T('+ Ajouter un cours ou une indisponibilité', '+ Agregar una clase o un bloqueo')}</button>
    </div>
    <p class="acces-msg" id="msg-admin" aria-live="polite"></p>
    <div id="agenda" class="panneau" role="tabpanel" aria-labelledby="onglet-agenda">
      <div class="nav-semaine">
        <button class="btn o clair petit" type="button" id="a-prec" aria-label="${T('Semaine précédente', 'Semana anterior')}">← <span class="mot">&nbsp;${T('Semaine précédente', 'Semana anterior')}</span></button>
        <h3 id="a-titre" aria-live="polite"></h3>
        <button class="btn o clair petit" type="button" id="a-suiv" aria-label="${T('Semaine suivante', 'Semana siguiente')}"><span class="mot">${T('Semaine suivante', 'Semana siguiente')}&nbsp;</span> →</button>
      </div>
      <div class="jours-mobile" id="a-jours" role="group" aria-label="${T('Jour affiché', 'Día que se muestra')}"></div>
      <div class="grille" id="grille"><p class="muted" style="padding:20px">${T('Chargement…', 'Cargando…')}</p></div>
      <div class="legende" aria-hidden="true"><span><i class="moi"></i>${T('Cours confirmé', 'Clase confirmada')}</span><span><i class="sans-compte"></i>${T('Cours sans compte', 'Clase sin cuenta')}</span><span><i class="dem"></i>${T('Demande à traiter', 'Solicitud por responder')}</span><span><i class="indispo"></i>${T('Indisponible', 'No disponible')}</span><span><i class="trajet"></i>${T('Trajet (présentiel)', 'Desplazamiento (en persona)')}</span><span><i class="dispo"></i>${T('Plage proposée aux élèves', 'Horario ofrecido a los estudiantes')}</span><span><b class="serie">↻</b> ${T('Cours répété', 'Clase repetida')}</span></div>
      <p class="note" style="margin-top:8px">${T('Cliquez dans le calendrier, à l\'heure voulue, pour ajouter un cours ou une indisponibilité.', 'Haz clic en el calendario, a la hora que quieras, para agregar una clase o un bloqueo.')}</p>
    </div>
    <div id="demandes" class="panneau" role="tabpanel" aria-labelledby="onglet-demandes" hidden><div class="liste" id="liste-demandes"></div></div>
    <div id="disponibilites" class="panneau" role="tabpanel" aria-labelledby="onglet-disponibilites" hidden>
      <div class="card bloc-dispo">
        <div class="acces-barre"><h3>${T('Chaque semaine', 'Cada semana')}</h3><button class="btn b petit" type="button" id="aj-plage">${T('+ Ajouter une plage', '+ Agregar un horario')}</button></div>
        <p class="note">${T('Les élèves voient des débuts de cours toutes les 15 minutes dans ces plages. « Visio seulement » : la plage n\'apparaît pas pour un cours en présentiel.', 'Los estudiantes ven inicios de clase cada 15 minutos en estos horarios. «Solo en línea»: el horario no aparece para una clase en persona.')}</p>
        <ul class="plages" id="plages"></ul>
      </div>
      <div class="card bloc-dispo">
        <div class="acces-barre"><h3>${T('Jours fermés', 'Días cerrados')}</h3><button class="btn b petit" type="button" id="aj-ferme">${T('+ Fermer des jours', '+ Cerrar días')}</button></div>
        <p class="note">${T('Vacances, jour férié, empêchement : ces jours-là, aucun créneau n\'est proposé. Les cours déjà confirmés ne sont pas annulés.', 'Vacaciones, festivo, imprevisto: esos días no se ofrece ningún horario. Las clases ya confirmadas no se cancelan.')}</p>
        <ul class="plages" id="fermes"></ul>
      </div>
      <div class="card bloc-dispo">
        <h3>${T('Réglages', 'Ajustes')}</h3>
        <div class="reglages">
          <label>${T('Délai minimal avant un cours', 'Anticipación mínima para una clase')}<select id="r-delai">${[6, 12, 24, 48].map(n => `<option value="${n}">${n} ${T('heures', 'horas')}</option>`).join('')}</select></label>
          <label>${T('Le calendrier montre', 'El calendario muestra')}<select id="r-semaines">${[4, 8, 12].map(n => `<option value="${n}">${n} ${T('semaines', 'semanas')}</option>`).join('')}</select></label>
        </div>
        <p class="acces-msg" id="msg-reglages" aria-live="polite"></p>
      </div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', fenetresAdmin());
  dessinerOngletsA = onglets($('#onglets'), [
    ['agenda', () => T('Agenda', 'Agenda')],
    ['demandes', () => { const n = cours.filter(c => c.statut === 'demande').length; return `${T('Demandes', 'Solicitudes')} <span class="compte-onglet jaune">${n}</span>`; }],
    ['disponibilites', () => T('Disponibilités', 'Disponibilidad')]
  ], ['demandes', 'disponibilites'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'agenda');
  const auj = maintenant().date;
  semaineA = lundiDe(auj); jourA = (jds(auj) + 6) % 7;
  $('#a-prec').addEventListener('click', () => { semaineA = ajouteJ(semaineA, -7); jourA = 0; afficherAgenda(); });
  $('#a-suiv').addEventListener('click', () => { semaineA = ajouteJ(semaineA, 7); jourA = 0; afficherAgenda(); });
  MOBILE.addEventListener('change', afficherAgenda);
  $('#ajouter-cours').addEventListener('click', () => ouvrirAjout());
  $('#aj-plage').addEventListener('click', () => ouvrirPlage(null));
  $('#aj-ferme').addEventListener('click', () => { const f = $('#f-ferme'); f.querySelector('#fe-du').value = f.querySelector('#fe-au').value = ''; f.querySelector('#fe-pourquoi').value = ''; $('#fe-msg').textContent = ''; f.showModal(); });
  $('#r-delai').addEventListener('change', () => sauverReglages({delai: +$('#r-delai').value}, $('#msg-reglages')));
  $('#r-semaines').addEventListener('change', () => sauverReglages({semaines: +$('#r-semaines').value}, $('#msg-reglages')));
  brancherFenetres();
  await chargerAdmin(true);
}

async function chargerAdmin(debut = false){
  try {
    // Première visite : les réglages par défaut sont enregistrés (les règles en ont besoin pour les demandes des élèves)
    if(!(await lireReglages())) await setDoc(doc(db, 'agenda', 'reglages'), reglages);
    const lire = async nom => (await getDocs(collection(db, nom))).docs.map(d => ({id: d.id, ...d.data()}));
    const [c, i, n, e, k] = await Promise.all([lire('cours'), lire('indispos'), getDoc(doc(db, 'agenda', 'notes')),
      debut ? lire('eleves') : null, debut ? lire('contacts') : null]);
    cours = c; indispos = i;
    notes = n.exists() ? {fermes: {}, ...n.data()} : {fermes: {}};
    if(e) eleves = e.filter(x => x.actif).map(x => ({email: x.id, nom: x.nom || x.id, tarif: x.tarif || null, format: x.format || 'tous', avis: x.avis}))
      .sort((a, b) => a.nom.localeCompare(b.nom));
    if(k) contacts = k.map(x => ({id: x.id, nom: x.nom || '', tarif: x.tarif || null, format: x.format || 'tous'})).sort((a, b) => a.nom.localeCompare(b.nom));
    if(e || k) remplirEleves();
  } catch(err){ $('#grille').innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; return; }
  $('#r-delai').value = String(reglages.delai);
  $('#r-semaines').value = String(reglages.semaines);
  toutAdmin();
}

function toutAdmin(){ afficherChiffres(); afficherAgenda(); afficherDemandes(); afficherDispos(); dessinerOngletsA(); }

function afficherChiffres(){
  const l = lundiDe(maintenant().date), f = ajouteJ(l, 6);
  const semaine = cours.filter(c => c.statut === 'confirme' && c.date >= l && c.date <= f);
  const m = semaine.reduce((t, c) => t + c.d, 0), attente = cours.filter(c => c.statut === 'demande').length;
  $('#chiffres').innerHTML = [[T('Demandes', 'Solicitudes'), attente, T('en attente de réponse', 'por responder')],
    [T('Cette semaine', 'Esta semana'), semaine.length, T('cours confirmés', 'clases confirmadas')],
    [T('Heures', 'Horas'), `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 : ''}`, T('de cours cette semaine', 'de clase esta semana')]]
    .map(([t, v, s]) => `<div class="card"><small>${t}</small><strong>${v}</strong><span>${s}</span></div>`).join('');
}

// --- Agenda : grille de 7 h à 22 h ; sur téléphone, un seul jour (jourA, de 0 = lundi à 6) ---
const placer = (debutMin, finMin) => `top:${debutMin - H0}px;height:${finMin - debutMin - 2}px`;
const taille = d => d <= 30 ? ' court' : d < 60 ? ' moyen' : '';
function afficherAgenda(){
  if(!semaineA) return;
  $('#a-titre').textContent = titreSemaine(semaineA);
  const n = maintenant(), jours = [...Array(7)].map((_, i) => ajouteJ(semaineA, i)), vus = MOBILE.matches ? [jours[jourA]] : jours;
  $('#a-jours').innerHTML = jours.map((s, i) => `<button type="button" class="${ferme(s) ? 'ferme' : ''}" aria-pressed="${i === jourA}" aria-label="${esc(dateLongue(s))}" data-i="${i}">${esc(jourCourt(s))}<span>${jourUTC(s).getUTCDate()}</span></button>`).join('');
  $('#a-jours').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { jourA = +b.dataset.i; afficherAgenda(); }));
  let tete = '<div></div>', cols = '';
  for(const s of vus){
    tete += `<div class="${s === n.date ? 'auj' : s < n.date ? 'passe' : ''}">${esc(jourCourt(s))}<span>${jourUTC(s).getUTCDate()}</span></div>`;
    const fe = ferme(s);
    let c = '';
    if(fe) c += `<p class="g-ferme">${T('Fermé', 'Cerrado')}${notes.fermes[fe.du + '_' + fe.au] ? ' · ' + esc(notes.fermes[fe.du + '_' + fe.au]) : ''}</p>`;
    else plagesDu(s).forEach(p => { c += `<div class="g-dispo" style="${placer(min(p.de), min(p.a) + 2)}">${p.f === 'visio' ? `<small>${T('visio seulement', 'solo en línea')}</small>` : ''}</div>`; });
    if(s <= n.date) c += `<div class="g-passe" style="height:${s < n.date ? H1 - H0 : Math.max(0, n.min - H0)}px"></div>`;
    if(s === n.date && n.min > H0 && n.min < H1) c += `<div class="g-maintenant" style="top:${n.min - H0}px"></div>`;
    cours.filter(x => x.date === s && occupe(x)).forEach(x => {
      const a = min(x.h), b = a + x.d, fait = x.quand.toMillis() < n.ms;
      const [av, ap] = trajetDe(x);
      [[a - av, a], [b, b + ap]].filter(([u, v]) => v > u).forEach(([u, v]) => { c += `<div class="evt trajet" style="${placer(u, v)}">${T('Trajet', 'Trayecto')}</div>`; });
      const dem = x.statut === 'demande';
      c += `<button type="button" class="evt ${dem ? 'dem' : 'cours'}${x.eleve ? '' : ' sans-compte'}${fait ? ' fait' : ''}${taille(x.d)}" style="${placer(a, b)}" data-cours="${esc(x.id)}"><b>${horaire(x)}${x.serie ? ` <span class="serie" aria-label="${T('cours répété', 'clase repetida')}">↻</span>` : ''}</b><span>${esc(x.nom || x.eleve)}</span><span>${dem ? T('Demande · ', 'Solicitud · ') : ''}${duree(x.d)} ${format(x.f)}</span></button>`;
    });
    indispos.filter(x => x.date === s).forEach(x => {
      c += `<button type="button" class="evt indispo${taille(min(x.a) - min(x.de))}" style="${placer(min(x.de), min(x.a))}" data-indispo="${esc(x.id)}"><b>${heure(min(x.de))} – ${heure(min(x.a))}</b><span>${esc(x.pourquoi || T('Indisponible', 'No disponible'))}</span></button>`;
    });
    if(!fe) c += '<div class="g-fantome"></div>';
    cols += `<div class="g-col${fe ? ' ferme' : ''}" data-date="${s}">${c}</div>`;
  }
  let heures = '';
  for(let h = 8; h < 22; h++) heures += `<span style="top:${h * 60 - H0}px">${heure(h * 60)}</span>`;
  const g = $('#grille');
  g.style.setProperty('--n', vus.length);
  g.innerHTML = `<div class="g-tete">${tete}</div><div class="g-corps"><div class="g-heures">${heures}</div>${cols}</div>`;
  g.querySelectorAll('[data-cours]').forEach(b => b.addEventListener('click', () => ficheCours(cours.find(x => x.id === b.dataset.cours))));
  g.querySelectorAll('[data-indispo]').forEach(b => b.addEventListener('click', () => ficheIndispo(indispos.find(x => x.id === b.dataset.indispo))));
  // Clic sur un espace vide : ajout à ce quart d'heure (pas dans le passé, ni un jour fermé)
  g.querySelectorAll('.g-col:not(.ferme)').forEach(col => {
    const s = col.dataset.date, f = col.querySelector('.g-fantome');
    const quart = e => Math.min(H0 + Math.floor((e.clientY - col.getBoundingClientRect().top) / PAS) * PAS, H1 - 60);
    const possible = m => instant(s, m) >= maintenant().ms;
    col.addEventListener('mousemove', e => {
      const m = quart(e), ok = possible(m) && !e.target.closest('.evt');
      f.classList.toggle('vu', ok); col.style.cursor = ok ? 'cell' : 'default';
      f.style.top = (m - H0) + 'px'; f.textContent = '+ ' + heure(m);
    });
    col.addEventListener('click', e => { if(e.target.closest('.evt')) return; const m = quart(e); if(possible(m)) ouvrirAjout({date: s, de: hh(m), a: hh(m + 60)}); });
  });
}

// Cours dont l'heure est passée
const dejaFait = c => c.quand.toMillis() < maintenant().ms;
// Fiche d'un cours (ou d'une demande) depuis l'agenda
function ficheCours(c){
  if(!c) return;
  const fait = dejaFait(c), dem = c.statut === 'demande';
  // Un cours déjà fait se corrige encore (durée, format, prix, heure), mais ne s'annule plus
  const modif = [c.serie ? T('Modifier ce cours', 'Modificar esta clase') : T('Modifier', 'Modificar'), 'btn b petit', () => ouvrirAjout({cours: c})];
  const boutons = dem ? [[T('Accepter', 'Aceptar'), 'btn y', () => repondre(c, 'confirme')], [T('Refuser', 'Rechazar'), 'lien', () => repondre(c, 'refuse')]]
    : fait ? [modif] : [modif, [T('Annuler le cours', 'Cancelar la clase'), 'lien rouge', () => confirmerAnnulation(c)]];
  fiche(dem ? T('Demande', 'Solicitud') : fait ? T('Cours fait', 'Clase dictada') : T('Cours confirmé', 'Clase confirmada'), c.nom || c.eleve, c.date, horaire(c),
    quoi(c) + texteTrajet(c), c.mot ? `« ${c.mot} »` : '', boutons, {sansCompte: !c.eleve, serie: texteSerie(c)});
}
// Cours d'une série encore prévus (confirmés ou demandés), du premier au dernier
const serieDe = c => c.serie ? cours.filter(x => x.serie === c.serie && occupe(x)).sort((a, b) => a.quand.toMillis() - b.quand.toMillis()) : [];
// « ↻ Chaque mardi jusqu'au 23 mars : 10 cours, dont 9 à venir. » (un mardi sur deux : écart de deux semaines)
function texteSerie(c){
  const l = serieDe(c);
  if(!l.length) return '';
  if(l.length === 1) return T('↻ Dernier cours de sa série.', '↻ Última clase de su serie.');
  const n = maintenant().ms, avenir = l.filter(x => x.quand.toMillis() > n).length, fin = l[l.length - 1].date;
  const ecarts = l.slice(1).map((x, i) => (jourUTC(x.date) - jourUTC(l[i].date)) / 864e5).filter(e => e > 0);
  const deux = ecarts.length && Math.min(...ecarts) >= 14, j = nomDuJour(c.date);
  const rythme = deux ? T(`Un ${j} sur deux`, `Cada dos ${j}`) : T(`Chaque ${j}`, `Cada ${j}`);
  return T(`↻ ${rythme} jusqu'au ${jourMois(fin)} : ${l.length} cours${avenir ? `, dont ${avenir} à venir` : ''}.`,
    `↻ ${rythme} hasta el ${jourMois(fin)}: ${l.length} clases${avenir ? `, ${avenir} por venir` : ''}.`);
}
function ficheIndispo(x){
  if(!x) return;
  fiche(T('Indisponibilité', 'Bloqueo'), T('Indisponible', 'No disponible'), x.date, `${heure(min(x.de))} – ${heure(min(x.a))}`,
    x.pourquoi || T('Les élèves voient ces créneaux grisés.', 'Los estudiantes ven estos horarios en gris.'), '',
    [[T('Supprimer', 'Eliminar'), 'lien rouge', () => supprimerIndispo(x)]]);
}
function fiche(sur, titre, s, heureTxt, quoiTxt, mot, boutons, {sansCompte = false, serie = ''} = {}){
  $('#ff-sur').textContent = sur; $('#ff-titre').textContent = titre;
  $('#ff-etiq').hidden = !sansCompte;
  $('#ff-serie').textContent = serie; $('#ff-serie').hidden = !serie;
  $('#ff-quand').textContent = dateLongue(s); $('#ff-heure').textContent = heureTxt; $('#ff-quoi').textContent = quoiTxt;
  $('#ff-mot').textContent = mot;
  const zone = $('#ff-boutons'); zone.innerHTML = '';
  boutons.forEach(([t, cls, action]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t;
    b.addEventListener('click', () => { $('#f-fiche').close(); action(); });
    zone.append(b);
  });
  $('#f-fiche').showModal();
}

// Un cours ou une indisponibilité qui chevauche ce créneau (pour prévenir la prof)
const conflit = c => { const [a, b] = bornes(c);
  return cours.some(o => o.id !== c.id && o.statut === 'confirme' && o.date === c.date && (([u, v]) => a < v && u < b)(bornes(o)))
    || indispos.some(x => x.date === c.date && a < min(x.a) && min(x.de) < b); };

// Accepter (le créneau reste pris) ou refuser (le créneau est libéré) une demande
async function repondre(c, statut){
  try {
    const lot = writeBatch(db);
    lot.update(doc(db, 'cours', c.id), {statut, modifie: serverTimestamp()});
    if(statut !== 'confirme') lot.delete(doc(db, 'creneaux', c.id));
    await lot.commit();
    c.statut = statut;
    const texte = statut === 'confirme'
      ? T(`Cours confirmé pour ${c.nom}. Il apparaît maintenant dans ses cours.`, `Clase confirmada para ${c.nom}. Ya aparece en sus clases.`)
      : T(`Demande de ${c.nom} refusée : ${c.nom} le voit dans son historique.`, `Solicitud de ${c.nom} rechazada: aparece en su historial.`);
    dire($('#msg-admin'), texte, true);
    toutAdmin();
    // Accepter / Refuser n'ont pas de fenêtre : l'e-mail suit le réglage de l'élève (Administration, menu « Compte ▾ »)
    const avis = avisDe(c.eleve);
    if(c.eleve && avis !== false) await prevenir(texte, {cours: [c.id], action: statut}, c.nom);
    else if(c.eleve) dire($('#msg-admin'), texte + sansEmail(c.nom, avis), true);
  } catch(err){ dire($('#msg-admin'), erreur(err)); }
}
// Réglage des e-mails automatiques d'un élève (false : coupés ; élève qui n'est plus actif : inconnu)
const avisDe = email => (eleves.find(x => x.email === email) || {}).avis;
// E-mail à l'élève, après l'enregistrement : la prof lit le message, puis s'il est parti
async function prevenir(texte, corps, nom){
  dire($('#msg-admin'), texte + T(' Envoi de l\'e-mail…', ' Enviando el correo…'), true);
  const parti = await prevenirEleve(corps);
  dire($('#msg-admin'), texte + avisEleve(parti, nom), parti);
}

// Cours suivants de la même série, encore prévus
const suivants = c => serieDe(c).filter(x => x.quand.toMillis() > c.quand.toMillis());
function confirmerAnnulation(c){
  enCours = c;
  $('#aa-quand').textContent = `${c.nom || c.eleve}, ${dateLongue(c.date).toLowerCase()}`;
  $('#aa-heure').textContent = horaire(c);
  $('#aa-quoi').textContent = quoi(c);
  const l = suivants(c), fin = l.length ? l[l.length - 1].date : '';
  $('#aa-serie').hidden = !l.length;
  $('#aa-seul').checked = true;
  $('#aa-tous-txt').innerHTML = l.length === 1
    ? T(`Ce cours et le suivant<small>le ${esc(jourMois(fin))}</small>`, `Esta clase y la siguiente<small>el ${esc(jourMois(fin))}</small>`)
    : T(`Ce cours et les ${l.length} suivants<small>jusqu'au ${esc(jourMois(fin))}</small>`, `Esta clase y las ${l.length} siguientes<small>hasta el ${esc(jourMois(fin))}</small>`);
  // Sans compte, la personne ne voit rien : c'est à la prof de la prévenir
  $('#aa-avis-lib').hidden = !c.eleve;
  if(c.eleve) caseAvis($('#aa-avis'), $('#aa-avis-txt'), c.nom, avisDe(c.eleve));
  $('#aa-texte').textContent = c.eleve
    ? T('L\'élève verra « Annulé » dans ses cours. Pensez à lui proposer un report (CGV, article 7).', 'El estudiante verá «Cancelada» en sus clases. Recuerda proponerle otra fecha (CGV, artículo 7).')
    : T(`Pensez à prévenir ${c.nom} : sans compte, rien ne s'affiche de son côté.`, `Recuerda avisarle a ${c.nom}: sin cuenta, no ve nada de su lado.`);
  $('#f-annuler-admin').showModal();
}
async function annulerAdmin(){
  const c = enCours, liste = [c, ...($('#aa-tous').checked ? suivants(c) : [])];
  try {
    const lot = writeBatch(db);
    liste.forEach(x => {
      lot.update(doc(db, 'cours', x.id), {statut: 'annule', annulePar: 'admin', modifie: serverTimestamp()});
      lot.delete(doc(db, 'creneaux', x.id));
    });
    await lot.commit();
    liste.forEach(x => { x.statut = 'annule'; });
    $('#f-annuler-admin').close();
    const texte = liste.length > 1
      ? T(`${liste.length} cours de ${c.nom} annulés.`, `${liste.length} clases de ${c.nom} canceladas.`)
      : T(`Cours de ${c.nom} annulé.`, `Clase de ${c.nom} cancelada.`);
    // Sans compte, pas d'adresse : la prof prévient elle-même la personne (avec compte : message de prevenir)
    if(!c.eleve) dire($('#msg-admin'), texte + T(` Pensez à prévenir ${c.nom}.`, ` Recuerda avisarle a ${c.nom}.`), true);
    toutAdmin();
    if(c.eleve && $('#aa-avis').checked) await prevenir(texte, {cours: liste.map(x => x.id), action: 'annule'}, c.nom);
    else if(c.eleve) dire($('#msg-admin'), texte + sansEmail(c.nom, avisDe(c.eleve)), true);
  } catch(err){ dire($('#msg-admin'), erreur(err)); }
}

async function supprimerIndispo(x){
  try {
    const lot = writeBatch(db);
    lot.delete(doc(db, 'indispos', x.id));
    lot.delete(doc(db, 'creneaux', x.id));
    await lot.commit();
    indispos = indispos.filter(y => y !== x);
    toutAdmin();
  } catch(err){ dire($('#msg-admin'), erreur(err)); }
}

// --- Demandes à traiter ---
function afficherDemandes(){
  const liste = cours.filter(c => c.statut === 'demande').sort((a, b) => a.quand.toMillis() - b.quand.toMillis());
  const zone = $('#liste-demandes');
  if(!liste.length){ zone.innerHTML = `<div class="card vide"><p>${T('Aucune demande en attente.', 'No hay solicitudes pendientes.')}</p></div>`; return; }
  zone.innerHTML = `<div class="tab-wrap" style="margin-top:24px"><table class="tab"><thead><tr><th>${T('Élève', 'Estudiante')}</th><th>${T('Cours demandé', 'Clase solicitada')}</th><th>${T('Détail', 'Detalle')}</th><th>${T('Message', 'Mensaje')}</th><th>${T('Réponse', 'Respuesta')}</th></tr></thead><tbody>
    ${liste.map(c => `<tr data-id="${esc(c.id)}">
      <td><span class="nom">${esc(c.nom || c.eleve)}</span>${c.cree && c.cree.toDate ? `<span class="page">${T('Demandé le', 'Solicitada el')} ${esc(c.cree.toDate().toLocaleDateString(LOC, {day: 'numeric', month: 'long'}))}</span>` : ''}</td>
      <td><span class="titre">${esc(dateLongue(c.date))}</span><span class="page">${horaire(c)}</span>${conflit(c) ? `<span class="conflit">${T('Un autre cours ou une indisponibilité est déjà prévu à cette heure', 'Ya hay otra clase o un bloqueo a esta hora')}</span>` : ''}</td>
      <td>${esc(quoi(c))}</td>
      <td class="${c.mot ? '' : 'muted'}">${c.mot ? esc(c.mot) : '—'}</td>
      <td><div class="actions"><button class="btn y petit" type="button" data-r="confirme">${T('Accepter', 'Aceptar')}</button><button class="lien" type="button" data-r="refuse">${T('Refuser', 'Rechazar')}</button></div></td>
    </tr>`).join('')}</tbody></table></div>`;
  zone.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => repondre(cours.find(c => c.id === b.closest('tr').dataset.id), b.dataset.r)));
}

// --- Disponibilités : plages de chaque semaine, jours fermés, réglages ---
const ORDRE = [1, 2, 3, 4, 5, 6, 0];
// Période de jours fermés : « 24 – 25 décembre », « 31 décembre – 1 janvier » (« 24 – 25 de diciembre »), ou le jour seul
const periode = (du, au) => du === au ? dateLongue(du)
  : `${jourUTC(du).getUTCDate()}${mois(du) === mois(au) ? '' : (ES ? ' de ' : ' ') + mois(du)} – ${jourUTC(au).getUTCDate()}${ES ? ' de ' : ' '}${mois(au)}`;
const nomJour = j => Maj(new Date(Date.UTC(2026, 0, 4 + j)).toLocaleDateString(LOC, {weekday: 'long', timeZone: 'UTC'}));  // 4 janvier 2026 : un dimanche
function afficherDispos(){
  $('#plages').innerHTML = ORDRE.map(j => { const p = (reglages.plages || {})[j] || [];
    return `<li><span class="j">${nomJour(j)}</span><span class="h">${p.length ? p.map((x, i) => `<button type="button" class="etiq" data-j="${j}" data-i="${i}" aria-label="${T('Modifier la plage', 'Modificar el horario')} ${heure(min(x.de))} – ${heure(min(x.a))}">${heure(min(x.de))} – ${heure(min(x.a))}${x.f === 'visio' ? ' · ' + T('visio seulement', 'solo en línea') : ''}</button>`).join('') : `<span class="muted">${T('Pas de cours', 'Sin clases')}</span>`}</span><span></span></li>`; }).join('');
  $('#plages').querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => ouvrirPlage({j: +b.dataset.j, i: +b.dataset.i})));
  const fermes = [...(reglages.fermes || [])].sort((a, b) => a.du.localeCompare(b.du));
  $('#fermes').innerHTML = fermes.length ? fermes.map(f => `<li><span class="j">${esc(periode(f.du, f.au))}</span>
    <span class="muted">${esc(notes.fermes[f.du + '_' + f.au] || '')}</span><button class="lien" type="button" data-du="${esc(f.du)}" data-au="${esc(f.au)}">${T('Supprimer', 'Eliminar')}</button></li>`).join('')
    : `<li><span class="muted">${T('Aucun jour fermé.', 'Ningún día cerrado.')}</span></li>`;
  $('#fermes').querySelectorAll('[data-du]').forEach(b => b.addEventListener('click', () => supprimerFerme(b.dataset.du, b.dataset.au)));
}

async function sauverReglages(changement, msg){
  try {
    await updateDoc(doc(db, 'agenda', 'reglages'), changement);
    Object.assign(reglages, changement);
    if(msg) dire(msg, T('Enregistré.', 'Guardado.'), true);
    toutAdmin();
    return true;
  } catch(err){ if(msg) dire(msg, erreur(err)); return false; }
}

function ouvrirPlage(qui){
  plageEnCours = qui;
  const p = qui ? reglages.plages[qui.j][qui.i] : {de: '17:00', a: '20:00', f: 'tous'};
  $('#pl-titre').textContent = qui ? T('Modifier la plage', 'Modificar el horario') : T('Ajouter une plage', 'Agregar un horario');
  $('#pl-jour').value = String(qui ? qui.j : 1); $('#pl-jour').disabled = !!qui;
  $('#pl-de').value = p.de; $('#pl-a').value = p.a; $('#pl-f').value = p.f;
  $('#pl-suppr').hidden = !qui;
  $('#pl-msg').textContent = ''; $('#pl-msg').className = 'acces-msg';
  $('#f-plage').showModal();
}
async function sauverPlage(supprimer = false){
  const j = +$('#pl-jour').value, de = $('#pl-de').value, a = $('#pl-a').value, f = $('#pl-f').value;
  if(!supprimer && (!de || !a || min(de) >= min(a) || min(de) % PAS || min(a) % PAS)){ dire($('#pl-msg'), T('L\'heure de fin doit être après l\'heure de début, au quart d\'heure.', 'La hora de fin debe ser posterior a la de inicio, en cuartos de hora.')); return; }
  const plages = JSON.parse(JSON.stringify(reglages.plages || {}));
  const liste = plages[j] || [];
  if(plageEnCours) liste.splice(plageEnCours.i, 1);
  if(!supprimer) liste.push({de, a, f});
  liste.sort((x, y) => min(x.de) - min(y.de));
  if(liste.length) plages[j] = liste; else delete plages[j];
  if(await sauverReglages({plages}, $('#pl-msg'))) $('#f-plage').close();
}

async function ajouterFerme(){
  const du = $('#fe-du').value, au = $('#fe-au').value || du, pourquoi = $('#fe-pourquoi').value.trim().slice(0, 80);
  if(!du || au < du){ dire($('#fe-msg'), T('Choisissez le premier et le dernier jour.', 'Elige el primer y el último día.')); return; }
  try {
    if(pourquoi){ await setDoc(doc(db, 'agenda', 'notes'), {fermes: {...notes.fermes, [du + '_' + au]: pourquoi}}); notes.fermes[du + '_' + au] = pourquoi; }
    if(await sauverReglages({fermes: [...(reglages.fermes || []), {du, au}]}, $('#fe-msg'))) $('#f-ferme').close();
  } catch(err){ dire($('#fe-msg'), erreur(err)); }
}
async function supprimerFerme(du, au){
  await sauverReglages({fermes: (reglages.fermes || []).filter(f => !(f.du === du && f.au === au))}, $('#msg-reglages'));
  if(notes.fermes[du + '_' + au]){
    delete notes.fermes[du + '_' + au];
    try { await setDoc(doc(db, 'agenda', 'notes'), {fermes: notes.fermes}); } catch(err){ console.warn(err); }
  }
}

// --- Fenêtre « Ajouter un cours ou une indisponibilité » (aussi pour modifier un cours) ---
function typeAjout(t){
  const f = $('#f-cours');
  f.classList.toggle('indispo', t === 'indispo');
  f.querySelectorAll('#a-type .onglet').forEach(b => { b.setAttribute('aria-checked', b.dataset.v === t); b.setAttribute('aria-selected', b.dataset.v === t); });
  $('#a-de-lib').textContent = t === 'indispo' ? T('De', 'Desde') : T('Heure de début', 'Hora de inicio');
  expliqueAjout();
  serieAjout();
}
function expliqueAjout(){
  const f = $('#f-cours');
  $('#a-explique').textContent = f.classList.contains('indispo')
    ? T('Un rendez-vous, un empêchement : ces créneaux sont grisés pour les élèves, sans la raison.', 'Una cita, un imprevisto: estos horarios aparecen en gris para los estudiantes, sin el motivo.')
    : f.classList.contains('sans-compte')
      ? T('Pour une personne qui n\'a pas de compte sur le site : ses cours sont seulement dans votre agenda, et les élèves voient ces créneaux grisés.', 'Para una persona que no tiene cuenta en el sitio: sus clases están solo en tu agenda, y los estudiantes ven esos horarios en gris.')
      : T('Pour un cours réservé par WhatsApp, par téléphone ou par e-mail : le créneau devient indisponible pour les autres élèves, et l\'élève le voit dans ses cours.', 'Para una clase reservada por WhatsApp, por teléfono o por correo: el horario deja de estar disponible para los demás estudiantes, y el estudiante la ve en sus clases.');
}

// --- Élève du cours : un élève du site, une personne sans compte (« c:<identifiant> »), ou une nouvelle personne sans compte
function remplirEleves(){
  const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`, avant = $('#a-eleve').value;
  $('#a-eleve').innerHTML = (eleves.length ? `<optgroup label="${T('Avec un compte', 'Con cuenta')}">${eleves.map(x => opt(x.email, x.nom)).join('')}</optgroup>` : '')
    + (contacts.length ? `<optgroup label="${T('Sans compte', 'Sin cuenta')}">${contacts.map(x => opt('c:' + x.id, x.nom)).join('')}</optgroup>` : '')
    + opt('nouveau', T('+ Ajouter une personne sans compte', '+ Agregar una persona sin cuenta'));
  if([...$('#a-eleve').options].some(o => o.value === avant)) $('#a-eleve').value = avant;
}
// La personne choisie : {eleve (e-mail, '' sans compte), contact, nom, format, tarif, fiche, nouveau}
function choisi(){
  const v = $('#a-eleve').value, autre = {nom: modifie ? modifie.nom : '', tarif: null, format: 'tous'};
  if(v === 'nouveau') return {nouveau: true, eleve: '', nom: $('#a-prenom').value.trim(), format: 'tous', tarif: null};
  if(v.startsWith('c:')){
    const k = contacts.find(x => x.id === v.slice(2)) || {...autre, id: v.slice(2)};
    return {eleve: '', contact: k.id, nom: k.nom, format: k.format, tarif: k.tarif, fiche: k};
  }
  return {...autre, ...eleves.find(x => x.email === v), eleve: v};
}
// Le cours tel que la fenêtre le décrit (pour les prix et les dates de la série)
const coursFormulaire = () => ({id: modifie ? modifie.id : '', date: $('#a-date').value, h: $('#a-de').value, d: +$('#a-duree').value,
  f: $('#a-format').value, trajet: $('#a-format').value === 'pres' && $('#a-trajet').checked,
  trajetAvant: +$('#a-avant').value || 0, trajetApres: +$('#a-apres').value || 0});
// Un autre élève choisi : son format habituel est préchoisi (nouveau cours seulement ; « les deux » : en visio), puis le prix
function eleveAjout(prechoisir){
  const q = choisi(), f = $('#f-cours');
  f.classList.toggle('sans-compte', q.eleve === '');
  f.classList.toggle('nouveau', !!q.nouveau);
  if(prechoisir && !modifie){ $('#a-format').value = q.format === 'pres' ? 'pres' : 'visio'; formatAjout(); }
  // E-mail à l'élève : pour des cours ajoutés, ou un cours confirmé qui change (rien pour une demande en attente,
  // ni pour la correction d'un cours déjà fait)
  $('#a-avis-lib').hidden = !q.eleve || (!!modifie && (modifie.statut !== 'confirme' || dejaFait(modifie)));
  if(q.eleve) caseAvis($('#a-avis'), $('#a-avis-txt'), q.nom, q.avis,
    modifie ? T('si le jour, l\'heure, la durée ou le format changent', 'si cambian el día, la hora, la duración o la modalidad') : '');
  prixAjout(true);
  expliqueAjout();
}
// Prix d'un cours sans compte : prérempli avec le tarif de la personne (le tarif normal la première fois), puis libre ;
// il suit la durée et le format tant que la prof ne l'a pas changé à la main
let prixTouche = false;
function prixAjout(depart){
  const q = choisi();
  if(depart) prixTouche = false;
  if(q.eleve === '' && !prixTouche){
    const c = coursFormulaire();
    $('#a-prix').value = String(depart && modifie && !modifie.eleve ? modifie.prix : prix(c.d, c.f, q.tarif, c.date || maintenant().date));
  }
  garderAjout();
}
function lirePrix(){
  const t = String($('#a-prix').value).replace(',', '.').trim(), v = Math.round(Number(t) * 100) / 100;
  return t !== '' && Number.isFinite(v) && v >= 0 && v <= 100 ? v : null;
}
// Un prix différent de son tarif : une case (cochée d'office) propose d'en faire son tarif personnel pour cette durée
function garderAjout(){
  const q = choisi(), c = coursFormulaire(), p = lirePrix(), jour = c.date || maintenant().date;
  const base = tarifCourt(q.tarif, jour) ? q.tarif : TARIF;
  const montrer = q.eleve === '' && p !== null && p !== prix(c.d, c.f, q.tarif, jour) && (c.f !== 'pres' || p >= base.dep);
  $('#a-garder-lib').hidden = !montrer;
  if(!montrer) return;
  const qui = esc(q.nom || T('cette personne', 'esta persona')), n = montant(prixNormal(c.d, c.f));
  const par = {30: T('les 30 min', 'los 30 min'), 45: T('les 45 min', 'los 45 min'), 60: T('l\'heure', 'la hora')}[c.d];
  $('#a-garder-txt').innerHTML = T(`Garder ${montant(p)} ${par} ${format(c.f)} comme tarif personnel de ${qui} <small>(tarif normal : ${n})</small>`,
    `Guardar ${montant(p)} ${par} ${format(c.f)} como tarifa personal de ${qui} <small>(tarifa normal: ${n})</small>`);
}
// Tarif d'une personne sans compte, avec le prix convenu pour cette durée (en présentiel : le prix moins le déplacement)
function tarifAvec(t, d, f, p, date){
  const base = tarifCourt(t, date) ? t : {...TARIF, fin: ''};
  const r = {30: base[30], 45: base[45], 60: base[60], dep: base.dep, fin: base.fin || ''};
  r[d] = f === 'pres' ? Math.round((p - base.dep) * 100) / 100 : p;
  return r;
}

// --- Répéter : une série de cours, chaque semaine ou toutes les deux semaines, pendant 6 mois au plus ---
const SERIE_MAX = 183;
const choixDates = new Map();   // dates cochées ou décochées à la main dans l'aperçu
function datesSerie(){
  const pas = +$('#a-repeter').value, debut = $('#a-date').value, fin = $('#a-jusqua').value;
  if(!debut) return [];
  if(!pas || !fin || fin < debut) return [debut];
  const l = [], limite = ajouteJ(debut, SERIE_MAX);
  for(let s = debut; s <= fin && s <= limite; s = ajouteJ(s, pas)) l.push(s);
  return l;
}
// Ce qui gêne un cours ce jour-là : jour fermé, autre cours (confirmé ou demandé), indisponibilité ('' : rien)
function probleme(c){
  const fe = ferme(c.date);
  if(fe){ const pq = notes.fermes[fe.du + '_' + fe.au]; return T(`jour fermé${pq ? ` (${pq})` : ''}`, `día cerrado${pq ? ` (${pq})` : ''}`); }
  const [a, b] = bornes(c);
  const o = cours.find(x => x.id !== c.id && occupe(x) && x.date === c.date && (([u, v]) => a < v && u < b)(bornes(x)));
  if(o) return T(`croise le cours de ${o.nom || o.eleve} (${horaire(o)})`, `se cruza con la clase de ${o.nom || o.eleve} (${horaire(o)})`);
  const i = indispos.find(x => x.date === c.date && a < min(x.a) && min(x.de) < b);
  return i ? T(`croise une indisponibilité (${heure(min(i.de))} – ${heure(min(i.a))})`, `se cruza con un bloqueo (${heure(min(i.de))} – ${heure(min(i.a))})`) : '';
}
// Aperçu de la série : une pastille par date ; celles qui posent problème sont décochées et en rouge, avec la raison
// (la prof peut les recocher)
function serieAjout(){
  const f = $('#f-cours'), pas = +$('#a-repeter').value, debut = $('#a-date').value;
  const serie = !modifie && pas > 0 && !f.classList.contains('indispo');
  f.classList.toggle('serie', serie);
  if(debut){ $('#a-jusqua').min = debut; $('#a-jusqua').max = ajouteJ(debut, SERIE_MAX); }
  if(serie && debut && !$('#a-jusqua').value) $('#a-jusqua').value = ajouteJ(debut, 7 * 11);
  if(!serie){ $('#a-ok').textContent = T('Enregistrer', 'Guardar'); $('#a-apercu').innerHTML = ''; return; }
  const base = coursFormulaire(), dates = datesSerie();
  const l = dates.map(s => { const pb = probleme({...base, date: s}); return {s, pb, coche: choixDates.has(s) ? choixDates.get(s) : !pb}; });
  const n = l.filter(x => x.coche).length, h = heure(min(base.h || '00:00')), j = nomDuJour(debut), fin = dates[dates.length - 1];
  const rythme = pas === 14 ? T(`Un ${j} sur deux`, `Cada dos ${j}`) : T(`Chaque ${j}`, `Cada ${j}`);
  $('#a-apercu').innerHTML = `<span class="titre-serie">${esc(T(`${rythme} à ${h}, du ${jourMois(debut)} au ${jourMois(fin)}`, `${rythme} a las ${h}, del ${jourMois(debut)} al ${jourMois(fin)}`))}</span>
    <div class="dates-serie">${l.map(x => `<label class="puce-date${x.pb ? ' probleme' : ''}"><input type="checkbox" data-date="${x.s}"${x.coche ? ' checked' : ''}> ${esc(jourCourtMois(x.s))}</label>`).join('')}</div>
    ${l.some(x => x.pb) ? `<ul class="conflit">${l.filter(x => x.pb).map(x => `<li>${esc(jourCourtMois(x.s))}${ES ? ':' : ' :'} ${esc(x.pb)}</li>`).join('')}</ul>` : ''}
    <b class="total">${n === 0 ? T('Aucune date cochée.', 'Ninguna fecha marcada.') : n === 1 ? T('1 cours sera ajouté.', 'Se agregará 1 clase.') : T(`${n} cours seront ajoutés.`, `Se agregarán ${n} clases.`)}</b>`;
  $('#a-ok').textContent = n > 1 ? T(`Enregistrer les ${n} cours`, `Guardar las ${n} clases`) : T('Enregistrer', 'Guardar');
}
const datesCochees = () => $('#f-cours').classList.contains('serie')
  ? [...$('#a-apercu').querySelectorAll('input[data-date]:checked')].map(i => i.dataset.date) : [$('#a-date').value];
const formatAjout = () => $('#f-cours').classList.toggle('pres', $('#a-format').value === 'pres');
// Les durées du trajet ne comptent que si la case est cochée
const trajetAjout = () => { ['#a-avant', '#a-apres'].forEach(id => { $(id).disabled = !$('#a-trajet').checked; }); };
// Fiche d'un cours : « 30 min de trajet bloquées avant et après », ou « Trajet bloqué : 45 min avant, 15 min après »
function texteTrajet(c){
  const [av, ap] = trajetDe(c);
  if(!av && !ap) return '';
  if(av === ap) return T(` · ${av} min de trajet bloquées avant et après`, ` · ${av} min de trayecto bloqueadas antes y después`);
  return T(` · Trajet bloqué : ${av} min avant, ${ap} min après`, ` · Trayecto bloqueado: ${av} min antes, ${ap} min después`);
}
function ouvrirAjout({date, de, a, cours: c} = {}){
  modifie = c || null;
  const n = maintenant();
  $('#a-date').value = c ? c.date : date || ajouteJ(n.date, 1);
  $('#a-de').value = c ? c.h : de || '17:00';
  $('#a-a').value = a || hh(min($('#a-de').value) + 60);
  if(c){
    // (élève qui n'est plus dans la liste des élèves actifs : on l'ajoute pour l'afficher)
    const v = c.eleve || 'c:' + c.contact;
    if(![...$('#a-eleve').options].some(o => o.value === v)) $('#a-eleve').insertAdjacentHTML('beforeend', `<option value="${esc(v)}">${esc(c.nom || c.eleve)}</option>`);
    $('#a-eleve').value = v; $('#a-duree').value = String(c.d); $('#a-format').value = c.f;
  }
  $('#a-prenom').value = '';
  $('#a-repeter').value = '0'; $('#a-jusqua').value = ''; choixDates.clear();
  $('#a-garder').checked = true;
  $('#f-cours').classList.toggle('modif', !!c);
  $('#a-trajet').checked = c ? c.f !== 'pres' || !!c.trajet : true;
  $('#a-avant').value = c ? c.trajetAvant ?? TRAJET : TRAJET;
  $('#a-apres').value = c ? c.trajetApres ?? TRAJET : TRAJET;
  $('#a-offert').checked = !!c && c.prix === 0;
  // Un cours modifié garde son élève (son message et son prix lui appartiennent) : pour un autre élève, ajouter un cours
  $('#a-eleve').disabled = !!c;
  $('#a-pourquoi').value = '';
  $('#f-cours-titre').textContent = c ? T('Modifier le cours', 'Modificar la clase') : T('Ajouter un cours ou une indisponibilité', 'Agregar una clase o un bloqueo');
  $('#a-type').hidden = !!c;
  $('#a-msg').textContent = ''; $('#a-msg').className = 'acces-msg';
  eleveAjout(!c); typeAjout('cours'); formatAjout(); trajetAjout();
  $('#f-cours').showModal();
}
async function sauverAjout(){
  const v = id => $(id).value, msg = $('#a-msg'), b = $('#a-ok');
  const date = v('#a-date'), de = v('#a-de');
  if(!date || !de || min(de) % PAS){ dire(msg, T('Choisissez une date et une heure au quart d\'heure.', 'Elige una fecha y una hora en cuartos de hora.')); return; }
  b.disabled = true;
  let envoi = null;   // e-mail à l'élève, envoyé une fois la fenêtre fermée
  try {
    const lot = writeBatch(db);
    if($('#f-cours').classList.contains('indispo')){
      const a = v('#a-a');
      if(!a || min(a) <= min(de) || min(a) % PAS){ dire(msg, T('L\'heure de fin doit être après l\'heure de début, au quart d\'heure.', 'La hora de fin debe ser posterior a la de inicio, en cuartos de hora.')); return; }
      const ref = doc(collection(db, 'indispos'));
      const x = {date, de, a, pourquoi: v('#a-pourquoi').trim().slice(0, 80)};
      lot.set(ref, x);
      lot.set(doc(db, 'creneaux', ref.id), {date, debut: min(de), fin: min(a)});
      await lot.commit();
      indispos.push({id: ref.id, ...x});
    } else {
      const q = choisi(), sc = q.eleve === '', d = +v('#a-duree'), f = v('#a-format');
      if(!v('#a-eleve')){ dire(msg, T('Choisissez un élève.', 'Elige un estudiante.')); return; }
      if(q.nouveau && !q.nom){ dire(msg, T('Écrivez le prénom de la personne.', 'Escribe el nombre de la persona.')); return; }
      const p = sc ? lirePrix() : null;
      if(sc && p === null){ dire(msg, T('Le prix est un montant de 0 à 100 €.', 'El precio es un monto de 0 a 100 €.')); return; }
      const trajet = f === 'pres' && $('#a-trajet').checked;
      const minutesOk = x => v(x) !== '' && Number.isInteger(+v(x)) && +v(x) >= 0 && +v(x) <= TRAJET_MAX;
      if(trajet && !(minutesOk('#a-avant') && minutesOk('#a-apres'))){ dire(msg, T(`Le trajet dure de 0 à ${TRAJET_MAX} minutes, avant comme après.`, `El trayecto dura de 0 a ${TRAJET_MAX} minutos, antes y después.`)); return; }
      const dates = datesCochees();
      if(!dates.length){ dire(msg, T('Cochez au moins une date.', 'Marca al menos una fecha.')); return; }
      // Personne sans compte : une nouvelle fiche (format habituel : celui de ce premier cours), et son tarif si la prof
      // garde ce prix (case « Garder … comme tarif personnel »)
      let contact = q.contact || '', tarif = q.tarif;
      const garder = sc && !$('#a-garder-lib').hidden && $('#a-garder').checked;
      if(garder) tarif = tarifAvec(q.tarif, d, f, p, date);
      if(q.nouveau){
        const ref = doc(collection(db, 'contacts'));
        contact = ref.id;
        lot.set(ref, {nom: q.nom.slice(0, 100), format: f, ...(tarif ? {tarif: {...tarif, depuis: serverTimestamp()}} : {}), ajoute: serverTimestamp()});
      } else if(garder) lot.update(doc(db, 'contacts', contact), {tarif: {...tarif, depuis: serverTimestamp()}});
      // Plusieurs dates : une série (même identifiant pour tous ses cours)
      const serie = dates.length > 1 ? doc(collection(db, 'cours')).id : '', ajoutes = [];
      for(const s of dates){
        // Les durées sont gardées même sans trajet (elles reviennent si on recoche la case en modifiant le cours)
        const data = docCours({eleve: q.eleve, contact: sc ? contact : '', serie, nom: q.nom, date: s, h: de, d, f, trajet,
          trajetAvant: minutesOk('#a-avant') ? +v('#a-avant') : TRAJET, trajetApres: minutesOk('#a-apres') ? +v('#a-apres') : TRAJET,
          statut: modifie ? (modifie.statut === 'demande' ? 'demande' : 'confirme') : 'confirme', mot: modifie ? modifie.mot : '', par: modifie ? modifie.par : 'admin',
          ...(sc ? {prix: p} : {})});
        // Cours offert : 0 €. Sinon, un cours déplacé garde son prix convenu (CGV, article 5) ; une autre durée ou un autre
        // format prend le tarif de l'élève (personnel ou en vigueur). Sans compte : le prix écrit dans la fenêtre.
        if(!sc && $('#a-offert').checked) data.prix = 0;
        else if(!sc && modifie && modifie.eleve === data.eleve && modifie.d === data.d && modifie.f === data.f && modifie.prix > 0) data.prix = modifie.prix;
        const ref = modifie ? doc(db, 'cours', modifie.id) : doc(collection(db, 'cours'));
        if(modifie) lot.update(ref, {...data, modifie: serverTimestamp()});
        else lot.set(ref, {...data, cree: serverTimestamp()});
        lot.set(doc(db, 'creneaux', ref.id), docCreneau(data));
        ajoutes.push({id: ref.id, ...data, cree: Timestamp.now()});
      }
      const ancien = modifie && {date: modifie.date, h: modifie.h, d: modifie.d, f: modifie.f, statut: modifie.statut, fait: dejaFait(modifie)};
      await lot.commit();
      // Élève avec compte : un e-mail pour des cours ajoutés, ou pour un cours confirmé dont le jour, l'heure, la durée
      // ou le format change (rien pour un prix, un trajet, une demande encore en attente ou un cours déjà fait)
      if(q.eleve && (!ancien || (ancien.statut === 'confirme' && !ancien.fait && ['date', 'h', 'd', 'f'].some(k => ancien[k] !== ajoutes[0][k])))){
        envoi = {nom: q.nom, avis: q.avis, case: $('#a-avis').checked, corps: ancien
          ? {cours: [ajoutes[0].id], action: 'deplace', avant: {date: ancien.date, h: ancien.h}}
          : {cours: ajoutes.map(x => x.id), action: 'ajoute'},
        texte: ancien ? T(`Cours de ${q.nom} modifié.`, `Clase de ${q.nom} modificada.`)
          : ajoutes.length > 1 ? T(`${ajoutes.length} cours ajoutés pour ${q.nom}.`, `Se agregaron ${ajoutes.length} clases para ${q.nom}.`)
            : T(`Cours ajouté pour ${q.nom}.`, `Clase agregada para ${q.nom}.`)};
      }
      if(modifie) Object.assign(modifie, ajoutes[0]);
      else cours.push(...ajoutes);
      if(q.nouveau){
        contacts.push({id: contact, nom: q.nom, format: f, tarif});
        contacts.sort((a, b) => a.nom.localeCompare(b.nom));
        remplirEleves(); $('#a-eleve').value = 'c:' + contact;
      } else if(garder) q.fiche.tarif = tarif;
      if(ajoutes.length > 1) dire($('#msg-admin'), T(`${ajoutes.length} cours ajoutés pour ${q.nom}.`, `Se agregaron ${ajoutes.length} clases para ${q.nom}.`), true);
    }
    semaineA = lundiDe(date); jourA = (jds(date) + 6) % 7;
    $('#f-cours').close();
    toutAdmin();
  } catch(err){ dire(msg, erreur(err)); envoi = null; }
  finally { b.disabled = false; }
  if(envoi && envoi.case) await prevenir(envoi.texte, envoi.corps, envoi.nom);
  else if(envoi) dire($('#msg-admin'), envoi.texte + sansEmail(envoi.nom, envoi.avis), true);
}

function fenetresAdmin(){
  const jours = ORDRE.map(j => `<option value="${j}">${nomJour(j)}</option>`).join('');
  return `
<dialog class="fenetre" id="f-cours" aria-labelledby="f-cours-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><div class="eyebrow">Agenda</div><h2 id="f-cours-titre"></h2></div>${fermer}</div>
  <span class="onglets" role="radiogroup" aria-label="${T('Ce que vous ajoutez', 'Lo que agregas')}" id="a-type">
    <button class="onglet" type="button" role="radio" data-v="cours">${T('Un cours', 'Una clase')}</button><button class="onglet" type="button" role="radio" data-v="indispo">${T('Une indisponibilité', 'Un bloqueo')}</button>
  </span>
  <p class="note" id="a-explique"></p>
  <div class="champs">
    <label class="large si-cours">${T('Élève', 'Estudiante')}<select id="a-eleve"></select></label>
    <label class="large si-cours si-nouveau">${T('Prénom', 'Nombre')} <small>${T('(le prénom suffit, par exemple « Léa » ou « Léa (Superprof) »)', '(basta con el nombre, por ejemplo «Léa» o «Léa (Superprof)»)')}</small><input type="text" id="a-prenom" maxlength="60" autocomplete="off"></label>
    <label class="large">${T('Date', 'Fecha')}<input type="date" id="a-date" required></label>
    <label><span id="a-de-lib"></span><input type="time" id="a-de" step="900" required></label>
    <label class="si-cours">${T('Durée', 'Duración')}<select id="a-duree">${DUREES.map(d => `<option value="${d}">${duree(d)}</option>`).join('')}</select></label>
    <label class="si-indispo">${T('À', 'Hasta')}<input type="time" id="a-a" step="900"></label>
    <label class="si-cours">${T('Format', 'Modalidad')}<select id="a-format"><option value="visio">${T('En visio', 'En línea')}</option><option value="pres">${T('En présentiel', 'En persona')}</option></select></label>
    <label class="si-cours si-sans-compte">${T('Prix', 'Precio')}<span class="champ-euros"><input type="number" id="a-prix" min="0" max="100" step="0.01" inputmode="decimal"></span></label>
    <label class="si-cours si-ajout">${T('Répéter', 'Repetir')}<select id="a-repeter"><option value="0">${T('Une seule fois', 'Una sola vez')}</option><option value="7">${T('Chaque semaine', 'Cada semana')}</option><option value="14">${T('Toutes les 2 semaines', 'Cada 2 semanas')}</option></select></label>
    <label class="si-serie">${T('Jusqu\'au', 'Hasta el')} <small>${T('(6 mois au plus)', '(6 meses como máximo)')}</small><input type="date" id="a-jusqua"></label>
    <div class="large si-trajet trajet-duree"><label class="case"><input type="checkbox" id="a-trajet" checked> ${T('Bloquer du temps de trajet', 'Bloquear tiempo de trayecto')}</label>${[['avant', T('Avant', 'Antes'), T('Minutes de trajet avant le cours', 'Minutos de trayecto antes de la clase')], ['apres', T('Après', 'Después'), T('Minutes de trajet après le cours', 'Minutos de trayecto después de la clase')]].map(([id, lib, aide]) => `<label class="trajet-min">${lib}<input type="number" id="a-${id}" min="0" max="${TRAJET_MAX}" step="5" value="${TRAJET}" inputmode="numeric" aria-label="${aide}"><span>min</span></label>`).join('')}</div>
    <label class="large case si-cours si-sans-compte" id="a-garder-lib" hidden><input type="checkbox" id="a-garder" checked> <span id="a-garder-txt"></span></label>
    <label class="large case si-cours si-compte"><input type="checkbox" id="a-offert"> <span>${T('Cours offert', 'Clase gratis')} <small>${T('(le premier cours, par exemple, si l\'espace de l\'élève existe déjà)', '(la primera clase, por ejemplo, si el espacio del estudiante ya existe)')}</small></span></label>
    <label class="large case si-cours si-compte case-mail" id="a-avis-lib"><input type="checkbox" id="a-avis"><span id="a-avis-txt"></span></label>
    <label class="large si-indispo">${T('Pour vous rappeler pourquoi', 'Para recordar el motivo')} <small>${T('(facultatif, les élèves ne le voient pas)', '(opcional, los estudiantes no lo ven)')}</small><input type="text" id="a-pourquoi" maxlength="80"></label>
  </div>
  <div class="apercu-serie si-serie" id="a-apercu" aria-live="polite"></div>
  <p class="acces-msg" id="a-msg" aria-live="polite"></p>
  <div class="boutons"><button class="btn y" type="button" id="a-ok">${T('Enregistrer', 'Guardar')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
</form>
</dialog>
<dialog class="fenetre" id="f-fiche" aria-labelledby="ff-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><div class="eyebrow" id="ff-sur"></div><div class="titre-etiq"><h2 id="ff-titre"></h2><span class="etiq sans-compte" id="ff-etiq" hidden>${T('Sans compte', 'Sin cuenta')}</span></div></div>${fermer}</div>
  <div class="resume-cours"><span class="quand" id="ff-quand"></span><b id="ff-heure"></b><span id="ff-quoi"></span></div>
  <p class="ligne-serie" id="ff-serie" hidden></p>
  <p id="ff-mot" class="muted"></p>
  <div class="boutons" id="ff-boutons"></div>
</form>
</dialog>
<dialog class="fenetre" id="f-annuler-admin" aria-labelledby="f-aa-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><h2 id="f-aa-titre">${T('Annuler ce cours ?', '¿Cancelar esta clase?')}</h2></div>${fermer}</div>
  <div class="resume-cours"><span class="quand" id="aa-quand"></span><b id="aa-heure"></b><span id="aa-quoi"></span></div>
  <fieldset class="choix-radio" id="aa-serie" hidden><legend class="sr-only">${T('Cours à annuler', 'Clases que se cancelan')}</legend>
    <label><input type="radio" name="aa-quoi" id="aa-seul" checked><span>${T('Seulement ce cours', 'Solo esta clase')}</span></label>
    <label><input type="radio" name="aa-quoi" id="aa-tous"><span id="aa-tous-txt"></span></label>
  </fieldset>
  <p id="aa-texte"></p>
  <label class="case case-mail" id="aa-avis-lib"><input type="checkbox" id="aa-avis"><span id="aa-avis-txt"></span></label>
  <div class="boutons"><button class="btn y" type="button" id="aa-ok">${T('Oui, annuler', 'Sí, cancelar')}</button><button class="lien" type="button" data-fermer>${T('Garder le cours', 'Mantener la clase')}</button></div>
</form>
</dialog>
<dialog class="fenetre" id="f-plage" aria-labelledby="pl-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><div class="eyebrow">${T('Disponibilités', 'Disponibilidad')}</div><h2 id="pl-titre"></h2></div>${fermer}</div>
  <div class="champs">
    <label class="large">${T('Jour', 'Día')}<select id="pl-jour">${jours}</select></label>
    <label>${T('De', 'Desde')}<input type="time" id="pl-de" step="900"></label>
    <label>${T('À', 'Hasta')}<input type="time" id="pl-a" step="900"></label>
    <label class="large">${T('Format', 'Modalidad')}<select id="pl-f"><option value="tous">${T('Visio ou présentiel', 'En línea o en persona')}</option><option value="visio">${T('Visio seulement', 'Solo en línea')}</option></select></label>
  </div>
  <p class="acces-msg" id="pl-msg" aria-live="polite"></p>
  <div class="boutons"><button class="btn y" type="button" id="pl-ok">${T('Enregistrer', 'Guardar')}</button><button class="lien rouge" type="button" id="pl-suppr">${T('Supprimer la plage', 'Eliminar el horario')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
</form>
</dialog>
<dialog class="fenetre" id="f-ferme" aria-labelledby="fe-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><div class="eyebrow">${T('Disponibilités', 'Disponibilidad')}</div><h2 id="fe-titre">${T('Fermer des jours', 'Cerrar días')}</h2></div>${fermer}</div>
  <div class="champs">
    <label>${T('Du', 'Desde el')}<input type="date" id="fe-du"></label>
    <label>${T('Au', 'Hasta el')}<input type="date" id="fe-au"></label>
    <label class="large">${T('Pour vous rappeler pourquoi', 'Para recordar el motivo')} <small>${T('(facultatif, les élèves ne le voient pas)', '(opcional, los estudiantes no lo ven)')}</small><input type="text" id="fe-pourquoi" maxlength="80"></label>
  </div>
  <p class="acces-msg" id="fe-msg" aria-live="polite"></p>
  <div class="boutons"><button class="btn y" type="button" id="fe-ok">${T('Enregistrer', 'Guardar')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
</form>
</dialog>`;
}

function brancherFenetres(){
  $('#a-type').addEventListener('click', e => { const b = e.target.closest('.onglet'); if(b) typeAjout(b.dataset.v); });
  $('#a-format').addEventListener('change', formatAjout);
  $('#a-trajet').addEventListener('change', trajetAjout);
  $('#a-eleve').addEventListener('change', () => { eleveAjout(true); serieAjout(); });
  $('#a-prenom').addEventListener('input', garderAjout);
  ['#a-duree', '#a-format', '#a-date'].forEach(id => $(id).addEventListener('change', () => { prixAjout(false); serieAjout(); }));
  $('#a-prix').addEventListener('input', () => { prixTouche = true; garderAjout(); });
  ['#a-de', '#a-trajet', '#a-avant', '#a-apres', '#a-jusqua'].forEach(id => $(id).addEventListener('change', serieAjout));
  $('#a-repeter').addEventListener('change', () => { choixDates.clear(); serieAjout(); });
  $('#a-apercu').addEventListener('change', e => { const b = e.target.closest('[data-date]'); if(b){ choixDates.set(b.dataset.date, b.checked); serieAjout(); } });
  $('#a-ok').addEventListener('click', sauverAjout);
  $('#aa-ok').addEventListener('click', annulerAdmin);
  $('#pl-ok').addEventListener('click', () => sauverPlage(false));
  $('#pl-suppr').addEventListener('click', () => sauverPlage(true));
  $('#fe-ok').addEventListener('click', ajouterFerme);
}
