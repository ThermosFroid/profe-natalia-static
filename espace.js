// Espace élève : connexion par e-mail et mot de passe, ouverture des exercices, suivi des résultats.
// Chargé (type="module") sur toutes les pages d'exercices, sur espace.html (accueil de l'élève, avec accueil-espace.js) et les pages
// de l'espace (mes-resultats.html, admin.html, bibliotheque.html, mes-cours.html, gestion-exercices.html, tableau-de-bord.html).
//
// Sur une page d'exercices, les moteurs (exercices.js, match.js…) se sont inscrits dans window.LANCEURS
// sans démarrer. Une fois un compte d'élève connecté, ce script lit dans Firestore le contenu des exercices de la page que la prof
// lui a ouverts (collection exercices, un document par exercice, envoyé par _outils/publier-exercices.html ; clés ouvertes
// dans sa fiche eleves, champ ouverts) et lance les moteurs avec ce contenu. Les exercices fermés gardent leur place,
// avec un cadenas : les règles Firestore refusent leur contenu.
// À la fin de chaque exercice, les moteurs appellent suivi.fin(…), qui enregistre le résultat.
import {
  auth, db, T, esc, date, erreur, nomPage, pastille, listeErreurs, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
  doc, getDoc, getDocs, addDoc, collection, query, where, serverTimestamp
} from './firebase.js?v=455d04a8';

const PAGE = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
const main = document.querySelector('main');
const EXOS = Array.isArray(window.LANCEURS);  // page d'exercices
const ES = document.documentElement.lang === 'es';
let session = null, ouvert = false;

// La page Administration attend que la session soit prête.
// quandPret(f) : f(session) dès que l'on sait qui est connecté (session = null si personne, ou pas d'accès).
const attente = [];
let dernier;
export const quandPret = f => { attente.push(f); if(dernier !== undefined) f(dernier); };
const pret = s => { dernier = s; attente.forEach(f => f(s)); };

// Zone d'accès, juste sous le titre de la page.
const zone = document.createElement('section');
zone.className = 'acces';
zone.innerHTML = '<div class="wrap"></div>';
(document.querySelector('.phead') || main.firstElementChild).after(zone);
const box = zone.firstChild;
box.innerHTML = `<p class="muted">${T('Chargement…', 'Cargando…')}</p>`;

// Texte d'accueil du formulaire, selon la page.
function intro(){
  if(PAGE === 'admin' || PAGE === 'bibliotheque' || PAGE === 'gestion-exercices' || PAGE === 'tableau-de-bord') return {
    eyebrow: PAGE === 'bibliotheque' ? 'Biblioteca' : 'Administración', titre: T('Connexion', 'Iniciar sesión'),
    texte: T('Cette page est réservée à l\'administration du site.', 'Esta página está reservada a la administración del sitio.'), liste: [], pied: ''
  };
  if(PAGE === 'mes-cours') return {
    eyebrow: 'Mis clases', titre: T('Connectez-vous à votre espace', 'Entra en tu espacio'),
    texte: T('Les élèves de Profe Natalia demandent leurs cours ici, dans le calendrier de leur espace. Connectez-vous avec l\'adresse e-mail que vous lui avez donnée.', 'Los alumnos de Profe Natalia piden sus clases aquí, en el calendario de su espacio. Entra con el correo que le diste.'),
    liste: [],
    pied: T('Pas encore élève ? <a href="contact.html#reserver">Réservez votre premier cours offert</a>.', '¿Todavía no eres alumno? <a href="contact.html#reserver">Reserva tu primera clase gratis</a>.')
  };
  return {
    eyebrow: EXOS ? 'Práctica' : 'Bienvenidos',
    titre: EXOS ? T('Exercices réservés aux élèves', 'Ejercicios reservados a los alumnos') : T('Connectez-vous à votre espace', 'Entra en tu espacio'),
    texte: T('Les exercices sont compris dans vos cours avec Profe Natalia. Connectez-vous avec l\'adresse e-mail que vous lui avez donnée.', 'Los ejercicios están incluidos en tus clases con Profe Natalia. Entra con el correo que le diste.'),
    liste: [
      T('Des exercices courts, corrigés tout de suite, du niveau A1 au C2', 'Ejercicios cortos, corregidos al instante, del nivel A1 al C2'),
      T('Vos résultats gardés dans votre espace, pour suivre vos progrès', 'Tus resultados guardados en tu espacio, para seguir tu progreso'),
      T('Des cours qui partent de vos erreurs : Profe Natalia voit ce qui vous résiste', 'Clases que parten de tus errores: Profe Natalia ve lo que más te cuesta')
    ],
    pied: T('Pas encore élève ? <a href="contact.html#reserver">Réservez votre premier cours offert</a> : l\'accès aux exercices est compris.', '¿Todavía no eres alumno? <a href="contact.html#reserver">Reserva tu primera clase gratis</a>: el acceso a los ejercicios está incluido.')
  };
}

