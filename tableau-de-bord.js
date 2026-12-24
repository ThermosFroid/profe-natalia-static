// Page « Tableau de bord » (« Dashboard » dans la barre de l'espace prof) : heures de cours, recettes et élèves sur une période,
// réservée aux administratrices. Tout est calculé dans le navigateur à partir de ce qui est déjà dans la base : rien n'est enregistré.
// Choix du 2026-12-20 (maquette _prive/maquettes/tableau-de-bord.html, _prive/docs/DECISIONS.md) :
//   - ne comptent que les cours faits : confirmés et terminés (cours offerts compris, pour 0 €) ; les cours confirmés à venir
//     de la période sont montrés à part, en « prévu » ; un cours annulé, même moins de 24 h avant, n'est pas compté ;
//   - recettes : le prix enregistré dans chaque cours (prix convenu), pas l'argent reçu (le site ne suit pas les paiements) ;
//   - nouvel élève : celui dont le tout premier cours fait tombe dans la période (personnes sans compte comprises) ;
//   - chaque chiffre est comparé à la période précédente de même longueur.
// Lit : cours, eleves, contacts, agenda/reglages, indispos, prets (tout, une fois), et resultats de la période choisie.
// Les heures sont celles de Paris, comme dans l'agenda (mêmes fonctions de date que mes-cours.js).
import { quandPret } from './espace.js?v=40e2cce8';
import {
  db, T, ES, esc, erreur, doc, getDoc, getDocs, collection, query, where, Timestamp, montant,
  nouveauTri, trier, enTete, menuTri, ecouterTri, ORDRE
} from './firebase.js?v=455d04a8';

const sec = document.getElementById('tableau');
const TRAJET = 30;   // trajet par défaut avant et après un cours en présentiel (comme mes-cours.js)
let moi = null, cours = [], eleves = [], contacts = [], reglages = {plages: {}, fermes: []}, indispos = [], prets = [];
let premier = {};    // clé d'élève → date de son tout premier cours fait
let periode = null, mesure = 'h', rythme = 'trimestre', resultatsPeriode = null;
const triEleves = {...nouveauTri('heures', 'nom'), sens: -1};

