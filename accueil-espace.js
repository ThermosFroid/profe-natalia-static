// Accueil de l'espace élève (espace.html, une fois connecté) : prochain cours, « Esta semana », repaso ou défi du jour,
// « Mi viaje » et derniers résultats. Tout est calculé ici à partir de ce que l'élève peut déjà lire (sa fiche, ses résultats,
// ses cours, ses prêts) ; seul le repaso enregistre quelque chose (collection repasos, un document par élève).
//
// Un exercice est « réussi » à partir de 75 % à son meilleur score. Le voyage avance d'une ville tous les PAS exercices réussis.
//
// Repaso : les phrases à trou manquées dans les exercices. Réussie une fois, une phrase revient une semaine plus tard ; réussie
// deux fois de suite, elle est acquise ; manquée, elle revient le lendemain. Refaire l'exercice compte aussi. Sans phrase à revoir :
// le défi du jour, trois phrases tirées des exercices réussis ; une erreur y entre dans le repaso.
import {
  db, T, esc, erreur, nomPage, pastille, doc, getDoc, getDocs, setDoc, collection, query, where, serverTimestamp, Timestamp
} from './firebase.js?v=56aec694';
import { quandPret } from './espace.js?v=b2e3989f';
import { CATALOGUE } from './catalogue-exercices.js?v=e1a30d5c';
import { VILLES, SCENES, COTE, PAS, xy } from './voyage.js?v=fc592077';
import { SEMANAS, ordreSemanas } from './semanas.js?v=4f75b51b';

const ES = document.documentElement.lang === 'es', LOC = ES ? 'es-CO' : 'fr-FR', L = ES ? 1 : 0;
const JOUR = 24 * 3600e3, SEMAINE = 7 * JOUR, REUSSI = .75;
const $ = id => document.getElementById(id);
// Espaces insécables du français, dans les textes écrits ici ou lus dans voyage.js et semanas.js
const nb = t => ES ? t : t.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const maj = s => s ? s[0].toUpperCase() + s.slice(1) : s;