function formulaire(){
  zone.hidden = false;  // cachée si une session était ouverte (barre)
  zone.classList.remove('connecte');
  const i = intro();
  box.innerHTML = `<div class="acces-grid">
    <div class="acces-intro">
      <div class="eyebrow">${i.eyebrow}</div>
      <h2>${i.titre}</h2>
      <p>${i.texte}</p>
      ${i.liste.length ? `<ul class="acces-liste">${i.liste.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
      ${i.pied ? `<p class="note">${i.pied}</p>` : ''}
    </div>
    <form class="card login">
      <h3>${T('Se connecter', 'Iniciar sesión')}</h3>
      <label>${T('Adresse e-mail', 'Correo electrónico')}<input type="email" name="email" autocomplete="username" required></label>
      <label>${T('Mot de passe', 'Contraseña')}<input type="password" name="mdp" autocomplete="current-password" required></label>
      <button class="btn b" type="submit">${T('Se connecter', 'Entrar')}</button>
      <button class="lien" type="button" data-oubli>${T('Mot de passe oublié ?', '¿Olvidaste tu contraseña?')}</button>
      <p class="acces-msg" aria-live="polite"></p>
    </form>
  </div>`;
  const form = box.querySelector('form'), msg = box.querySelector('.acces-msg');
  const dire = (t, ok) => { msg.textContent = t; msg.className = 'acces-msg ' + (ok ? 'ok' : 'non'); };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true; dire(T('Connexion…', 'Entrando…'), true);
    vientDeSeConnecter = true;
    try { await signInWithEmailAndPassword(auth, form.email.value.trim(), form.mdp.value); }
    catch(err){ vientDeSeConnecter = false; dire(erreur(err)); btn.disabled = false; }
  });
  box.querySelector('[data-oubli]').addEventListener('click', async () => {
    const email = form.email.value.trim();
    if(!email || !form.email.checkValidity()){ dire(T('Écrivez d\'abord votre adresse e-mail ci-dessus.', 'Escribe primero tu correo arriba.')); form.email.focus(); return; }
    try {
      await sendPasswordResetEmail(auth, email, {url: location.origin + location.pathname});
      dire(T('Si cette adresse a un compte, un e-mail vient de partir pour choisir un nouveau mot de passe. Pensez à regarder dans les indésirables.', 'Si este correo tiene una cuenta, te acabamos de enviar un mensaje para elegir una nueva contraseña. Revisa también la carpeta de spam.'), true);
    } catch(err){
      // On ne dit pas si l'adresse existe ou non.
      if(err.code === 'auth/user-not-found' || err.code === 'auth/invalid-email') dire(T('Si cette adresse a un compte, un e-mail vient de partir.', 'Si este correo tiene una cuenta, te acabamos de enviar un mensaje.'), true);
      else dire(erreur(err));
    }
  });
}

// Barre d'un compte d'élève connecté : juste le bonjour. Mon espace, Administration et la déconnexion
// sont dans le sous-menu « Espace élève » du menu du haut (voir maj_site.py).
// Sur une page d'exercices, pas de bonjour : la zone reste cachée, sauf pour un message (probleme).
function barre(){
  zone.classList.add('connecte');
  // Pages d'exercices : rien ; accueil : le bonjour est dans l'en-tête de la page (accueil-espace.js)
  if(EXOS || PAGE === 'espace'){ box.innerHTML = ''; zone.hidden = true; return; }
  // Petite touche d'espagnol, comme sur le reste du site : « ¡Hola, Maria! ».
  box.innerHTML = `<div class="acces-barre">
    <p class="salut">¡Hola${session.nom ? `, <b>${esc(session.nom)}</b>` : ''}!${session.nom ? '' : ` <span class="muted">${esc(session.email)}</span>`}</p>
  </div>`;
}

function refus(){
  zone.hidden = false;
  zone.classList.remove('connecte');
  box.innerHTML = `<div class="card acces-card">
    <div class="eyebrow">${T('Accès', 'Acceso')}</div>
    <h2>${T('Accès non actif', 'Acceso no activo')}</h2>
    <p>${T(`Le compte <b>${esc(auth.currentUser.email)}</b> n'a pas (ou plus) accès aux exercices. Pour toute question, <a href="contact.html">écrivez à Profe Natalia</a>.`, `La cuenta <b>${esc(auth.currentUser.email)}</b> no tiene (o ya no tiene) acceso a los ejercicios. Si tienes preguntas, <a href="contact.html">escríbele a Profe Natalia</a>.`)}</p>
    <button class="btn o" type="button" data-sortir>${T('Se déconnecter', 'Cerrar sesión')}</button>
  </div>`;
  box.querySelector('[data-sortir]').addEventListener('click', async () => { await signOut(auth); location.reload(); });
}

function probleme(t){
  const p = document.createElement('p');
  p.className = 'acces-msg non';
  p.textContent = t;
  box.append(p);
  zone.hidden = false;
}

// Exercices ouverts depuis moins d'une semaine : étiquette « Nouveau ».
const SEMAINE = 7 * 24 * 3600e3;
const nouveau = cle => { const t = session.ouverts[cle]; return !session.admin && !!t?.toMillis && Date.now() - t.toMillis() < SEMAINE; };
const CADENAS = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

// Un exercice fermé (ou pas encore publié) : la carte de l'exercice garde sa place, avec un cadenas à la place de l'exercice.
function fermer(bloc, publie = true){
  bloc.classList.add('ferme');
  const carte = bloc.querySelector('.card.ex') || bloc;
  carte.removeAttribute('data-exo');  // le moteur ne le monte pas, et « Exercice suivant » passe au suivant ouvert
  carte.innerHTML = `<div class="exo-ferme">${CADENAS}<p><b>${publie ? T('Pas encore ouvert', 'Todavía no abierto') : T('Pas encore disponible', 'Todavía no disponible')}</b>
    ${publie ? T('Profe Natalia vous ouvrira cet exercice au fil de vos cours.', 'Profe Natalia te abrirá este ejercicio a medida que avancen tus clases.')
      : T('Cet exercice arrive bientôt.', 'Este ejercicio llega pronto.')}</p></div>`;
}

// Ouvre les exercices de la page : lit le contenu de ceux qui sont ouverts à l'élève (tous pour une administratrice),
// réunit leur contenu et lance les moteurs ; met un cadenas sur les autres.
async function ouvrir(){
  if(ouvert) return;
  const blocs = [...main.querySelectorAll('.exblock[id]')];
  // Clé d'un exercice : « page:ancre » (presente:tener), ou « page » pour une page d'un seul exercice sans bloc (numeros)
  const exos = blocs.length ? blocs.map(b => ({cle: PAGE + ':' + b.id, bloc: b})) : [{cle: PAGE, bloc: null}];
  const C = {exos: {}, images: {}, situacion: {}};
  let lus = 0;
  await Promise.all(exos.map(async x => {
    if(!session.admin && !(x.cle in session.ouverts)){ x.etat = 'ferme'; return; }
    try {
      const d = await getDoc(doc(db, 'exercices', x.cle));
      if(!d.exists()){ x.etat = 'absent'; return; }
      const c = JSON.parse(d.data().json);
      Object.assign(C.exos, c.exos); Object.assign(C.images, c.images); Object.assign(C.situacion, c.situacion);
      if(c.saludos) C.saludos = c.saludos;
      x.etat = 'ouvert'; lus++;
    } catch(err){ x.etat = err.code === 'permission-denied' ? 'ferme' : 'erreur'; if(x.etat === 'erreur') console.error(err); }
  }));
  // Page d'un seul exercice, fermé : un message sous le titre, rien d'autre.
  if(!blocs.length && exos[0].etat !== 'ouvert'){
    const e = exos[0].etat;
    if(e === 'erreur'){ probleme(T('Impossible de charger l\'exercice. Vérifiez votre connexion, puis rechargez la page.', 'No se pudo cargar el ejercicio. Revisa tu conexión y vuelve a cargar la página.')); return; }
    const carte = document.createElement('div');
    carte.className = 'card';
    fermer(carte, e === 'ferme');
    box.append(carte);
    zone.hidden = false;
    return;
  }
  if(!lus && exos.every(x => x.etat === 'erreur')){ probleme(T('Impossible de charger les exercices. Vérifiez votre connexion, puis rechargez la page.', 'No se pudieron cargar los ejercicios. Revisa tu conexión y vuelve a cargar la página.')); return; }
  exos.forEach(x => { if(x.bloc && x.etat !== 'ouvert') fermer(x.bloc, x.etat !== 'absent'); });
  etats = Object.fromEntries(exos.map(x => [x.cle, x.etat]));
  ouvert = true;
  main.classList.add('ouvert');
  for(const f of window.LANCEURS){
    try { f(C); } catch(err){ console.error(err); }
  }
  // Lien vers un exercice précis (#serestar…) : on y va maintenant qu'il est affiché.
  const cible = location.hash && document.getElementById(location.hash.slice(1));
  if(cible) cible.scrollIntoView();
  sommaire();
}

// Sommaire « Votre parcours » (.sommaire-conj : conjugaison, grammaire, prononciation, expressions, situations) :
// chaque pastille mène à un exercice (#ancre). On y affiche le meilleur score déjà obtenu, le nombre d'exercices faits par étape et sur toute la page.
const meilleurs = Object.create(null);  // clé d'exercice → meilleur résultat (sans prototype : la clé vient de la base)
let etats = {};                          // clé du catalogue (presente:tener) → 'ouvert', 'ferme', 'absent' ou 'erreur'

const garde = r => { const m = meilleurs[r.cle]; if(!m || r.score / r.total > m.score / m.total) meilleurs[r.cle] = r; };
async function sommaire(){
  if(!document.querySelector('.sommaire-conj')) return;
  try {
    // Seulement les résultats de cette page : moins de lectures (quota de la formule Spark). Ce filtre est aussi
    // indispensable : les clés des situations (quien, orden…) sont les mêmes sur toutes les pages.
    const snap = await getDocs(query(collection(db, 'resultats'), where('uid', '==', session.user.uid), where('page', '==', PAGE)));
    snap.forEach(d => garde(d.data()));
  } catch(err){ console.error(err); }
  majSommaire();
}
function majSommaire(){
  const nav = document.querySelector('.sommaire-conj');
  if(!nav) return;
  // Clé du résultat : data-exo pour les exercices de exercices.js, data-cle pour ceux des situations (quien, orden…).
  const cle = a => { const c = document.getElementById(a.getAttribute('href').slice(1))?.querySelector('[data-exo], [data-cle]'); return c && (c.dataset.exo || c.dataset.cle); };
  const fait = (f, n) => T(`${f} sur ${n} ${f > 1 ? 'faits' : 'fait'}`, `${f} de ${n} ${f === 1 ? 'hecho' : 'hechos'}`);
  let total = 0, faits = 0;
  // Sans étapes (situations : une seule rangée de pastilles), tout le sommaire forme un seul groupe, sans compteur.
  const etapes = [...nav.querySelectorAll('.etape')];
  (etapes.length ? etapes : [nav]).forEach(etape => {
    // Les exercices fermés gardent leur pastille, avec un cadenas ; on ne compte que les exercices ouverts.
    const puces = [...etape.querySelectorAll('a.puce-exo')];
    let f = 0, o = 0;
    puces.forEach(a => {
      a.querySelectorAll('.note-score, .sr-only, .ico, .pill').forEach(x => x.remove());
      a.classList.remove('oui', 'moyen', 'non');
      const k = PAGE + ':' + a.getAttribute('href').slice(1);
      const ferme = etats[k] && etats[k] !== 'ouvert';
      a.classList.toggle('ferme', !!ferme);
      // Score et cadenas au début de la pastille : ils prennent la place de la flèche dans le rond (style.css)
      if(ferme){ a.insertAdjacentHTML('afterbegin', CADENAS + `<span class="sr-only">${T('pas encore ouvert', 'todavía no abierto')}</span>`); return; }
      o++;
      const r = meilleurs[cle(a)];
      if(r){ f++; a.insertAdjacentHTML('afterbegin', `<span class="sr-only">${T('meilleur score', 'mejor puntaje')}</span>` + pastille(r.score, r.total));
        a.classList.add(a.querySelector('.note-score').classList[1]); }  // toute la pastille à la couleur du score
      else if(nouveau(k)) a.insertAdjacentHTML('beforeend', `<span class="pill">${T('Nouveau', 'Nuevo')}</span>`);
    });
    // Une étape d'un seul exercice (prononciation, expressions…) : « fait », ou rien ; sinon « 2 sur 3 faits ».
    const compte = etape.querySelector('.etape-compte');
    if(compte) compte.textContent = puces.length === 1
      ? (o ? (f ? T('fait', 'hecho') : '') : T('pas encore ouvert', 'todavía no abierto'))
      : o ? fait(f, o) : T('pas encore ouverte', 'todavía no abierta');
    total += o; faits += f;
  });
  // Légende : « Pas encore ouvert », s'il y a un exercice fermé
  const leg = nav.querySelector('.legende-som');
  if(leg && !leg.querySelector('i.ferme') && nav.querySelector('a.puce-exo.ferme'))
    leg.insertAdjacentHTML('beforeend', `<span><i class="ferme">${CADENAS}</i>${T('Pas encore ouvert', 'Todavía no abierto')}</span>`);
  const p = nav.querySelector('.som-progres');
  p.querySelector('.som-progres-txt').textContent = T(
    `${faits} ${faits > 1 ? 'exercices faits' : 'exercice fait'} sur ${total}`,
    `${faits} de ${total} ${faits === 1 ? 'ejercicio hecho' : 'ejercicios hechos'}`);
  p.querySelector('.barre i').style.width = (total ? Math.round(faits / total * 100) : 0) + '%';
  p.hidden = !total;
}

// Titre de l'exercice : le premier titre h2 au-dessus de la zone de l'exercice.
function titre(el){
  for(let n = el; n && n !== main; n = n.parentElement){
    const h = n.querySelector('h2');
    if(h) return h.textContent.trim();
  }
  return document.title.split(' – ')[0];
}

const court = s => String(s ?? '').slice(0, 300);
window.suivi = {
  fin(r){
    if(!session) return;
    addDoc(collection(db, 'resultats'), {
      uid: session.user.uid, email: session.email, page: PAGE, cle: String(r.cle || ''), titre: court(titre(r.el)),
      score: Math.max(0, Math.round(r.score)), total: Math.round(r.total), langue: ES ? 'es' : 'fr',
      erreurs: (r.erreurs || []).slice(0, 50).map(e => {
        const o = {q: court(e.q), rep: court(e.rep), ok: court(e.ok)};
        if(e.accent) o.accent = true;
        return o;
      }),
      date: serverTimestamp()
    }).then(() => { garde({cle: String(r.cle || ''), score: Math.max(0, Math.round(r.score)), total: Math.round(r.total)}); majSommaire(); })
      .catch(err => console.error('Résultat non enregistré', err));
  }
};

// Page « Mes résultats » (mes-resultats.html) : tous les résultats de l'élève.
// Le nom d'un exercice mène à son bloc (presente.html#tener), retrouvé dans le catalogue par la page et la clé du résultat ;
// un exercice qui n'y est plus mène au haut de sa page, ou reste sans lien si la page n'existe plus.
// Le catalogue n'est chargé que sur cette page ; s'il manque, le lien mène à la page.
// Anciennes pages supprimées : la page actuelle de chacun de leurs exercices (clé du résultat → page). En grammaire, c'est le même
// exercice sur la page de son niveau ; en conjugaison, l'exercice est devenu toute une page. Seuls le lien et le nom de la page
// changent : le résultat enregistré garde son ancienne page et ne compte pas pour la nouvelle.
const DEPLACES = {
  gramatica: {gustar: 'gramatica-a1', hayestar: 'gramatica-a1', articulos: 'gramatica-a1', posesivos: 'gramatica-a1', serestar: 'gramatica-a2', porpara: 'gramatica-b1', pronombres: 'gramatica-b1'},
  'gramatica-avanzada': {indsubj: 'gramatica-b2', si: 'gramatica-b2', conectores: 'gramatica-c1', indirecto: 'gramatica-c1'},
  conjugacion: {present: 'presente', perfecto: 'preterito-perfecto', indefinido: 'indefinido', imperfecto: 'imperfecto', futuro: 'futuro'},
  'conjugacion-avanzada': {condicional: 'condicional', subjpres: 'subjuntivo-presente', subjimp: 'subjuntivo-imperfecto', compuestos: 'tiempos-compuestos'}
};
const pageActuelle = r => DEPLACES[r.page]?.[r.cle] || r.page;
async function liens(){
  try {
    const {CATALOGUE} = await import('./catalogue-exercices.js?v=b262cefb');
    const pages = new Set(), ancre = new Map(CATALOGUE.flatMap(g => g.cartes.flatMap(c => c.etapes.flatMap(e => e.ex.map(x => {
      const [page, bloc] = x.cle.split(':');
      pages.add(page);
      return [page + '/' + x.res, bloc ? '#' + bloc : ''];
    })))));
    return r => { const p = pageActuelle(r); return pages.has(p) ? p + '.html' + (ancre.get(p + '/' + r.cle) || '') : ''; };
  } catch(err){ console.error('Catalogue non chargé', err); return r => pageActuelle(r) + '.html'; }
}
async function mesResultats(){
  const sec = document.getElementById('mes-resultats');
  if(!sec) return;
  sec.hidden = false;
  const liste = sec.querySelector('.liste');
  liste.innerHTML = `<p class="muted">${T('Chargement…', 'Cargando…')}</p>`;
  try {
    const [snap, lien] = await Promise.all([getDocs(query(collection(db, 'resultats'), where('uid', '==', session.user.uid))), liens()]);
    const r = snap.docs.map(d => ({id: d.id, ...d.data()})).sort((a, b) => (b.date?.toMillis() || 0) - (a.date?.toMillis() || 0));
    if(!r.length){
      liste.innerHTML = `<div class="card vide"><h3>${T('Pas encore d\'exercice terminé', 'Todavía no has terminado ningún ejercicio')}</h3>
        <p>${T('Chaque exercice que vous terminez apparaîtra ici, avec votre score.', 'Cada ejercicio que termines aparecerá aquí, con tu puntaje.')}</p>
        <a class="btn y" href="exercices.html">${T('Voir les exercices', 'Ver los ejercicios')}</a></div>`;
      return;
    }
    const moy = Math.round(r.reduce((s, x) => s + x.score / x.total, 0) / r.length * 100);
    const parfaits = r.filter(x => x.score === x.total).length;
    liste.innerHTML = `<div class="lv stats">
        <div class="card"><small>${T('Exercices terminés', 'Ejercicios terminados')}</small><strong>${r.length}</strong></div>
        <div class="card"><small>${T('Réussite moyenne', 'Promedio de aciertos')}</small><strong>${moy} %</strong></div>
        <div class="card"><small>${T('Sans faute', 'Sin errores')}</small><strong>${parfaits}</strong></div>
      </div>
      <div class="tab-wrap"><table class="tab"><thead><tr><th>${T('Date', 'Fecha')}</th><th>${T('Exercice', 'Ejercicio')}</th><th>${T('Score', 'Puntaje')}</th><th>${T('Erreurs', 'Errores')}</th></tr></thead><tbody>`
      + r.map(x => `<tr id="r-${esc(x.id)}"><td class="date">${date(x.date)}</td><td>${lien(x) ? `<a href="${esc(lien(x))}">${esc(x.titre)}</a>` : esc(x.titre)}<span class="page">${esc(nomPage(pageActuelle(x)))}</span></td><td>${pastille(x.score, x.total)}</td><td>${listeErreurs(x.erreurs)}</td></tr>`).join('')
      + '</tbody></table></div>';
    // Venu d'un des derniers résultats de l'accueil (#r-…) : on descend à sa ligne, avec le détail de ses erreurs ouvert
    const ligne = location.hash.startsWith('#r-') && document.getElementById(location.hash.slice(1));
    if(ligne){ const d = ligne.querySelector('details'); if(d) d.open = true; ligne.scrollIntoView({block: 'center'}); }
  } catch(err){ liste.innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; }
}

// Le sous-menu de l'espace élève n'est affiché qu'aux comptes d'élèves connectés : on le note dans le navigateur pour que
// toutes les pages (même sans ce script) le sachent dès leur affichage (voir l'en-tête, dans maj_site.py).
// Le prénom (premier mot du nom) s'affiche sur le bouton « Mon compte » de l'en-tête des pages de l'espace.
function noter(oui, admin = false, nom = ''){
  const prenom = oui ? String(nom || '').trim().split(/\s+/)[0] : '';
  try {
    oui ? localStorage.setItem('pn-connecte', '1') : localStorage.removeItem('pn-connecte');
    admin ? localStorage.setItem('pn-admin', '1') : localStorage.removeItem('pn-admin');
    prenom ? localStorage.setItem('pn-prenom', prenom) : localStorage.removeItem('pn-prenom');
  } catch(e){}
  document.documentElement.classList.toggle('connecte', oui);
  document.documentElement.classList.toggle('admin', admin);
  document.querySelectorAll('header .compte .prenom').forEach(s => { s.textContent = prenom || T('Mon compte', 'Mi cuenta'); });
}

// « Se déconnecter » dans le menu du haut : un lien vers espace.html?sortir (il marche depuis toutes les pages).
let sortie = PAGE === 'espace' && new URLSearchParams(location.search).has('sortir');
if(sortie){
  history.replaceState(null, '', location.pathname);
  noter(false);
  signOut(auth).finally(() => { sortie = false; });
}

// Connexion par le formulaire de espace.html (page où mène « Espace élève » sans connexion) : la prof arrive
// ensuite sur la page Élèves (admin.html) plutôt que sur l'accueil des élèves. Ailleurs (page d'exercices, Agenda…),
// ou en revenant sur espace.html déjà connectée, elle reste sur la page.
let vientDeSeConnecter = false;

onAuthStateChanged(auth, async user => {
  if(sortie && user) return;  // déconnexion en cours : on attend l'appel suivant, sans élève
  if(!user){ session = null; noter(false); formulaire(); pret(null); return; }
  const email = (user.email || '').toLowerCase();
  const lire = p => getDoc(p).then(d => d.exists() ? d.data() : null).catch(() => null);
  const [el, ad] = await Promise.all([lire(doc(db, 'eleves', email)), lire(doc(db, 'admins', user.uid))]);
  // ouverts : les exercices que la prof a ouverts à l'élève (clé → date), sans prototype (les clés viennent de la base)
  session = {user, email, nom: el ? el.nom : '', actif: !!(el && el.actif), admin: !!ad,
    ouverts: Object.assign(Object.create(null), el && el.ouverts)};
  if(!session.actif && !session.admin){ noter(false); refus(); pret(null); return; }
  noter(true, session.admin, session.nom || (ad && ad.nom));
  if(session.admin && vientDeSeConnecter && PAGE === 'espace'){ location.replace('admin.html'); return; }
  barre();
  if(EXOS) await ouvrir();
  if(PAGE === 'mes-resultats') mesResultats();
  pret(session);
});