// --- Dates et heures (toujours celles de Paris) ---
const FUSEAU = 'Europe/Paris', LOC = ES ? 'es-CO' : 'fr-FR';
const fmtParis = new Intl.DateTimeFormat('en-GB', {timeZone: FUSEAU, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
const parties = ms => Object.fromEntries(fmtParis.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
function maintenant(){ const ms = Date.now(), p = parties(ms); return {ms, date: `${p.year}-${p.month}-${p.day}`}; }
function instant(date, minutes){
  const [y, m, d] = date.split('-').map(Number), essai = Date.UTC(y, m - 1, d, 0, minutes), p = parties(essai);
  return essai - (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - essai);
}
const jourUTC = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const iso = d => d.toISOString().slice(0, 10);
const ajouteJ = (s, n) => { const d = jourUTC(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const debutMois = (s, n = 0) => { const [y, m] = s.split('-').map(Number); return iso(new Date(Date.UTC(y, m - 1 + n, 1))); };
const finMois = s => ajouteJ(debutMois(s, 1), -1);
const jds = s => jourUTC(s).getUTCDay();
const lundiDe = s => ajouteJ(s, -((jds(s) + 6) % 7));
const nbJours = (a, b) => Math.round((jourUTC(b) - jourUTC(a)) / 864e5) + 1;
const min = h => { const [a, b] = String(h).split(':').map(Number); return a * 60 + b; };
const Maj = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const fmt = (s, o) => jourUTC(s).toLocaleDateString(LOC, {...o, timeZone: 'UTC'});
const avec1er = t => ES ? t : t.replace(/^1 /, '1er ');
const jourMois = s => avec1er(fmt(s, {day: 'numeric', month: 'short'}));                       // « 1er déc. », « 7 dic. »
const jourMoisAn = s => avec1er(fmt(s, {day: 'numeric', month: 'short', year: 'numeric'}));    // « 20 déc. 2026 »
const moisAn = s => Maj(fmt(s, {month: 'long', year: 'numeric'}));                             // « Décembre 2026 »
const nomMois = s => fmt(s, {month: 'long'});                                                  // « novembre »
const moisCourt = s => fmt(s, {month: 'short'});                                               // « déc. »
const jourCourt = s => Maj(fmt(s, {weekday: 'short'}));                                        // « Lun. »
const memeMois = (a, b) => a.slice(0, 7) === b.slice(0, 7), memeAn = (a, b) => a.slice(0, 4) === b.slice(0, 4);
function duAu(a, b){
  const fa = memeAn(a, b) ? (memeMois(a, b) ? avec1er(String(jourUTC(a).getUTCDate())) : jourMois(a)) : jourMoisAn(a);
  return ES ? `Del ${fa} al ${jourMoisAn(b)}` : `Du ${fa} au ${jourMoisAn(b)}`;
}

// --- Nombres ---
const heures = h => { const m = Math.round(h * 60), H = Math.floor(m / 60), M = m % 60;
  return !m ? '0 h' : H ? `${H} h${M ? ' ' + String(M).padStart(2, '0') : ''}` : `${M} min`; };
const euros = n => montant(Math.round(n * 100) / 100);
const pc = (a, b) => b ? Math.round(a / b * 100) : 0;
// Pluriel : à partir de 2 en français, pour tout sauf 1 en espagnol (« 0 cours », « 0 clases »)
const pl = n => ES ? n !== 1 : n > 1, s_ = n => pl(n) ? 's' : '';
const pluriel = (n, un, plus) => `${n} ${pl(n) ? plus : un}`;
// Deux-points : espace insécable avant en français, rien en espagnol
const DP = ES ? ':' : '\u00a0:';

// --- Les cours ---
const cleDe = c => c.eleve ? c.eleve : c.contact ? 'c:' + c.contact : 'n:' + (c.nom || '');
const finDe = c => c.quand && c.quand.toMillis ? c.quand.toMillis() + (c.d || 0) * 60e3 : instant(c.date, min(c.h) + (c.d || 0));
const fait = (c, n) => c.statut === 'confirme' && finDe(c) <= n;
const prevu = (c, n) => c.statut === 'confirme' && finDe(c) > n;
const prixDe = c => Number(c.prix) || 0;
const trajetDe = c => c.f === 'pres' && c.trajet ? (c.trajetAvant ?? TRAJET) + (c.trajetApres ?? TRAJET) : 0;
const MESURES = {h: c => (c.d || 0) / 60, e: prixDe, c: () => 1};
const UNITE = {h: heures, e: euros, c: n => pluriel(n, T('cours', 'clase'), T('cours', 'clases'))};
function nomDe(cle, c){
  if(cle.startsWith('c:')){ const k = contacts.find(x => x.id === cle.slice(2)); return (k && k.nom) || (c && c.nom) || ''; }
  const e = eleves.find(x => x.email === cle); return (e && e.nom) || (c && c.nom) || cle;
}
const $ = s => sec.querySelector(s);

quandPret(s => {
  if(!s || !s.admin){
    sec.hidden = true;
    if(s) document.querySelector('.acces .wrap').insertAdjacentHTML('beforeend',
      `<p class="acces-msg non reserve">${T('Cette page est réservée à l\'administration du site.', 'Esta página está reservada a la administración del sitio.')}</p>`);
    return;
  }
  moi = s;
  sec.hidden = false;
  charger();
});

async function charger(){
  const box = sec.querySelector('.wrap');
  box.innerHTML = `<p class="muted">${T('Calcul en cours…', 'Calculando…')}</p>`;
  try {
    const lire = n => getDocs(collection(db, n)).then(q => q.docs.map(d => ({id: d.id, ...d.data()})));
    const [c, e, k, r, i, p] = await Promise.all([lire('cours'), lire('eleves'), lire('contacts'),
      getDoc(doc(db, 'agenda', 'reglages')), lire('indispos'), lire('prets')]);
    cours = c; contacts = k; indispos = i; prets = p;
    eleves = e.map(x => ({...x, email: x.id}));
    if(r.exists()) reglages = {plages: {}, fermes: [], ...r.data()};
    const n = Date.now();
    premier = {};
    for(const x of cours) if(fait(x, n)){ const cle = cleDe(x); if(!premier[cle] || x.date < premier[cle]) premier[cle] = x.date; }
    monter(box);
    choisirPeriode('mois', maintenant().date);
  } catch(err){ box.innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; }
}

// --- La page ---
function monter(box){
  const bouton = (attr, lib, oui) => `<button class="onglet" type="button" ${attr} aria-pressed="${oui}">${lib}</button>`;
  box.innerHTML = `
    <div class="tdb-periode">
      <span class="onglets" role="group" aria-label="${T('Période', 'Período')}" id="tdb-type">
        ${bouton('data-p="semaine"', T('Semaine', 'Semana'), false)}${bouton('data-p="mois"', T('Mois', 'Mes'), true)}
        ${bouton('data-p="annee"', T('Année', 'Año'), false)}${bouton('data-p="dates"', T('Dates', 'Fechas'), false)}
      </span>
      <div class="tdb-nav">
        <button class="tdb-fleche" type="button" id="tdb-prec" aria-label="${T('Période précédente', 'Período anterior')}">←</button>
        <h2 id="tdb-titre" aria-live="polite"></h2>
        <button class="tdb-fleche" type="button" id="tdb-suiv" aria-label="${T('Période suivante', 'Período siguiente')}">→</button>
      </div>
    </div>
    <div class="tdb-choix-dates" id="tdb-dates" hidden>
      <label>${T('Du', 'Desde')} <input type="date" id="tdb-du"></label>
      <label>${T('Au', 'Hasta')} <input type="date" id="tdb-au"></label>
      <div class="raccourcis">
        <button type="button" data-r="rentree">${T('Depuis la rentrée', 'Desde el inicio del curso')}</button>
        <button type="button" data-r="trois">${T('3 derniers mois', 'Últimos 3 meses')}</button>
        <button type="button" data-r="trimestre">${T('Ce trimestre', 'Este trimestre')}</button>
      </div>
    </div>
    <p class="tdb-comparer" id="tdb-comparer"></p>
    <div class="tdb-kpi" id="tdb-kpi"></div>

    <div class="tdb-bloc">
      <div class="tdb-tete">
        <h3 id="tdb-g1-titre"></h3>
        <span class="onglets" role="group" aria-label="${T('Mesure', 'Medida')}" id="tdb-mesure">
          ${bouton('data-m="h"', T('Heures', 'Horas'), true)}${bouton('data-m="e"', T('Recettes', 'Ingresos'), false)}${bouton('data-m="c"', T('Cours', 'Clases'), false)}
        </span>
      </div>
      <p class="tdb-sous" id="tdb-g1-sous"></p>
      <div class="tdb-graphe" id="tdb-g1"></div>
      <div class="legende-g"><span><i class="visio"></i>${T('En visio', 'En línea')}</span><span><i class="pres"></i>${T('En présentiel', 'En persona')}</span><span><i class="prevu-v"></i><i class="prevu-p"></i>${T('Hachuré\u00a0: prévu (cours confirmés à venir)', 'Rayado: previsto (clases confirmadas próximas)')}</span></div>
      <details class="tdb-tableau"><summary>${T('Voir en tableau', 'Ver en tabla')}</summary><div id="tdb-t1"></div></details>
    </div>

    <div class="tdb-bloc">
      <div class="tdb-tete"><h3>${T('Visio ou présentiel\u00a0: votre temps et vos recettes', 'En línea o en persona: tu tiempo y tus ingresos')}</h3></div>
      <p class="tdb-sous">${T('Le temps de trajet est celui bloqué dans l\'agenda avant et après chaque cours en présentiel.', 'El tiempo de trayecto es el que se bloquea en la agenda antes y después de cada clase en persona.')}</p>
      <div id="tdb-face"></div>
    </div>

    <div class="tdb-deux">
      <div class="tdb-bloc">
        <div class="tdb-tete"><h3>${T('Recettes des 12 derniers mois', 'Ingresos de los últimos 12 meses')}</h3></div>
        <p class="tdb-sous" id="tdb-g2-sous"></p>
        <div class="tdb-graphe" id="tdb-g2"></div>
        <div class="legende-g" id="tdb-g2-leg"></div>
        <details class="tdb-tableau"><summary>${T('Voir en tableau', 'Ver en tabla')}</summary><div id="tdb-t2"></div></details>
      </div>
      <div class="tdb-bloc">
        <div class="tdb-tete"><h3>${T('Cours de 30 min, 45 min ou 1 h', 'Clases de 30 min, 45 min o 1 h')}</h3></div>
        <p class="tdb-sous">${T('Nombre de cours de chaque durée sur la période.', 'Número de clases de cada duración en el período.')}</p>
        <div class="tdb-rangs" id="tdb-durees"></div>
        <div class="tdb-tete tdb-deuxieme"><h3>${T('Élèves avec ou sans compte sur le site', 'Estudiantes con o sin cuenta en el sitio')}</h3></div>
        <p class="tdb-sous">${T('Heures de cours des élèves du site et des personnes sans compte.', 'Horas de clase de los estudiantes del sitio y de las personas sin cuenta.')}</p>
        <div class="tdb-rangs" id="tdb-comptes"></div>
      </div>
    </div>

    <div class="tdb-bloc">
      <div class="tdb-tete"><h3>${T('Vos cours selon le jour et l\'heure', 'Tus clases según el día y la hora')}</h3></div>
      <p class="tdb-sous">${T('Nombre de cours par jour et par moment de la journée, sur la période. Les cases hachurées sont en dehors des plages proposées aux élèves.', 'Número de clases por día y momento del día, en el período. Las casillas rayadas están fuera de los horarios propuestos a los estudiantes.')}</p>
      <div class="tdb-chaleur" id="tdb-chaleur"></div>
    </div>

    <div class="tdb-bloc">
      <div class="tdb-tete"><h3>${T('Heures et recettes par élève', 'Horas e ingresos por estudiante')}</h3>
        <button class="btn o clair petit" type="button" id="tdb-csv-eleves">${T('Télécharger (CSV)', 'Descargar (CSV)')}</button></div>
      <p class="tdb-sous">${T('Élèves qui ont eu au moins un cours sur la période.', 'Estudiantes que tuvieron al menos una clase en el período.')}</p>
      <div id="tdb-eleves"></div>
    </div>

    <div class="tdb-bloc">
      <div class="tdb-tete"><h3>${T('À surveiller', 'Para vigilar')}</h3></div>
      <p class="tdb-sous">${T('Ce qui mérite un coup d\'œil.', 'Lo que merece una mirada.')}</p>
      <div class="tdb-veille" id="tdb-veille"></div>
    </div>

    <div class="tdb-bloc">
      <div class="tdb-tete"><h3>${T('Pour la déclaration du chiffre d\'affaires', 'Para la declaración de ingresos')}</h3></div>
      <p class="tdb-sous">${T('Total des cours faits, pour vous aider à remplir la déclaration. À vérifier avec ce que vous avez vraiment reçu\u00a0: un cours annulé tard mais payé, ou payé sur une plateforme, n\'est pas compté de la même façon.', 'Total de las clases dictadas, para ayudarte a llenar la declaración. Verifícalo con lo que realmente recibiste: una clase cancelada tarde pero pagada, o pagada en una plataforma, no se cuenta igual.')}</p>
      <div class="tdb-declare">
        <div id="tdb-declare"></div>
        <div class="actions">
          <span class="onglets" role="group" aria-label="${T('Rythme de déclaration', 'Frecuencia de declaración')}" id="tdb-rythme">
            ${bouton('data-r="mois"', T('Par mois', 'Por mes'), false)}${bouton('data-r="trimestre"', T('Par trimestre', 'Por trimestre'), true)}
          </span>
          <button class="btn b" type="button" id="tdb-csv-cours">${T('Télécharger les cours de la période (CSV)', 'Descargar las clases del período (CSV)')}</button>
          <p class="note">${T('Une ligne par cours fait\u00a0: date, heure, élève, durée, format, prix. Le fichier est fait dans votre navigateur\u00a0: rien n\'est envoyé.', 'Una línea por clase dictada: fecha, hora, estudiante, duración, modalidad, precio. El archivo se crea en tu navegador: no se envía nada.')}</p>
        </div>
      </div>
    </div>`;

  const groupe = (id, f) => $(id).addEventListener('click', e => {
    const b = e.target.closest('.onglet'); if(!b) return;
    $(id).querySelectorAll('.onglet').forEach(o => o.setAttribute('aria-pressed', o === b));
    f(b);
  });
  // Nouveau type de période : celle qui contient aujourd'hui si la période affichée le contient, sinon celle de son début
  groupe('#tdb-type', b => { const auj = maintenant().date;
    choisirPeriode(b.dataset.p, auj >= periode.du && auj <= periode.au ? auj : periode.type === 'dates' ? periode.au : periode.du); });
  groupe('#tdb-mesure', b => { mesure = b.dataset.m; graphePeriode(); });
  groupe('#tdb-rythme', b => { rythme = b.dataset.r; declaration(); });
  $('#tdb-prec').addEventListener('click', () => decaler(-1));
  $('#tdb-suiv').addEventListener('click', () => decaler(1));
  const dates = () => { const du = $('#tdb-du').value, au = $('#tdb-au').value; if(du && au && du <= au) poser({type: 'dates', du, au}); };
  $('#tdb-du').addEventListener('change', dates);
  $('#tdb-au').addEventListener('change', dates);
  $('#tdb-dates .raccourcis').addEventListener('click', e => {
    const b = e.target.closest('[data-r]'); if(!b) return;
    const auj = maintenant().date, [y, m] = auj.split('-').map(Number);
    const du = b.dataset.r === 'rentree' ? `${m >= 9 ? y : y - 1}-09-01`
      : b.dataset.r === 'trois' ? ajouteJ(debutMois(auj, -3), jourUTC(auj).getUTCDate())
      : `${y}-${String(Math.floor((m - 1) / 3) * 3 + 1).padStart(2, '0')}-01`;
    const au = b.dataset.r === 'trimestre' ? finMois(debutMois(du, 2)) : auj;
    $('#tdb-du').value = du; $('#tdb-au').value = au;
    poser({type: 'dates', du, au});
  });
  $('#tdb-csv-eleves').addEventListener('click', csvEleves);
  $('#tdb-csv-cours').addEventListener('click', csvCours);
  ecouterTri($('#tdb-eleves'), triEleves, tableauEleves);
  // Bulle au survol des graphiques
  const bulle = document.createElement('div');
  bulle.className = 'bulle-g'; bulle.hidden = true;
  document.body.appendChild(bulle);
  // data-tip est lu comme du HTML : tout texte venu de la base (nom d'élève…) doit y passer par esc()
  sec.addEventListener('mousemove', e => {
    const t = e.target.closest('[data-tip]');
    if(!t){ bulle.hidden = true; return; }
    bulle.innerHTML = t.dataset.tip; bulle.hidden = false;
    bulle.style.left = e.clientX + 'px'; bulle.style.top = e.clientY + 'px';
  });
  sec.addEventListener('mouseleave', () => { bulle.hidden = true; });
  let attente = null, avant = sec.clientWidth;
  addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(() => {
    if(sec.clientWidth !== avant){ avant = sec.clientWidth; graphePeriode(); douzeMois(); } }, 200); });
}

// --- Période ---
// type : semaine, mois, annee ou dates ; ref : un jour de la période voulue
function choisirPeriode(type, ref){
  if(type === 'semaine'){ const du = lundiDe(ref); poser({type, du, au: ajouteJ(du, 6)}); }
  else if(type === 'mois') poser({type, du: debutMois(ref), au: finMois(ref)});
  else if(type === 'annee') poser({type, du: ref.slice(0, 4) + '-01-01', au: ref.slice(0, 4) + '-12-31'});
  else {
    const p = periode && periode.type !== 'dates' ? periode : {du: debutMois(maintenant().date, -2), au: maintenant().date};
    $('#tdb-du').value = p.du; $('#tdb-au').value = p.au;
    poser({type, du: p.du, au: p.au});
  }
}
// Période de même longueur juste avant (ou après, sens 1)
function voisine(p, sens){
  if(p.type === 'semaine'){ const du = ajouteJ(p.du, 7 * sens); return {type: p.type, du, au: ajouteJ(du, 6)}; }
  if(p.type === 'mois'){ const du = debutMois(p.du, sens); return {type: p.type, du, au: finMois(du)}; }
  if(p.type === 'annee'){ const y = +p.du.slice(0, 4) + sens; return {type: p.type, du: y + '-01-01', au: y + '-12-31'}; }
  const n = nbJours(p.du, p.au);
  return {type: p.type, du: ajouteJ(p.du, n * sens), au: ajouteJ(p.au, n * sens)};
}
function decaler(sens){
  const p = voisine(periode, sens);
  if(p.type === 'dates'){ $('#tdb-du').value = p.du; $('#tdb-au').value = p.au; }
  poser(p);
}
function titrePeriode(p){
  if(p.type === 'mois') return moisAn(p.du);
  if(p.type === 'annee') return p.du.slice(0, 4);
  return duAu(p.du, p.au);
}
// Comment nommer la période précédente : « par rapport à novembre », « (331 € en novembre) »
function reference(p, avant){
  if(p.type === 'semaine') return {par: T('la semaine d\'avant', 'la semana anterior'), en: T('pendant la semaine d\'avant', 'en la semana anterior')};
  if(p.type === 'mois') return {par: nomMois(avant.du), en: T('en ', 'en ') + nomMois(avant.du)};
  if(p.type === 'annee') return {par: avant.du.slice(0, 4), en: T('en ', 'en ') + avant.du.slice(0, 4)};
  return {par: T('la période d\'avant', 'el período anterior'), en: T('sur la période d\'avant', 'en el período anterior')};
}

function poser(p){
  periode = p;
  $('#tdb-dates').hidden = p.type !== 'dates';
  $('#tdb-titre').textContent = titrePeriode(p);
  // On peut regarder une période à venir (cours prévus), pas au-delà
  $('#tdb-suiv').disabled = p.du > maintenant().date;
  dessiner();
}

// Chiffres d'une période : cours faits et prévus, élèves, nouveaux élèves
function chiffres(p, n){
  const dans = cours.filter(c => c.date >= p.du && c.date <= p.au);
  const faits = dans.filter(c => fait(c, n)), prevus = dans.filter(c => prevu(c, n));
  const somme = (l, f) => l.reduce((s, c) => s + f(c), 0);
  const cles = new Set(faits.map(cleDe));
  return {
    dans, faits, prevus, cles,
    h: somme(faits, MESURES.h), e: somme(faits, prixDe), c: faits.length,
    hp: somme(prevus, MESURES.h), ep: somme(prevus, prixDe),
    offerts: faits.filter(c => prixDe(c) === 0).length,
    sansCompte: [...cles].filter(k => !eleves.some(x => x.email === k)).length,
    nouveaux: [...cles].filter(k => premier[k] >= p.du && premier[k] <= p.au)
  };
}

function dessiner(){
  const n = Date.now(), p = periode, avant = voisine(p, -1), ref = reference(p, avant);
  const a = chiffres(p, n), b = chiffres(avant, n);
  const futur = a.prevus.length ? ' ' + T('Les cours confirmés encore à venir sont comptés à part, en «\u00a0prévu\u00a0».', 'Las clases confirmadas próximas se cuentan aparte, como «previstas».') : '';
  const nomAvant = p.type === 'semaine' ? T('à la semaine ', 'con la semana ') + duAu(avant.du, avant.au).replace(/^(Du|Del) /, ES ? 'del ' : 'du ')
    : p.type === 'dates' ? T(`aux ${nbJours(p.du, p.au)} jours d'avant (${duAu(avant.du, avant.au).replace(/^Du/, 'du')})`, `con los ${nbJours(p.du, p.au)} días anteriores (${duAu(avant.du, avant.au).replace(/^Del/, 'del')})`)
    : T('à ', 'con ') + titrePeriode(avant).replace(/^./, c => c.toLowerCase());
  $('#tdb-comparer').textContent = T('Comparé ', 'Comparado ') + nomAvant + '.' + futur;
  kpi(a, b, ref);
  graphePeriode();
  face(a);
  douzeMois();
  rangs(a);
  chaleur(a);
  tableauEleves();
  veille(a, n);
  declaration();
}

// --- Chiffres clés ---
function kpi(a, b, ref){
  const par = T('par rapport à', 'respecto a') + ' ' + ref.par;
  const ecart = (x, y, f) => { const d = x - y;
    if(Math.abs(d) < 1e-9) return `<span class="evol">${T('Comme', 'Igual que')} ${ref.par}</span>`;
    return `<span class="evol"><b class="${d < 0 ? 'baisse' : ''}">${d > 0 ? '+' : '−'} ${f(Math.abs(d))}</b> ${par}</span>`; };
  const prixH = x => x.h ? x.e / x.h : null;
  const recettes = b.e
    ? `<span class="evol"><b class="${a.e < b.e ? 'baisse' : ''}">${a.e >= b.e ? '+' : '−'} ${Math.abs(pc(a.e - b.e, b.e))}\u00a0%</b> (${euros(b.e)} ${ref.en})</span>`
    : ecart(a.e, b.e, euros);
  const aVenir = (x, f, un, plus) => x ? `<span class="prevu">+ ${f(x)} ${x > 1 || f === euros ? plus : un}</span>` : '';
  const noms = a.nouveaux.map(k => nomDe(k).split(' ')[0]);
  const listeNoms = noms.length > 3 ? noms.slice(0, 3).join(', ') + '…' : noms.join(noms.length === 2 ? T(' et ', ' y ') : ', ');
  const carte = (titre, valeur, ...lignes) => `<div class="card"><small>${titre}</small><strong>${valeur}</strong>${lignes.join('')}</div>`;
  $('#tdb-kpi').innerHTML =
    carte(T('Heures de cours données', 'Horas de clase dictadas'), heures(a.h), ecart(a.h, b.h, heures),
      aVenir(a.hp, heures, T('prévue', 'prevista'), T('prévues', 'previstas')))
    + carte(T('Recettes des cours donnés', 'Ingresos de las clases dictadas'), euros(a.e), recettes,
      aVenir(a.ep, euros, T('prévu', 'previsto'), T('prévus', 'previstos')))
    + carte(T('Nombre de cours donnés', 'Número de clases dictadas'), a.c, ecart(a.c, b.c, String),
      a.offerts ? `<span class="evol">${T(`dont ${a.offerts} offert${s_(a.offerts)}`, `de ellas ${a.offerts} gratis`)}</span>` : '')
    + carte(T('Élèves qui ont eu cours', 'Estudiantes que tuvieron clase'), a.cles.size, ecart(a.cles.size, b.cles.size, String),
      a.sansCompte ? `<span class="evol">${T(`dont ${a.sansCompte} sans compte`, `de los cuales ${a.sansCompte} sin cuenta`)}</span>` : '')
    + carte(T('Nouveaux élèves (1er cours)', 'Estudiantes nuevos (1.ª clase)'), a.nouveaux.length,
      `<span class="evol">${b.nouveaux.length} ${ref.en}</span>`, noms.length ? `<span class="evol">${esc(listeNoms)}</span>` : '')
    + carte(T('Prix moyen d\'une heure de cours', 'Precio medio de una hora de clase'), prixH(a) === null ? '–' : euros(prixH(a)),
      prixH(a) !== null && prixH(b) !== null ? ecart(prixH(a), prixH(b), euros) : '',
      `<span class="evol">${T('trajet non compté', 'sin contar el trayecto')}</span>`);
}

// --- Graphique de la période : barres visio / présentiel, pleines pour le fait, hachurées pour le prévu ---
// Découpage : une barre par jour sur une semaine, par semaine jusqu'à trois mois, par mois au-delà
function tranches(p){
  const n = nbJours(p.du, p.au), l = [];
  if(n <= 7){
    for(let s = p.du; s <= p.au; s = ajouteJ(s, 1)) l.push({du: s, au: s, l: `${jourCourt(s)} ${jourUTC(s).getUTCDate()}`, tip: Maj(fmt(s, {weekday: 'long', day: 'numeric', month: 'long'}))});
  } else if(n <= 92){
    for(let s = p.du; s <= p.au;){
      const f = ajouteJ(lundiDe(s), 6) < p.au ? ajouteJ(lundiDe(s), 6) : p.au;
      l.push({du: s, au: f, l: s === f ? jourMois(s) : `${jourUTC(s).getUTCDate()}–${jourMois(f)}`, tip: duAu(s, f)});
      s = ajouteJ(f, 1);
    }
    // Étiquettes courtes quand il y a beaucoup de semaines : le premier jour seulement
    if(l.length > 6) l.forEach(x => { x.l = jourMois(x.du); });
  } else {
    for(let s = debutMois(p.du); s <= p.au; s = debutMois(s, 1)){
      const du = s < p.du ? p.du : s, au = finMois(s) > p.au ? p.au : finMois(s);
      l.push({du, au, l: moisCourt(s) + (memeAn(p.du, p.au) ? '' : ' ' + s.slice(2, 4)), tip: moisAn(s)});
    }
  }
  return l;
}
// Graduation lisible : 1, 2, 2,5 ou 5 fois une puissance de 10
function graduation(v){
  if(!(v > 0)) return {max: 4, pas: 1};
  const brut = v / 4, p = Math.pow(10, Math.floor(Math.log10(brut))), r = brut / p;
  const pas = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * p;
  return {max: Math.ceil(v / pas) * pas, pas};
}
const NS = 'http://www.w3.org/2000/svg';
// Largeur du dessin : celle de son cadre (1 unité = 1 pixel, pour que le texte garde sa taille sur téléphone), plafonnée
const largeur = (box, max) => Math.max(260, Math.min(max, Math.round(box.clientWidth) || max));
function el(nom, att, parent){ const e = document.createElementNS(NS, nom); for(const k in att) e.setAttribute(k, att[k]); if(parent) parent.appendChild(e); return e; }
// Barre arrondie en haut seulement (le bas reste posé sur l'axe ou sur la part du dessous)
const barre = (x, y, w, h, r) => { r = Math.min(r, h, w / 2);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`; };

function graphePeriode(){
  const n = Date.now(), m = mesure, f = MESURES[m], u = UNITE[m];
  const titres = {h: T('Heures de cours', 'Horas de clase'), e: T('Recettes', 'Ingresos'), c: T('Nombre de cours', 'Número de clases')};
  const l = tranches(periode);
  const pas = l.length && l[0].du === l[0].au ? T('jour par jour', 'día por día') : nbJours(periode.du, periode.au) <= 92 ? T('semaine par semaine', 'semana por semana') : T('mois par mois', 'mes por mes');
  $('#tdb-g1-titre').textContent = `${titres[m]}, ${pas}`;
  $('#tdb-g1-sous').textContent = T('Sur une semaine\u00a0: une barre par jour\u00a0; jusqu\'à trois mois\u00a0: une par semaine\u00a0; au-delà\u00a0: une par mois.', 'En una semana: una barra por día; hasta tres meses: una por semana; más allá: una por mes.');
  for(const t of l){
    const ici = cours.filter(c => c.date >= t.du && c.date <= t.au);
    const s = (cond, fmtF) => ici.filter(c => cond(c, n) && c.f === fmtF).reduce((a, c) => a + f(c), 0);
    t.v = [s(fait, 'visio'), s(fait, 'pres'), s(prevu, 'visio'), s(prevu, 'pres')];
    t.tot = t.v.reduce((a, b) => a + b, 0);
  }
  const box = $('#tdb-g1'); box.innerHTML = '';
  const W = largeur(box, 640), H = 260, G = 50, B = 222, top = 26, {max, pas: g} = graduation(Math.max(...l.map(t => t.tot)));
  const y = v => B - v / max * (B - top);
  const svg = el('svg', {viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${titres[m]}${DP} ${l.map(t => `${t.tip}, ${u(t.tot)}`).join(' ; ')}`}, box);
  // Hachures du prévu, chacune dans la couleur de son format
  const motif = (id, c) => `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="fond-h"/><rect width="3" height="7" class="${c}"/></pattern>`;
  el('defs', {}, svg).innerHTML = motif('tdb-hach-v', 'visio') + motif('tdb-hach-p', 'pres');
  const grille = el('g', {class: 'grille'}, svg);
  for(let v = 0; v <= max + 1e-9; v += g){
    el('line', {x1: G, x2: W, y1: y(v), y2: y(v)}, grille);
    el('text', {x: G - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'axe'}, svg).textContent = m === 'c' ? v : u(v);
  }
  // Valeurs au-dessus des barres et noms sous l'axe seulement s'ils ont la place (sinon, la bulle et le tableau les donnent)
  const bande = (W - G) / l.length, w = Math.min(56, bande * .62), etiquettes = bande >= 66, pasNoms = Math.ceil(66 / bande);
  const styles = ['visio', 'pres', 'prevu-v', 'prevu-p'];
  l.forEach((t, i) => {
    const x = G + i * bande + (bande - w) / 2;
    el('rect', {x: G + i * bande, y: top - 12, width: bande, height: B - top + 12, class: 'cible', 'data-tip':
      `<b>${esc(t.tip)}</b><br>${T('Visio', 'En línea')}${DP} ${u(t.v[0])}<br>${T('Présentiel', 'En persona')}${DP} ${u(t.v[1])}`
      + (t.v[2] + t.v[3] ? `<br>${T('Prévu', 'Previsto')}${DP} ${u(t.v[2] + t.v[3])}` : '')}, svg);
    // Parts empilées de bas en haut, 2 px d'écart ; la dernière part non vide a le haut arrondi
    const haut = t.v.reduce((k, v, j) => v ? j : k, -1);
    let base = 0;
    t.v.forEach((v, j) => {
      if(!v) return;
      const y0 = y(base), y1 = y(base + v) , h = y0 - y1 - (base ? 2 : 0);
      if(h > 0) el('path', {d: j === haut ? barre(x, y1, w, h, 4) : `M${x},${y1 + h}V${y1}H${x + w}V${y1 + h}Z`, class: 'part ' + styles[j]}, svg);
      base += v;
    });
    if(etiquettes && t.tot) el('text', {x: x + w / 2, y: y(t.tot) - 8, 'text-anchor': 'middle', class: 'val'}, svg).textContent =
      u(t.tot) + (!t.v[0] && !t.v[1] ? ' ' + (m === 'h' ? T(t.tot > 1 ? 'prévues' : 'prévue', t.tot > 1 ? 'previstas' : 'prevista') : m === 'e' ? T('prévus', 'previstos') : T(t.tot > 1 ? 'prévus' : 'prévu', t.tot > 1 ? 'previstas' : 'prevista')) : '');
    if(i % pasNoms === 0)
      el('text', {x: x + w / 2, y: B + 20, 'text-anchor': 'middle', class: 'axe'}, svg).textContent = t.l;
  });
  if(!l.some(t => t.tot)) el('text', {x: (W + G) / 2, y: (B + top) / 2, 'text-anchor': 'middle', class: 'vide'}, svg).textContent = T('Aucun cours sur cette période', 'Ninguna clase en este período');
  $('#tdb-t1').innerHTML = `<table><thead><tr><th scope="col"></th><th scope="col" class="n">${T('Visio', 'En línea')}</th><th scope="col" class="n">${T('Présentiel', 'En persona')}</th><th scope="col" class="n">${T('Prévu', 'Previsto')}</th><th scope="col" class="n">Total</th></tr></thead><tbody>`
    + l.map(t => `<tr><th scope="row">${esc(t.tip)}</th><td class="n">${u(t.v[0])}</td><td class="n">${u(t.v[1])}</td><td class="n">${t.v[2] + t.v[3] ? u(t.v[2] + t.v[3]) : '–'}</td><td class="n">${u(t.tot)}</td></tr>`).join('') + '</tbody></table>';
}

// --- Visio ou présentiel ---
function face(a){
  const v = a.faits.filter(c => c.f !== 'pres'), p = a.faits.filter(c => c.f === 'pres');
  const h = l => l.reduce((s, c) => s + MESURES.h(c), 0), e = l => l.reduce((s, c) => s + prixDe(c), 0);
  const tr = p.reduce((s, c) => s + trajetDe(c), 0) / 60;
  const [hv, hp, ev, ep] = [h(v), h(p), e(v), e(p)];
  const box = $('#tdb-face');
  if(!a.faits.length){ box.innerHTML = `<p class="muted">${T('Aucun cours fait sur cette période.', 'Ninguna clase dictada en este período.')}</p>`; return; }
  const parH = (x, y) => y ? euros(x / y) : '–';
  const ligne = (lib, a1, a2, fort) => `<div class="rang" role="row"><div class="lib${fort ? ' fort' : ''}" role="rowheader">${lib}</div><div class="n${fort ? ' fort' : ''}" role="cell">${a1}</div><div class="n${fort ? ' fort' : ''}" role="cell">${a2}</div></div>`;
  const petit = t => `<small>${t}</small>`;
  const total = hv + hp + tr;
  box.innerHTML = `
    <div class="tdb-face" role="table" aria-label="${T('Comparaison visio et présentiel', 'Comparación en línea y en persona')}">
      <div class="rang" role="row"><div class="lib" role="columnheader"></div><div class="t" role="columnheader"><i class="visio"></i>${T('Visio', 'En línea')}</div><div class="t" role="columnheader"><i class="pres"></i>${T('Présentiel', 'En persona')}</div></div>
      ${ligne(T('Cours', 'Clases'), v.length, p.length)}
      ${ligne(T('Heures de cours', 'Horas de clase'), heures(hv) + petit(pc(hv, hv + hp) + '\u00a0%'), heures(hp) + petit(pc(hp, hv + hp) + '\u00a0%'))}
      ${ligne(T('Temps de trajet', 'Tiempo de trayecto'), '–', heures(tr) + (p.length ? petit(heures(tr / p.length) + ' ' + T('par cours', 'por clase')) : ''))}
      ${ligne(T('Recettes', 'Ingresos'), euros(ev) + petit(pc(ev, ev + ep) + '\u00a0%'), euros(ep) + petit(pc(ep, ev + ep) + '\u00a0%'))}
      ${ligne(T('Une heure de cours rapporte', 'Una hora de clase deja'), parH(ev, hv), parH(ep, hp))}
      ${ligne(`${T('Une heure de travail rapporte', 'Una hora de trabajo deja')}<br><span class="note">${T('trajet compris', 'con el trayecto')}</span>`, parH(ev, hv), parH(ep, hp + tr), true)}
    </div>
    <p class="tdb-titre-barre">${T('Votre temps', 'Tu tiempo')}${DP} ${heures(total)} ${T('en tout', 'en total')}</p>
    <div class="tdb-barre100" aria-hidden="true">${[['visio', hv, T('Visio', 'En línea')], ['pres', hp, T('Prés.', 'Pers.')], ['trajet', tr, T('Trajet', 'Trayecto')]]
      .filter(x => x[1] > 0).map(([c, x, lib]) => `<span class="${c}" style="flex:${x}">${x / total >= .2 ? lib + ' ' + heures(x) : ''}</span>`).join('')}</div>
    <p class="tdb-titre-barre">${T('Vos recettes', 'Tus ingresos')}${DP} ${euros(ev + ep)}</p>
    <div class="tdb-barre100" aria-hidden="true">${[['visio', ev, T('Visio', 'En línea')], ['pres', ep, T('Présentiel', 'En persona')]]
      .filter(x => x[1] > 0).map(([c, x, lib]) => `<span class="${c}" style="flex:${x}">${x / (ev + ep) >= .2 ? lib + ' ' + euros(x) : ''}</span>`).join('')}</div>
    <div class="legende-g"><span><i class="visio"></i>${T('En visio', 'En línea')}</span><span><i class="pres"></i>${T('En présentiel', 'En persona')}</span><span><i class="trajet"></i>${T('Trajet', 'Trayecto')}</span></div>
    ${hp && hv ? `<p class="tdb-lecture">${T(`Sur cette période, le présentiel prend <b>${pc(hp + tr, total)}\u00a0% de votre temps</b> (trajet compris) pour <b>${pc(ep, ev + ep)}\u00a0% des recettes</b>.`,
      `En este período, las clases en persona ocupan <b>el ${pc(hp + tr, total)}\u00a0% de tu tiempo</b> (con el trayecto) y dejan <b>el ${pc(ep, ev + ep)}\u00a0% de los ingresos</b>.`)}</p>` : ''}`;
}

// --- Recettes des 12 derniers mois (jusqu'au mois de la fin de la période, sans dépasser le mois en cours) ---
function douzeMois(){
  const n = Date.now(), auj = maintenant().date, fin = debutMois(periode.au < auj ? periode.au : auj);
  const mois = Array.from({length: 12}, (_, i) => debutMois(fin, i - 11));
  const total = du => cours.filter(c => c.date >= du && c.date <= finMois(du) && fait(c, n)).reduce((s, c) => s + prixDe(c), 0);
  const cette = mois.map(total), avant = mois.map(s => total(debutMois(s, -12)));
  const anA = mois[11].slice(0, 4);
  $('#tdb-g2-sous').textContent = T(`Recettes de chaque mois jusqu'à ${nomMois(fin)} ${anA}, comparées aux mêmes mois un an plus tôt.`, `Ingresos de cada mes hasta ${nomMois(fin)} de ${anA}, comparados con los mismos meses un año antes.`);
  $('#tdb-g2-leg').innerHTML = `<span><i class="ligne"></i>${T('Ces 12 mois', 'Estos 12 meses')}</span><span><i class="ligne avant"></i>${T('Un an plus tôt', 'Un año antes')}</span>`;
  const box = $('#tdb-g2'); box.innerHTML = '';
  const W = largeur(box, 520), H = 250, G = 54, B = 214, top = 18, {max, pas} = graduation(Math.max(...cette, ...avant));
  const x = i => G + 12 + i * (W - G - 24) / 11, y = v => B - v / max * (B - top);
  const etiquette = s => moisCourt(s) + (s.slice(5, 7) === '01' || s === mois[0] ? ' ' + s.slice(2, 4) : '');
  const svg = el('svg', {viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': mois.map((s, i) => `${moisAn(s)} ${euros(cette[i])}`).join(' ; ')}, box);
  const grille = el('g', {class: 'grille'}, svg);
  for(let v = 0; v <= max + 1e-9; v += pas){ el('line', {x1: G, x2: W, y1: y(v), y2: y(v)}, grille); el('text', {x: G - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'axe'}, svg).textContent = euros(v); }
  const ligne = (d, c) => el('path', {d: d.map((v, i) => (i ? 'L' : 'M') + x(i) + ',' + y(v)).join(''), class: c}, svg);
  ligne(avant, 'courbe avant');
  ligne(cette, 'courbe');
  mois.forEach((s, i) => {
    if(W >= 480 || i % 2 === 1 || i === 11) el('text', {x: x(i), y: B + 20, 'text-anchor': 'middle', class: 'axe'}, svg).textContent = etiquette(s);
    el('circle', {cx: x(i), cy: y(cette[i]), r: 4.5, class: 'point'}, svg);
    el('rect', {x: x(i) - 18, y: top, width: 36, height: B - top, class: 'cible', 'data-tip': `<b>${moisAn(s)}</b>${DP} ${euros(cette[i])}<br>${moisAn(debutMois(s, -12))}${DP} ${euros(avant[i])}`}, svg);
  });
  el('text', {x: x(11) - 6, y: y(cette[11]) - 10, 'text-anchor': 'end', class: 'val'}, svg).textContent = euros(cette[11]);
  $('#tdb-t2').innerHTML = `<table><thead><tr><th scope="col"></th><th scope="col" class="n">${T('Recettes', 'Ingresos')}</th><th scope="col" class="n">${T('Un an plus tôt', 'Un año antes')}</th></tr></thead><tbody>`
    + mois.map((s, i) => `<tr><th scope="row">${moisAn(s)}</th><td class="n">${euros(cette[i])}</td><td class="n">${euros(avant[i])}</td></tr>`).join('') + '</tbody></table>';
}

// --- Durées, et élèves avec ou sans compte ---
function rangs(a){
  const rang = (lib, x, tot, val) => `<div class="tdb-rang"><span>${lib}</span><span class="tdb-piste"><span style="width:${pc(x, tot)}%"></span></span><b>${val}</b></div>`;
  const nb = d => a.faits.filter(c => c.d === d).length;
  $('#tdb-durees').innerHTML = [[60, '1 h'], [45, '45 min'], [30, '30 min']].map(([d, lib]) => rang(lib, nb(d), a.c, pluriel(nb(d), T('cours', 'clase'), T('cours', 'clases')))).join('');
  const avecC = a.faits.filter(c => c.eleve).reduce((s, c) => s + MESURES.h(c), 0), sans = a.h - avecC;
  $('#tdb-comptes').innerHTML = rang(T('Avec', 'Con'), avecC, a.h, heures(avecC)) + rang(T('Sans', 'Sin'), sans, a.h, heures(sans));
}

// --- Cours selon le jour et le moment de la journée ---
const NIVEAUX = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'];   // du plus clair (aucun cours) au plus foncé (le plus de cours)
function chaleur(a){
  const moments = [[0, 12 * 60, T('Matin', 'Mañana'), '– 12 h'], [12 * 60, 14 * 60, T('Midi', 'Mediodía'), '12 h – 14 h'],
    [14 * 60, 17 * 60, T('Après-midi', 'Tarde'), '14 h – 17 h'], [17 * 60, 19 * 60, T('Fin d\'après-midi', 'Final de la tarde'), '17 h – 19 h'],
    [19 * 60, 24 * 60, T('Soir', 'Noche'), '19 h –']];
  const plages = j => (reglages.plages || {})[j] || [];
  const jours = [1, 2, 3, 4, 5, 6, 0].filter(j => j || plages(0).length || a.faits.some(c => jds(c.date) === 0));
  const compte = {};
  a.faits.forEach(c => { const m = moments.findIndex(([de, au]) => min(c.h) >= de && min(c.h) < au); compte[jds(c.date) + ':' + m] = (compte[jds(c.date) + ':' + m] || 0) + 1; });
  const max = Math.max(1, ...Object.values(compte));
  const nomJ = j => jourCourt(ajouteJ('2026-12-13', j));   // le 13 décembre 2026 est un dimanche
  const hors = (j, [de, au]) => !plages(j).some(p => min(p.de) < au && de < min(p.a));
  $('#tdb-chaleur').innerHTML = `<table><thead><tr><th scope="col"><span class="sr-only">${T('Moment', 'Momento')}</span></th>${jours.map(j => `<th scope="col">${nomJ(j)}</th>`).join('')}</tr></thead><tbody>`
    + moments.map((m, i) => `<tr><th scope="row">${m[2]}<small>${m[3]}</small></th>${jours.map(j => {
      const v = compte[j + ':' + i] || 0, cl = v ? NIVEAUX[Math.max(1, Math.ceil(v / max * 5))] : hors(j, m) ? 'hors' : 'n0';
      return `<td class="${cl}">${v}${cl === 'hors' ? `<span class="sr-only"> (${T('hors des plages', 'fuera de los horarios')})</span>` : ''}</td>`; }).join('')}</tr>`).join('')
    + '</tbody></table>';
}

// --- Par élève (tableau triable, comme ceux de l'Administration) ---
const NOMBRES = [T('du plus petit au plus grand', 'de menor a mayor'), T('du plus grand au plus petit', 'de mayor a menor')];
const COL_ELEVES = {
  nom: {nom: T('Élève', 'Estudiante'), val: x => x.nom, ordre: ORDRE.texte},
  cours: {nom: T('Cours', 'Clases'), val: x => x.c, ordre: NOMBRES},
  heures: {nom: T('Heures', 'Horas'), val: x => x.h, ordre: NOMBRES},
  recettes: {nom: T('Recettes', 'Ingresos'), val: x => x.e, ordre: NOMBRES},
  dernier: {nom: T('Dernier cours', 'Última clase'), val: x => x.dernier, ordre: ORDRE.date}
};
function lignesEleves(){
  const a = chiffres(periode, Date.now()), par = {};
  a.faits.forEach(c => { const k = cleDe(c), x = par[k] || (par[k] = {cle: k, nom: nomDe(k, c), c: 0, h: 0, e: 0, dernier: '', pres: false});
    x.c++; x.h += MESURES.h(c); x.e += prixDe(c); if(c.date >= x.dernier){ x.dernier = c.date; x.pres = c.f === 'pres'; } });
  return Object.values(par).map(x => ({...x, sansCompte: !eleves.some(e => e.email === x.cle), nouveau: a.nouveaux.includes(x.cle)}));
}
function tableauEleves(){
  const l = trier(lignesEleves(), triEleves, COL_ELEVES), box = $('#tdb-eleves');
  if(!l.length){ box.innerHTML = `<p class="muted">${T('Aucun cours fait sur cette période.', 'Ninguna clase dictada en este período.')}</p>`; return; }
  const hMax = Math.max(...l.map(x => x.h));
  const mob = t => `<span class="lib-mob">${t}</span>`;
  box.innerHTML = menuTri(triEleves, COL_ELEVES) + `<div class="tab-wrap"><table class="tab tab-tdb"><thead><tr>
    ${enTete(triEleves, COL_ELEVES, 'nom')}${enTete(triEleves, COL_ELEVES, 'cours', 'n')}${enTete(triEleves, COL_ELEVES, 'heures', 'n')}${enTete(triEleves, COL_ELEVES, 'recettes', 'n')}${enTete(triEleves, COL_ELEVES, 'dernier')}
    </tr></thead><tbody>${l.map(x => `<tr>
      <td><span class="nom">${esc(x.nom)}</span>${x.sansCompte ? `<span class="etiq sans-compte">${T('Sans compte', 'Sin cuenta')}</span>` : ''}${x.nouveau ? `<span class="pill nouveaute">${T('Nouveau', 'Nuevo')}</span>` : ''}</td>
      <td class="n">${x.c}${mob(' ' + T('cours', x.c > 1 ? 'clases' : 'clase'))}</td>
      <td class="n">${heures(x.h)}<span class="mini-barre" aria-hidden="true"><i style="width:${pc(x.h, hMax)}%"></i></span></td>
      <td class="n">${euros(x.e)}</td>
      <td class="dernier">${mob(T('Dernier cours\u00a0: ', 'Última clase: '))}${jourMois(x.dernier)}${x.pres ? ` <span class="note">${T('présentiel', 'en persona')}</span>` : ''}</td>
    </tr>`).join('')}</tbody></table></div>`;
}

// --- À surveiller ---
function veille(a, n){
  const auj = maintenant().date, limite = ajouteJ(auj, -28);
  // Élèves (actifs) et personnes sans compte sans cours depuis 4 semaines, et sans cours prévu
  const dernier = {}, aVenir = new Set();
  cours.forEach(c => { const k = cleDe(c);
    if(fait(c, n) && (!dernier[k] || c.date > dernier[k])) dernier[k] = c.date;
    if(prevu(c, n) || c.statut === 'demande') aVenir.add(k); });
  const suivis = [...eleves.filter(e => e.actif !== false).map(e => e.email), ...contacts.map(k => 'c:' + k.id)];
  const calmes = suivis.filter(k => dernier[k] && dernier[k] < limite && !aVenir.has(k)).sort((x, y) => dernier[x] < dernier[y] ? -1 : 1);
  const liste = (l, f) => `<ul>${l.slice(0, 5).map(f).join('')}${l.length > 5 ? `<li>${T(`et ${l.length - 5} autres`, `y ${l.length - 5} más`)}</li>` : ''}</ul>`;
  // Annulations (demandes retirées comprises : le site ne les distingue pas encore)
  const annules = a.dans.filter(c => c.statut === 'annule');
  const tard = annules.filter(c => c.modifie && c.modifie.toMillis && c.quand && c.quand.toMillis && c.quand.toMillis() - c.modifie.toMillis() < 24 * 3600e3);
  const parEleve = annules.filter(c => c.annulePar === 'eleve').length;
  const base = a.faits.length + a.prevus.length + annules.length;
  // Demandes des élèves (cours de la période demandés par un élève)
  const dem = a.dans.filter(c => c.par === 'eleve');
  const nbS = s => dem.filter(c => c.statut === s).length;
  // Plages occupées : heures des cours faits sur les heures proposées aux élèves, jours passés de la période
  let propose = 0;
  for(let s = periode.du; s <= periode.au && s <= auj; s = ajouteJ(s, 1)){
    if((reglages.fermes || []).some(f => s >= f.du && s <= f.au)) continue;
    for(const p of (reglages.plages || {})[jds(s)] || []){
      const de = min(p.de), au = min(p.a);
      const pris = indispos.filter(x => x.date === s).reduce((t, x) => t + Math.max(0, Math.min(au, min(x.a)) - Math.max(de, min(x.de))), 0);
      propose += Math.max(0, au - de - pris);
    }
  }
  const occupe = a.faits.reduce((s, c) => s + (c.d || 0), 0);
  // Exercices (résultats enregistrés sur la période, sauf les vôtres) et livres
  const res = resultatsPeriode && resultatsPeriode.cle === periode.du + periode.au ? resultatsPeriode : null;
  const enDate = v => v && v.toDate ? v.toDate() : null;
  const debutP = new Date(instant(periode.du, 0)), finP = new Date(instant(ajouteJ(periode.au, 1), 0));
  const pretes = prets.filter(p => { const d = enDate(p.debut); return d && d >= debutP && d < finP; }).length;
  const retard = prets.filter(p => !p.rendu && enDate(p.retour) && enDate(p.retour) < new Date()).length;
  const actifs = eleves.filter(e => e.actif !== false).length;
  const carte = (titre, gros, corps) => `<div class="card"><h4>${titre}</h4><span class="gros">${gros}</span>${corps}</div>`;
  $('#tdb-veille').innerHTML =
    carte(T('Élèves sans cours depuis 4 semaines', 'Estudiantes sin clase desde hace 4 semanas'), pluriel(calmes.length, T('élève', 'estudiante'), T('élèves', 'estudiantes')),
      (calmes.length ? liste(calmes, k => `<li>${esc(nomDe(k))}${DP} ${T('dernier cours le', 'última clase el')} ${jourMois(dernier[k])}</li>`) : '')
      + `<p class="note">${T('En ce moment, sans cours prévu ni demande en attente. Les élèves suspendus ne sont pas comptés.', 'En este momento, sin clase prevista ni solicitud pendiente. No se cuentan los estudiantes suspendidos.')}</p>`)
    + carte(T('Cours annulés', 'Clases canceladas'), pluriel(annules.length, T('cours', 'clase'), T('cours', 'clases')),
      (annules.length ? `<ul><li>${[parEleve ? T(`${parEleve} par ${parEleve > 1 ? 'des élèves' : 'un élève'}`, `${parEleve} por ${parEleve > 1 ? 'estudiantes' : 'un estudiante'}`) : '', annules.length - parEleve ? T(`${annules.length - parEleve} par vous`, `${annules.length - parEleve} por ti`) : ''].filter(Boolean).join(', ')}</li><li>${T(`${tard.length} à moins de 24 h du cours`, `${tard.length} a menos de 24 h de la clase`)}</li></ul>
        <span class="note-score ${pc(annules.length, base) >= 15 ? 'non' : pc(annules.length, base) >= 5 ? 'moyen' : 'oui'}">${pc(annules.length, base)}\u00a0% ${T('des cours prévus', 'de las clases previstas')}</span>` : '')
      + `<p class="note">${T('Demandes retirées par un élève comprises. Non comptés dans les heures ni les recettes.', 'Incluye las solicitudes retiradas por un estudiante. No se cuentan en las horas ni en los ingresos.')}</p>`)
    + carte(T('Demandes de cours des élèves', 'Solicitudes de clase de los estudiantes'), pluriel(dem.length, T('demande', 'solicitud'), T('demandes', 'solicitudes')),
      dem.length ? `<ul><li>${T(`${nbS('confirme')} acceptée${s_(nbS('confirme'))}, ${nbS('refuse')} refusée${s_(nbS('refuse'))}`, `${nbS('confirme')} aceptada${s_(nbS('confirme'))}, ${nbS('refuse')} rechazada${s_(nbS('refuse'))}`)}</li>`
        + (nbS('demande') ? `<li>${T(`${nbS('demande')} en attente`, `${nbS('demande')} pendiente${s_(nbS('demande'))}`)}</li>` : '')
        + (nbS('annule') ? `<li>${T(`${nbS('annule')} retirée${s_(nbS('annule'))} ou annulée${s_(nbS('annule'))}`, `${nbS('annule')} retirada${s_(nbS('annule'))} o cancelada${s_(nbS('annule'))}`)}</li>` : '') + '</ul>' : '')
    + carte(T('Vos plages occupées par des cours', 'Tus horarios ocupados por clases'), propose ? pc(occupe, propose) + '\u00a0%' : '–',
      `<p>${propose ? T(`${heures(occupe / 60)} de cours sur ${heures(propose / 60)} de plages proposées aux élèves (jours fermés et indisponibilités retirés), jusqu'à aujourd'hui.`, `${heures(occupe / 60)} de clase de ${heures(propose / 60)} de horarios propuestos a los estudiantes (sin los días cerrados ni los bloqueos), hasta hoy.`)
        : T('Aucune plage proposée aux élèves sur les jours passés de la période.', 'Ningún horario propuesto en los días pasados del período.')}</p>`)
    + carte(T('Exercices et livres des élèves', 'Ejercicios y libros de los estudiantes'), res ? pluriel(res.nb, T('exercice', 'ejercicio'), T('exercices', 'ejercicios')) : '…',
      `<ul>${res ? `<li>${T(`faits par ${res.eleves} élève${s_(res.eleves)} sur ${actifs} avec un compte`, `hechos por ${res.eleves} de ${actifs} estudiantes con cuenta`)}</li>` : ''}
        <li>${T(`${pretes} livre${s_(pretes)} prêté${s_(pretes)} sur la période`, `${pretes} libro${s_(pretes)} prestado${s_(pretes)} en el período`)}</li>
        <li>${retard ? `<b class="tdb-retard">${T(`${retard} en retard en ce moment`, `${retard} vencido${s_(retard)} en este momento`)}</b>` : T('aucun en retard en ce moment', 'ninguno vencido en este momento')}</li></ul>`);
  if(!res) lireResultats();
}
// Résultats d'exercices de la période (lus à part : ils peuvent être nombreux), sans ceux de l'administratrice
async function lireResultats(){
  const p = periode, cle = p.du + p.au;
  try {
    const q = await getDocs(query(collection(db, 'resultats'),
      where('date', '>=', Timestamp.fromMillis(instant(p.du, 0))), where('date', '<', Timestamp.fromMillis(instant(ajouteJ(p.au, 1), 0)))));
    const l = q.docs.map(d => d.data()).filter(r => r.email !== moi.email);
    resultatsPeriode = {cle, nb: l.length, eleves: new Set(l.map(r => r.email)).size};
  } catch(err){ console.error(err); resultatsPeriode = {cle, nb: 0, eleves: 0}; }
  if(periode.du + periode.au === cle) veille(chiffres(periode, Date.now()), Date.now());
}

// --- Pour la déclaration : l'année de la fin de la période, par mois ou par trimestre ---
function declaration(){
  const n = Date.now(), auj = maintenant().date, an = (periode.au < auj ? periode.au : auj).slice(0, 4);
  const groupes = rythme === 'mois'
    ? Array.from({length: 12}, (_, i) => { const du = `${an}-${String(i + 1).padStart(2, '0')}-01`; return {du, au: finMois(du), lib: Maj(nomMois(du))}; })
    : [1, 2, 3, 4].map(t => { const du = `${an}-${String(t * 3 - 2).padStart(2, '0')}-01`; return {du, au: finMois(debutMois(du, 2)), lib: T(`${t}${t > 1 ? 'e' : 'er'} trimestre`, `${t}.${t === 1 || t === 3 ? 'er' : 'º'} trimestre`)}; });
  let tc = 0, te = 0;
  const lignes = groupes.map(g => {
    if(g.du > auj) return `<tr><td>${g.lib}</td><td class="n">–</td><td class="n">–</td></tr>`;
    const l = cours.filter(c => c.date >= g.du && c.date <= g.au && fait(c, n)), e = l.reduce((s, c) => s + prixDe(c), 0);
    tc += l.length; te += e;
    const enCours = auj <= g.au ? ` <span class="note">(${T('au', 'al')} ${jourMois(auj)})</span>` : '';
    return `<tr><td>${g.lib}${enCours}</td><td class="n">${l.length}</td><td class="n">${euros(e)}</td></tr>`;
  });
  $('#tdb-declare').innerHTML = `<table><thead><tr><th scope="col">${an}</th><th scope="col" class="n">${T('Cours', 'Clases')}</th><th scope="col" class="n">${T('Montant', 'Monto')}</th></tr></thead>
    <tbody>${lignes.join('')}</tbody><tfoot><tr><td>Total</td><td class="n">${tc}</td><td class="n">${euros(te)}</td></tr></tfoot></table>`;
}

// --- Fichiers CSV (faits dans le navigateur ; point-virgule et virgule décimale, pour un tableur en français) ---
function telecharger(nom, lignes){
  const cellule = v => { let s = String(v ?? '');
    if(/^[=+\-@\t\r]/.test(s)) s = "'" + s;   // pas de formule dans un tableur
    return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const txt = '\ufeff' + lignes.map(l => l.map(cellule).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], {type: 'text/csv;charset=utf-8'}));
  a.download = nom;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const nombre = x => String(Math.round(x * 100) / 100).replace('.', ',');
const nomFichier = q => `${q}-${periode.du}-${periode.au}.csv`;
function csvEleves(){
  const l = trier(lignesEleves(), triEleves, COL_ELEVES);
  telecharger(nomFichier(T('eleves', 'estudiantes')), [[T('Élève', 'Estudiante'), T('Sans compte', 'Sin cuenta'), T('Cours', 'Clases'), T('Heures', 'Horas'), T('Recettes (€)', 'Ingresos (€)'), T('Dernier cours', 'Última clase')],
    ...l.map(x => [x.nom, x.sansCompte ? T('oui', 'sí') : '', x.c, nombre(x.h), nombre(x.e), x.dernier])]);
}
function csvCours(){
  const l = chiffres(periode, Date.now()).faits.sort((a, b) => (a.date + a.h).localeCompare(b.date + b.h));
  telecharger(nomFichier(T('cours', 'clases')), [[T('Date', 'Fecha'), T('Heure', 'Hora'), T('Élève', 'Estudiante'), T('Durée (min)', 'Duración (min)'), T('Format', 'Modalidad'), T('Prix (€)', 'Precio (€)')],
    ...l.map(c => [c.date, c.h, nomDe(cleDe(c), c), c.d, c.f === 'pres' ? T('présentiel', 'en persona') : T('visio', 'en línea'), nombre(prixDe(c))])]);
}