// --- Dates : l'agenda est toujours à l'heure de Paris ---
const jourParis = ms => new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Paris'}).format(new Date(ms));
const jourUTC = s => { const [a, m, j] = s.split('-').map(Number); return new Date(Date.UTC(a, m - 1, j)); };
const AUJ = jourParis(Date.now());
const ecart = s => Math.round((jourUTC(s) - jourUTC(AUJ)) / JOUR);  // en jours, négatif dans le passé
// En français, le premier du mois s'écrit « 1er »
const ecrire = (s, o) => { const t = jourUTC(s).toLocaleDateString(LOC, {timeZone: 'UTC', ...o}); return ES ? t : t.replace(/(^| )1 /, '$11er '); };
const heure = m => ES ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` : `${Math.floor(m / 60)}\u00a0h${m % 60 ? '\u00a0' + String(m % 60).padStart(2, '0') : ''}`;
// « aujourd'hui », « hier », « dimanche », puis « 17 déc. »
function quandCourt(ms){
  const s = jourParis(ms), n = -ecart(s);
  return n <= 0 ? T('aujourd\'hui', 'hoy') : n === 1 ? T('hier', 'ayer') : n < 7 ? T('', 'el ') + ecrire(s, {weekday: 'long'}) : ecrire(s, {day: 'numeric', month: 'short'});
}
const ms = d => d?.toMillis ? d.toMillis() : 0;

// --- Exercices du catalogue, retrouvés par leur clé (presente:tener) ou par leurs résultats (page + clé du résultat) ---
const EXOS = new Map(), PAR_RESULTAT = new Map();
CATALOGUE.forEach(g => g.cartes.forEach(c => c.etapes.forEach(e => e.ex.forEach(x => {
  const [page, ancre] = x.cle.split(':');
  // Sous le nom : le temps ou la situation, ou la catégorie quand la carte porte déjà le nom de l'exercice
  const o = {cle: x.cle, groupe: g.id, nom: maj(x.nom[L]), ou: c.titre[L] === x.nom[L] ? g.titre[L] : c.titre[L], lien: page + '.html' + (ancre ? '#' + ancre : '')};
  EXOS.set(x.cle, o);
  PAR_RESULTAT.set(page + '/' + x.res, o);
}))));

let moi, resultats, meilleurs, ouverts, memoire;

quandPret(s => {
  if(!s){
    // Déconnexion dans un autre onglet : la page est rechargée, pour ne rien laisser à l'écran (prénom, cours, livre, fenêtre du repaso)
    if(moi){ location.reload(); return; }
    document.querySelectorAll('main > section:not(.phead):not(.acces)').forEach(x => { x.hidden = true; });
    return;
  }
  // Ancienne adresse des résultats (favoris, anciens liens)
  if(location.hash === '#mes-resultats'){ location.replace('mes-resultats.html'); return; }
  moi = s;
  charger();
});

async function charger(){
  const liste = (nom, champ, v) => getDocs(query(collection(db, nom), where(champ, '==', v))).then(x => x.docs.map(d => ({id: d.id, ...d.data()})));
  const facultatif = p => p.catch(err => { console.warn(err); return null; });
  $('bonjour').textContent = `¡Hola${moi.nom ? ', ' + moi.nom.trim().split(/\s+/)[0] : ''}!`;
  $('accroche').textContent = T('Chargement…', 'Cargando…');
  let cours, prets, rep;
  try {
    [resultats, cours, prets, rep] = await Promise.all([liste('resultats', 'uid', moi.user.uid),
      facultatif(liste('cours', 'eleve', moi.email)), facultatif(liste('prets', 'eleve', moi.email)),
      facultatif(getDoc(doc(db, 'repasos', moi.email)).then(d => d.exists() ? d.data() : null))]);
  } catch(err){ $('accroche').textContent = erreur(err); return; }
  memoire = {phrases: rep?.phrases || {}, reto: rep?.reto || ''};
  resultats.sort((a, b) => ms(a.date) - ms(b.date));
  meilleurs = new Map();
  resultats.forEach(r => { const x = PAR_RESULTAT.get(r.page + '/' + r.cle); if(!x) return;
    const n = r.score / r.total, m = meilleurs.get(x.cle); if(!m || n > m.note) meilleurs.set(x.cle, {note: n, score: r.score, total: r.total}); });
  // L'administratrice voit la page comme si tout était ouvert
  ouverts = [...EXOS.keys()].filter(k => moi.admin || k in moi.ouverts);

  const premierJour = !ouverts.length && !resultats.length;
  if(cours && !moi.admin) billet(cours, prets || []);
  $('debut').hidden = !premierJour;
  // « Esta semana » sous l'en-tête ; au premier jour, après « Pour bien commencer »
  if(premierJour) $('debut').after($('semaine'));
  semaine();
  voyage();
  if(resultats.length) progres(cours || [], prets || []);
  if(!premierJour) await aujourdhui();
}

const reussi = k => (meilleurs.get(k)?.note || 0) >= REUSSI;

// --- Prochain cours (ou demande en attente) et livres empruntés ---
function billet(cours, prets){
  const min = c => { const [h, m] = c.h.split(':').map(Number); return h * 60 + m; };
  const aVenir = cours.filter(c => ms(c.quand) + c.d * 60e3 > Date.now()).sort((a, b) => ms(a.quand) - ms(b.quand));
  const c = aVenir.find(x => x.statut === 'confirme') || aVenir.find(x => x.statut === 'demande');
  const livres = prets.filter(p => !p.rendu).sort((a, b) => ms(a.retour) - ms(b.retour));
  let h;
  if(c){
    const n = ecart(c.date), a = heure(min(c)), b = heure(min(c) + c.d);
    const jour = n <= 0 ? T('Aujourd\'hui', 'Hoy') : n === 1 ? T('Demain', 'Mañana') : maj(ecrire(c.date, n < 7 ? {weekday: 'long'} : {weekday: 'long', day: 'numeric', month: 'long'}));
    h = `<div class="billet-jour">${esc(ecrire(c.date, {weekday: 'short'}))}<b>${ecrire(c.date, {day: 'numeric'})}</b>${esc(ecrire(c.date, {month: 'short'}))}</div>
      <div class="billet-quoi"><p>${c.statut === 'confirme' ? T('Votre prochain cours', 'Tu próxima clase') : T('Votre demande, en attente de réponse', 'Tu solicitud, pendiente de respuesta')}</p>
      <strong>${esc(jour)}, ${T(`de ${a} à ${b}`, `de ${a} a ${b}`)}</strong>
      <p>${c.f === 'pres' ? T('En présentiel', 'En persona') : T('En visio', 'En línea')} · <a href="mes-cours.html">${T('Voir mon agenda', 'Ver mi agenda')}</a></p></div>`;
  } else h = `<strong>${T('Pas de cours prévu pour l\'instant', 'Por ahora no hay clases programadas')}</strong>
      <p>${T('Choisissez un jour et une heure, et je vous réponds dans votre espace.', 'Elige un día y una hora, y te respondo en tu espacio.')}</p>
      <a class="btn y" href="mes-cours.html">${T('Demander un cours', 'Pedir una clase')}</a>`;
  if(livres.length){
    const p = livres[0], r = jourParis(ms(p.retour)), d = ecrire(r, {day: 'numeric', month: 'long'});
    const autres = livres.length - 1, tard = ecart(r) < 0;
    h += `<p class="billet-livre">${T('Vous avez', 'Tienes')} <b lang="es">${esc(p.titre)}</b>, ${tard ? T(`en retard depuis le ${d}`, `vencido desde el ${d}`) : T(`à rendre le ${d}`, `para devolver el ${d}`)}${
      autres ? T(`, et <a href="bibliotheque.html">${autres > 1 ? `${autres} autres livres` : 'un autre livre'}</a>`, `, y <a href="bibliotheque.html">${autres > 1 ? `${autres} libros más` : 'otro libro'}</a>`) : ''}.</p>`;
  }
  $('billet').className = 'card billet' + (c ? '' : ' vide-cours');
  $('billet').innerHTML = h;
  $('billet').hidden = false;
}

// --- Esta semana ---
// « du 21 au 27 décembre », « du 28 décembre au 3 janvier » : du lundi au dimanche
function datesSemaine(debut){
  const fin = debut + 6 * JOUR;
  const [d, f] = [debut, fin].map(x => ecrire(new Date(x).toISOString().slice(0, 10), {day: 'numeric', month: 'long'}));
  const memeMois = new Date(debut).getUTCMonth() === new Date(fin).getUTCMonth();
  return `${T('du', 'del')} ${memeMois ? d.split(' ')[0] : d} ${T('au', 'al')} ${f}`;
}
function semaine(){
  const auj = +jourUTC(AUJ), debut = auj - (new Date(auj).getUTCDay() + 6) % 7 * JOUR;
  const {lundi, ordre} = ordreSemanas(new Date(debut).getUTCFullYear()), i = ordre[(debut - lundi) / SEMAINE] - 1, s = SEMANAS[i];
  $('s-dessin').src = `${ES ? '../' : ''}assets/semanas/${String(i + 1).padStart(2, '0')}.svg`;
  $('s-dates').textContent = datesSemaine(debut);
  $('s-titre').textContent = s.titre;
  $('s-texte').textContent = nb(s.texte[L]);
  $('s-q').textContent = s.q;
  const zone = $('q-opts'), fb = $('q-fb');
  // La bonne réponse est écrite en premier : l'ordre tourne d'une semaine à l'autre
  zone.innerHTML = [0, 1, 2].map(k => `<button class="opt" type="button">${esc(s.o[(k + i) % 3])}</button>`).join('');
  zone.onclick = e => {
    const b = e.target.closest('.opt');
    if(!b) return;
    const ok = b.textContent === s.o[0];
    b.classList.add(ok ? 'good' : 'bad');
    fb.className = 'fb show ' + (ok ? 'good' : 'bad');
    fb.innerHTML = ok ? `<b lang="es">¡Eso es!</b> ${esc(nb(s.why[L]))}` : `<b lang="es">¡Casi!</b> ${T('Essayez encore.', 'Inténtalo otra vez.')}`;
    if(ok) zone.querySelectorAll('.opt').forEach(x => { x.disabled = true; }); else b.disabled = true;
    // Un bouton désactivé perd le focus : il passe à la proposition suivante, ou à l'explication
    (ok ? fb : zone.querySelector('.opt:not(:disabled)')).focus();
  };
  $('semaine').hidden = false;
}

// --- Mi viaje ---
let ici, vue, faits;
function voyage(){
  faits = [...EXOS.keys()].filter(reussi).length;
  ici = Math.min(Math.floor(faits / PAS), VILLES.length - 1);
  const fini = ici === VILLES.length - 1, f = fini ? PAS : faits % PAS, v = VILLES[ici], suite = VILLES[ici + 1], reste = PAS - f;
  const restent = T(reste > 1 ? `${reste} exercices réussis` : 'un exercice réussi', reste > 1 ? `faltan ${reste} ejercicios por superar` : 'falta un ejercicio por superar');
  $('accroche').textContent = nb(!faits ? T('Votre espace est prêt. Le voyage commence au bord de l\'Amazone.', 'Tu espacio está listo. El viaje empieza a orillas del Amazonas.')
    : fini ? T('De l\'Amazone aux Caraïbes, vous avez traversé tout le pays.', 'Del Amazonas al Caribe, cruzaste todo el país.')
    : T(`Vous voilà à ${v.n}. Encore ${restent} et vous arrivez à ${suite.n}.`, `Ya estás en ${v.n}. Te ${restent} para llegar a ${suite.n}.`));
  $('av-texte').textContent = nb(fini ? T(`Voyage terminé, avec ${VILLES.length} cartes postales dans votre album`, `Viaje terminado, con ${VILLES.length} postales en tu álbum`)
    : T(`Prochaine ville : ${suite.n}, dans ${restent}`, `Próxima ciudad: ${suite.n}, te ${restent}`));
  $('av-piste').innerHTML = Array.from({length: PAS}, (_, i) => `<i class="${i < f ? 'ok' : ''}"></i>`).join('');
  $('carte').onclick = e => { const g = e.target.closest('.ville'); if(g) aller(+g.dataset.i); };
  // Au bout du parcours, la flèche se désactive : le focus passe à l'autre
  $('v-avant').onclick = () => { aller(vue - 1); if(!vue) $('v-apres').focus(); };
  $('v-apres').onclick = () => { aller(vue + 1); if(vue === VILLES.length - 1) $('v-avant').focus(); };
  $('voyage').hidden = false;
  aller(ici);
}
function aller(i){ vue = i; dessinerCarte(); postale(); }
function dessinerCarte(){
  const pts = VILLES.map(v => xy(...v.p));
  let terre = '';
  for(let i = 0; i < COTE.length; i += 2) terre += xy(COTE[i], COTE[i + 1]).map(n => n.toFixed(1)).join() + ' ';
  // via : points de passage avant une ville, pour que le trajet reste en Colombie (courbe au lieu d'une ligne droite)
  const vers = i => { const v = (VILLES[i].via || []).map(q => xy(...q)), fin = pts[i];
    return v.length ? v.map((q, k) => { const s = v[k + 1]; return `Q${q} ${s ? [(q[0] + s[0]) / 2, (q[1] + s[1]) / 2] : fin}`; }).join('') : `L${fin}`; };
  const trajet = (a, b) => 'M' + pts[a] + Array.from({length: b - a - 1}, (_, k) => vers(a + 1 + k)).join('');
  $('carte').innerHTML = `<polygon class="terre" points="${terre}"/><text class="mer" lang="es" x="0" y="60">Mar Caribe</text><text class="mer" lang="es" x="0" y="640">Océano Pacífico</text>
    <path class="route" d="${trajet(ici, VILLES.length)}"/>${ici ? `<path class="faite" d="${trajet(0, ici + 1)}"/>` : ''}`
    + VILLES.map((v, i) => {
      const [x, y] = pts[i], dy = v.y ?? 7;
      const place = v.c === 'b' ? `x="${x + v.x}" y="${y + 38}"` : v.c === 'h' ? `x="${x - 14}" y="${y - 14}" text-anchor="end"`
        : v.c === 'd' ? `x="${x + 24}" y="${y + dy}"` : `x="${x - 24}" y="${y + dy}" text-anchor="end"`;
      const nomme = [0, ici, ici + 1, vue, VILLES.length - 1].includes(i);
      return `<g class="ville${i <= ici ? ' vue' : ''}${i === vue ? ' choisie' : ''}" data-i="${i}"><title>${v.n}</title><circle cx="${x}" cy="${y}" r="14" fill="transparent"/><circle class="anneau-v" cx="${x}" cy="${y}" r="15"/><circle class="pt" cx="${x}" cy="${y}" r="8"/>${nomme ? `<text ${place}>${v.n}</text>` : ''}</g>`;
    }).join('');
}
const VERROU = '<rect width="480" height="210" fill="var(--sky)"/><g fill="none" stroke="var(--blue)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><rect x="208" y="98" width="64" height="52" rx="8"/><path d="M221 98V80a19 19 0 0 1 38 0v18"/></g>';
function postale(){
  const v = VILLES[vue], reste = vue * PAS - faits, zone = $('postale');
  zone.innerHTML = `<svg class="scene" viewBox="0 0 480 210" aria-hidden="true">${vue <= ici ? SCENES[v.s] : VERROU}</svg><div class="texte"><h3>${v.n}</h3>`
    + (vue <= ici ? `<p>${esc(nb(v.t[L]))}</p><div class="mot-ville"><span><b lang="es">${esc(v.m)}</b><br><span class="muted">${esc(v.f[L])}</span></span></div>`
      : `<p>${T(`Encore ${reste > 1 ? `${reste} exercices réussis` : 'un exercice réussi'} pour découvrir cette carte postale.`,
        `Te ${reste > 1 ? `faltan ${reste} ejercicios por superar` : 'falta un ejercicio por superar'} para descubrir esta postal.`)}</p>`) + '</div>';
  if(vue <= ici && window.voz) zone.querySelector('.mot-ville').prepend(window.voz.btn(v.m, T('Écouter le mot', 'Escuchar la palabra')));
  $('v-num').textContent = T(`Étape ${vue + 1} sur ${VILLES.length}`, `Etapa ${vue + 1} de ${VILLES.length}`);
  $('v-avant').disabled = !vue;
  $('v-apres').disabled = vue === VILLES.length - 1;
}

// --- Mi progreso : totaux, thèmes et quatre derniers résultats ---
function progres(cours, prets){
  const finis = cours.filter(c => c.statut === 'confirme' && ms(c.quand) + c.d * 60e3 <= Date.now());
  const minutes = finis.reduce((s, c) => s + c.d, 0), h = Math.floor(minutes / 60);
  const debut = jourParis(Math.min(...[...finis.map(c => ms(c.quand)), ...resultats.map(r => ms(r.date)), ...prets.map(p => ms(p.debut))].filter(Boolean), Date.now()));
  const mois = ecrire(debut, {month: 'long', ...(ecart(debut) < -330 ? {year: 'numeric'} : {})});
  const duree = !h ? `${minutes} min` : minutes % 60 ? (ES ? `${h} h ${minutes % 60} min` : heure(minutes)) : `${h} ${T(h > 1 ? 'heures' : 'heure', h > 1 ? 'horas' : 'hora')}`;
  const s = (n, un, des) => n > 1 || (ES && !n) ? des : un;  // zéro : singulier en français, pluriel en espagnol
  const parts = [
    minutes && T(`<em>${duree}</em> de cours`, `<em>${duree}</em> de clase`),
    faits && T(`<em>${faits} ${s(faits, 'exercice', 'exercices')}</em> ${s(faits, 'réussi', 'réussis')}`, `<em>${faits} ${s(faits, 'ejercicio', 'ejercicios')}</em> ${s(faits, 'superado', 'superados')}`),
    prets.length && T(`<em>${prets.length} ${s(prets.length, 'livre', 'livres')}</em> ${s(prets.length, 'emprunté', 'empruntés')}`, `<em>${prets.length} ${s(prets.length, 'libro', 'libros')}</em> ${s(prets.length, 'prestado', 'prestados')}`)
  ].filter(Boolean);
  const fin = parts.pop();
  $('grande').innerHTML = fin ? `${T('Depuis', 'Desde')} ${mois}, ${parts.length ? parts.join(', ') + T(' et ', ' y ') : ''}${fin}.` : T('Vos premiers exercices sont faits.', 'Ya hiciste tus primeros ejercicios.');
  $('themes').innerHTML = CATALOGUE.map(g => {
    const o = ouverts.filter(k => EXOS.get(k).groupe === g.id), n = o.filter(reussi).length;
    return o.length ? `<li><div><b>${esc(g.titre[L])}</b><span class="muted">${n === o.length ? T(`${n} sur ${n}, tout réussi`, `${n} de ${n}, todo superado`)
      : T(`${n} ${s(n, 'réussi', 'réussis')} sur ${o.length} ${s(o.length, 'ouvert', 'ouverts')}`, `${n} ${s(n, 'superado', 'superados')} de ${o.length} ${s(o.length, 'abierto', 'abiertos')}`)}</span></div>
      <span class="mini-barre"><i style="width:${Math.round(n / o.length * 100)}%"></i></span></li>` : '';
  }).join('');
  $('derniers').innerHTML = resultats.slice(-4).reverse().map(r => {
    const x = PAR_RESULTAT.get(r.page + '/' + r.cle), nom = nomPage(r.page);
    // Une page retirée du site n'a plus de nom (nomPage rend son adresse) : la date seule
    const ou = x ? x.ou : nom === r.page ? '' : nom;
    return ligne('mes-resultats.html#r-' + encodeURIComponent(r.id), x ? x.nom : r.titre, (ou ? ou + ', ' : '') + quandCourt(ms(r.date) || Date.now()), pastille(r.score, r.total));
  }).join('');
  $('progres').hidden = false;
}
const ligne = (lien, nom, detail, marque) => `<li><a href="${esc(lien)}"><span><b>${esc(nom)}</b><small>${esc(detail)}</small></span>${marque}</a></li>`;

// --- Repaso, défi du jour et « À suivre » ---
// Identifiant court d'une phrase (exercice et question), clé du document repasos
function cle(ex, q){
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for(const c of ex + '|' + q){ const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 'p' + (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
// Les phrases à revoir maintenant, la plus ancienne d'abord : [{id, ex, q, n, le}] (n : réussites de suite, le : dernière fois)
function aRevoir(){
  const P = new Map();
  resultats.forEach(r => {
    const x = PAR_RESULTAT.get(r.page + '/' + r.cle);
    if(!x) return;
    const le = ms(r.date) || Date.now(), ratees = new Set();
    (r.erreurs || []).forEach(e => { if(e.accent || !/_{2,}/.test(e.q || '')) return;
      const id = cle(x.cle, e.q); ratees.add(id); P.set(id, {id, ex: x.cle, q: e.q, n: 0, le, exercice: true}); });
    // Exercice refait sans cette erreur : la phrase est réussie une fois de plus
    P.forEach(p => { if(p.ex === x.cle && !ratees.has(p.id) && p.le < le){ p.n++; p.le = le; } });
  });
  Object.entries(memoire.phrases).forEach(([id, m]) => {
    const p = P.get(id), le = ms(m.le);
    if(p ? le > p.le : m.q) P.set(id, {id, ex: p ? p.ex : m.ex, q: p ? p.q : m.q, n: m.n, le});
  });
  return [...P.values()].filter(p => ouverts.includes(p.ex) && p.n < 2
    && (p.n ? Date.now() - p.le >= SEMAINE : p.exercice || jourParis(p.le) < AUJ)).sort((a, b) => a.le - b.le);
}

// Questions d'un exercice ouvert, lues une seule fois ({q, a, o…}, comme les donne le moteur)
const lus = new Map();
const sansBalises = h => h.replace(/<[^>]+>/g, '');
function questions(ex){
  if(!lus.has(ex)) lus.set(ex, getDoc(doc(db, 'exercices', ex)).then(d => d.exists() ? Object.values(JSON.parse(d.data().json).exos || {}).flat() : [])
    .catch(err => { console.warn(err); return []; }));
  return lus.get(ex);
}
// Trois phrases du repaso, avec leur question ; une phrase qui n'existe plus dans l'exercice est sautée
async function phrasesDuRepaso(){
  const l = [];
  for(const p of aRevoir().slice(0, 12)){
    const question = (await questions(p.ex)).find(q => sansBalises(q.q).slice(0, 300) === p.q);
    if(question) l.push({...p, question});
    if(l.length === 3) break;
  }
  return l;
}
// Défi du jour : trois phrases d'exercices réussis, les mêmes toute la journée, d'autres le lendemain
async function phrasesDuDefi(){
  const ex = ouverts.filter(reussi), n = Math.floor(jourUTC(AUJ) / JOUR), l = [];
  for(let i = 0; i < Math.min(ex.length, 10) && l.length < 3; i++){
    const e = ex.splice((n * 7 + i * 5) % ex.length, 1)[0], Q = (await questions(e)).filter(q => /<em>_{2,}<\/em>/.test(q.q));
    if(!Q.length) continue;
    const question = Q[(n + i) % Q.length], q = sansBalises(question.q).slice(0, 300);
    // Sans la traduction ; une consigne (es.fr) et l'indice restent, la phrase peut en avoir besoin
    l.push({id: cle(e, q), ex: e, q, n: 0, question: question.es?.fr ? question : {...question, fr: undefined}});
  }
  return l;
}

const NOMBRES = T(['', 'Une phrase', 'Deux phrases', 'Trois phrases'], ['', 'Una frase', 'Dos frases', 'Tres frases']);
async function aujourdhui(){
  let defi = false, l = await phrasesDuRepaso();
  const relu = Object.values(memoire.phrases).some(m => jourParis(ms(m.le)) === AUJ), defiFait = memoire.reto === AUJ;
  // Un seul des deux par jour : pas de défi juste après un repaso
  if(!l.length && !relu && !defiFait){ l = await phrasesDuDefi(); defi = l.length > 0; }
  const n = l.length, carte = $('repaso'), tete = $('jour-titre');
  const ecrit = (sur, titre) => { tete.innerHTML = `<div class="eyebrow">${sur}</div><h2>${titre}</h2>`; };
  carte.hidden = false;
  if(n){
    ecrit(defi ? 'Reto del día' : 'Repaso', defi ? T(`${NOMBRES[n]} ${n > 1 ? 'mélangées' : 'au hasard'}, sans traduction`, `${NOMBRES[n]} ${n > 1 ? 'mezcladas' : 'al azar'}, sin traducción`)
      : T(`${NOMBRES[n]} à revoir${n > 1 ? ', en deux minutes' : ''}`, `${NOMBRES[n]} para repasar${n > 1 ? ' en dos minutos' : ''}`));
    carte.innerHTML = `<p class="phrase" lang="es">${esc(l[0].q).replace(/_{2,}/, '<i></i>')}</p>
      <p class="muted">${nb(defi ? T(n > 1 ? 'Tirées des exercices que vous avez réussis. Une erreur ? La phrase passe dans votre repaso.' : 'Tirée d\'un exercice que vous avez réussi. Une erreur ? La phrase passe dans votre repaso.',
          n > 1 ? 'Vienen de los ejercicios que ya superaste. ¿Un error? La frase pasa a tu repaso.' : 'Viene de un ejercicio que ya superaste. ¿Un error? La frase pasa a tu repaso.')
        : T(n > 1 ? 'Ce sont vos propres erreurs. Une phrase réussie revient plus tard, puis disparaît quand elle est acquise.' : 'C\'est une de vos erreurs. Une fois réussie, la phrase revient plus tard, puis disparaît quand elle est acquise.',
          n > 1 ? 'Son tus propios errores. Una frase acertada vuelve más tarde y desaparece cuando ya la dominas.' : 'Es uno de tus errores. Cuando la aciertas, la frase vuelve más tarde y desaparece cuando ya la dominas.'))}</p>
      <button class="btn y" type="button">${defi ? T('Relever le défi', 'Aceptar el reto') : T('Commencer', 'Empezar')}</button>`;
    carte.querySelector('.btn').onclick = () => jouer(l, defi);
  } else if(relu || defiFait){
    ecrit(defiFait ? 'Reto del día' : 'Repaso', '<span lang="es">¡Listo por hoy!</span>');
    carte.innerHTML = `<p>${T('C\'est fait pour aujourd\'hui. De nouvelles phrases vous attendent demain.', 'Ya terminaste por hoy. Mañana te esperan otras frases.')}</p>`;
  } else {
    // Rien à revoir ni à mélanger (débuts, ou seulement du vocabulaire) : la liste prend toute la place
    ecrit('Práctica', T('Vos exercices du moment', 'Tus ejercicios del momento'));
    carte.hidden = true;
  }
  $('suite').innerHTML = aSuivre(carte.hidden);
  $('jour').hidden = false;
}

// Trois exercices ouverts : un nouveau, un à refaire et un à faire, tant qu'il y en a
function aSuivre(seul){
  const restent = ouverts.filter(k => !reussi(k)), pris = [];
  if(!restent.length){
    const n = ouverts.length, fini = [...EXOS.keys()].every(reussi);
    return fini ? `<h2 class="petit" lang="es">¡Lo lograste!</h2><p>${T('Vous avez réussi tous les exercices du site. Le défi du jour et l\'anecdote de la semaine continuent, et chaque nouvel exercice apparaîtra ici.', 'Superaste todos los ejercicios del sitio. El reto del día y la historia de la semana continúan, y cada ejercicio nuevo aparecerá aquí.')}</p>
        <a class="lien-suite" href="exercices.html">${T('Refaire un exercice au choix →', 'Repetir un ejercicio a tu gusto →')}</a>`
      : n ? `<h2 class="petit" lang="es">¡Todo al día!</h2><p>${nb(T(n > 1 ? `Vos ${n} exercices ouverts sont tous réussis, bravo ! Les prochains s'ouvriront au fil de nos cours, quand ce sera le bon moment pour vous.` : 'Votre exercice ouvert est réussi, bravo ! Les prochains s\'ouvriront au fil de nos cours, quand ce sera le bon moment pour vous.',
        n > 1 ? `Superaste tus ${n} ejercicios abiertos, ¡felicitaciones! Los próximos se abrirán a medida que avancen nuestras clases, cuando sea el momento.` : 'Superaste tu ejercicio abierto, ¡felicitaciones! Los próximos se abrirán a medida que avancen nuestras clases, cuando sea el momento.'))}</p>
        <a class="lien-suite" href="exercices.html">${T('Refaire un exercice au choix →', 'Repetir un ejercicio a tu gusto →')}</a>`
      : `<p>${T('Aucun exercice n\'est ouvert en ce moment. Les prochains s\'ouvriront au fil de nos cours.', 'Ahora no hay ejercicios abiertos. Los próximos se abrirán a medida que avancen nuestras clases.')}</p>`;
  }
  const neuf = k => !moi.admin && !meilleurs.has(k) && Date.now() - ms(moi.ouverts[k]) < SEMAINE;
  const listes = [restent.filter(neuf), restent.filter(k => meilleurs.has(k)), restent.filter(k => !meilleurs.has(k) && !neuf(k))];
  while(pris.length < 3 && listes.some(x => x.length)) listes.forEach(x => { if(x.length && pris.length < 3) pris.push(x.shift()); });
  return `${seul ? '' : `<h2 class="petit">${T('À suivre', 'Para seguir')}</h2>`}<ul class="suivre">${pris.map(k => {
    const x = EXOS.get(k), m = meilleurs.get(k);
    return ligne(x.lien, x.nom, m ? T(`${x.ou}, à refaire`, `${x.ou}, para repetir`) : x.ou, m ? pastille(m.score, m.total)
      : neuf(k) ? `<span class="pill">${T('Nouveau', 'Nuevo')}</span>` : `<span class="note-score gris">${T('À faire', 'Por hacer')}</span>`);
  }).join('')}</ul><a class="lien-suite" href="exercices.html">${T('Tous mes exercices →', 'Todos mis ejercicios →')}</a>`;
}

// La fenêtre : le moteur des exercices (exercices.js) y joue les phrases, avec ses accents, sa correction et sa lecture à voix haute
let fenetre, enCours;
async function jouer(l, defi){
  if(!fenetre){
    fenetre = document.createElement('dialog');
    fenetre.className = 'fenetre fen-repaso';
    fenetre.setAttribute('aria-labelledby', 'fen-repaso-titre');
    fenetre.addEventListener('click', e => { if(e.target.closest('[data-fermer]')) fenetre.close(); });
    // Le bouton qui a ouvert la fenêtre a pu être remplacé : le focus va au suivant, ou au titre de la partie
    fenetre.addEventListener('close', () => { enCours = null; ($('repaso').querySelector('.btn') || $('suite').querySelector('a'))?.focus(); });
    document.body.append(fenetre);
    // Le moteur appelle suivi.fin à la fin de la série ; ici, rien ne va dans les résultats
    window.suivi = {fin: r => { const f = enCours; if(f) queueMicrotask(() => f(r)); }};
  }
  fenetre.innerHTML = `<div class="corps"><div class="haut"><h2 id="fen-repaso-titre" lang="es">${defi ? 'Reto del día' : 'Repaso'}</h2>
    <button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button></div>
    <div class="ex" data-exo="repaso" aria-live="polite"></div></div>`;
  enCours = r => terminer(l, defi, r);
  fenetre.showModal();
  try {
    await import('./exercices.js?v=b8d0d30b');
    window.LANCEURS.forEach(f => f({exos: {repaso: l.map(p => p.question)}}));
  } catch(err){ fenetre.querySelector('.ex').innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; }
}

async function terminer(l, defi, r){
  enCours = null;
  // Un accent oublié est signalé, pas compté faux
  const ratees = new Set(r.erreurs.filter(e => !e.accent).map(e => e.q)), le = Timestamp.now(), phrases = {};
  l.forEach(p => {
    const rate = ratees.has(sansBalises(p.question.q));
    if(defi && !rate) return;  // une phrase du défi n'est notée que si elle est manquée
    phrases[p.id] = {n: rate ? 0 : p.n + 1, le, ex: p.ex, q: p.q};
  });
  Object.assign(memoire.phrases, phrases);
  if(defi) memoire.reto = AUJ;
  const non = Object.values(phrases).filter(p => !p.n).length, oui = l.length - non;
  const acquise = Object.values(phrases).filter(p => p.n > 1).length, revient = Object.values(phrases).filter(p => p.n === 1).length;
  const suite = defi ? (non ? T('Ce que vous avez manqué passe dans votre repaso. ', 'Lo que fallaste pasa a tu repaso. ') : '') + T('D\'autres phrases vous attendent demain.', 'Mañana te esperan otras frases.')
    : [revient && T('Une phrase réussie revient dans une semaine, pour vérifier que vous la savez toujours.', 'Una frase acertada vuelve en una semana, para comprobar que todavía la sabes.'),
      acquise && T(acquise > 1 ? 'Les phrases réussies deux fois sont acquises et ne reviendront plus.' : 'La phrase réussie deux fois est acquise et ne reviendra plus.', acquise > 1 ? 'Las frases que acertaste dos veces ya no volverán, las dominas.' : 'La frase que acertaste dos veces ya no volverá, la dominas.'),
      non && T('Ce que vous avez manqué vous attend demain.', 'Lo que fallaste te espera mañana.')].filter(Boolean).join(' ');
  const zone = fenetre.querySelector('.ex');
  zone.innerHTML = `<div class="end"><span class="score">${oui}/${l.length}</span><p class="q" lang="es">¡Listo!</p><p>${suite}</p>
    <button class="btn y" type="button" data-fermer>${T('Retour à mon espace', 'Volver a mi espacio')}</button></div>`;
  zone.querySelector('.btn').focus();
  aujourdhui();
  // Sans phrase à noter (défi sans faute), « phrases » n'est pas envoyé : un objet vide effacerait toutes les phrases enregistrées, malgré merge
  try { await setDoc(doc(db, 'repasos', moi.email), {...(Object.keys(phrases).length ? {phrases} : {}), ...(defi ? {reto: AUJ} : {}), maj: serverTimestamp()}, {merge: true}); }
  catch(err){
    console.error('Repaso non enregistré', err);
    zone.querySelector('.end').insertAdjacentHTML('beforeend', `<p class="acces-msg non">${T('Ce repaso n\'a pas pu être enregistré.', 'No se pudo guardar este repaso.')}</p>`);
  }
}
