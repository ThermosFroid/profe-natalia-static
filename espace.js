// Espace élève : connexion par e-mail et mot de passe, ouverture des exercices, suivi des résultats.
// Chargé (type="module") sur toutes les pages d'exercices, sur espace.html, admin.html et bibliotheque.html.
//
// Sur une page d'exercices, les moteurs (exercices.js, match.js…) se sont inscrits dans window.LANCEURS
// sans démarrer. Une fois l'élève connectée, ce script lit le contenu de la page dans Firestore
// (contenu/<page>, envoyé par _outils/publier-exercices.html) et lance les moteurs avec ce contenu.
// À la fin de chaque exercice, les moteurs appellent suivi.fin(…), qui enregistre le résultat.
import {
  auth, db, T, esc, date, erreur, nomPage, pastille, listeErreurs, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
  doc, getDoc, getDocs, addDoc, collection, query, where, serverTimestamp
} from './firebase.js?v=bc7ad3d2';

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
  if(PAGE === 'admin' || PAGE === 'bibliotheque') return {
    eyebrow: PAGE === 'admin' ? 'Administración' : 'Biblioteca', titre: T('Connexion', 'Iniciar sesión'),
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
      T('Des exercices courts, corrigés tout de suite, du niveau A1 au C1', 'Ejercicios cortos, corregidos al instante, del nivel A1 al C1'),
      T('Vos résultats gardés dans votre espace, pour suivre vos progrès', 'Tus resultados guardados en tu espacio, para seguir tu progreso'),
      T('Des cours qui partent de vos erreurs : Profe Natalia voit ce qui vous résiste', 'Clases que parten de tus errores: Profe Natalia ve lo que más te cuesta')
    ],
    pied: T('Pas encore élève ? <a href="contact.html#reserver">Réservez votre premier cours offert</a> : l\'accès aux exercices est compris.', '¿Todavía no eres alumno? <a href="contact.html#reserver">Reserva tu primera clase gratis</a>: el acceso a los ejercicios está incluido.')
  };
}

function formulaire(){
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
    try { await signInWithEmailAndPassword(auth, form.email.value.trim(), form.mdp.value); }
    catch(err){ dire(erreur(err)); btn.disabled = false; }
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

// Barre de l'élève connectée : juste le bonjour. Mon espace, Administration et la déconnexion
// sont dans le sous-menu « Espace élève » du menu du haut (voir maj_site.py).
// Sur une page d'exercices, pas de bonjour : la zone reste cachée, sauf pour un message (probleme).
function barre(){
  zone.classList.add('connecte');
  if(EXOS){ box.innerHTML = ''; zone.hidden = true; return; }
  // Petite touche d'espagnol, comme sur le reste du site : « ¡Hola, Maria! ».
  box.innerHTML = `<div class="acces-barre">
    <p class="salut">¡Hola${session.nom ? `, <b>${esc(session.nom)}</b>` : ''}!${session.nom ? '' : ` <span class="muted">${esc(session.email)}</span>`}</p>
  </div>`;
}

function refus(){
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

// Ouvre les exercices de la page avec leur contenu.
async function ouvrir(){
  if(ouvert) return;
  let C;
  try {
    const d = await getDoc(doc(db, 'contenu', PAGE));
    if(!d.exists()){ probleme(T('Ces exercices ne sont pas encore disponibles. Revenez bientôt !', 'Estos ejercicios todavía no están disponibles. ¡Vuelve pronto!')); return; }
    C = JSON.parse(d.data().json);
  } catch(err){ probleme(erreur(err)); return; }
  ouvert = true;
  main.classList.add('ouvert');
  for(const f of window.LANCEURS){
    try { f(C); } catch(err){ console.error(err); }
  }
  // Lien vers un exercice précis (#serestar…) : on y va maintenant qu'il est affiché.
  const cible = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if(cible) cible.scrollIntoView();
  sommaire();
}

// Sommaire d'une page de conjugaison (.sommaire-conj) : chaque pastille mène à un exercice (#ancre).
// On y affiche le meilleur score déjà obtenu, le nombre d'exercices faits par étape et sur toute la page.
const meilleurs = Object.create(null);  // clé d'exercice → meilleur résultat (sans prototype : la clé vient de la base)
const garde = r => { const m = meilleurs[r.cle]; if(!m || r.score / r.total > m.score / m.total) meilleurs[r.cle] = r; };
async function sommaire(){
  if(!document.querySelector('.sommaire-conj')) return;
  try {
    // Seulement les résultats de cette page : moins de lectures (quota de la formule Spark).
    const snap = await getDocs(query(collection(db, 'resultats'), where('uid', '==', session.user.uid), where('page', '==', PAGE)));
    snap.forEach(d => garde(d.data()));
  } catch(err){ console.error(err); }
  majSommaire();
}
function majSommaire(){
  const nav = document.querySelector('.sommaire-conj');
  if(!nav) return;
  const cle = a => document.querySelector(`${a.getAttribute('href')} [data-exo]`)?.dataset.exo;
  const fait = (f, n) => T(`${f} sur ${n} ${f > 1 ? 'faits' : 'fait'}`, `${f} de ${n} ${f === 1 ? 'hecho' : 'hechos'}`);
  let total = 0, faits = 0;
  nav.querySelectorAll('.etape').forEach(etape => {
    const puces = [...etape.querySelectorAll('a.puce-exo')];
    let f = 0;
    puces.forEach(a => {
      a.querySelector('.note-score')?.remove();
      a.classList.remove('oui', 'moyen', 'non');
      const r = meilleurs[cle(a)];
      a.querySelector('.sr-only')?.remove();
      if(r){ f++; a.insertAdjacentHTML('beforeend', `<span class="sr-only">${T('meilleur score', 'mejor puntaje')}</span>` + pastille(r.score, r.total));
        a.classList.add(a.querySelector('.note-score').classList[1]); }  // toute la pastille à la couleur du score
    });
    etape.querySelector('.etape-compte').textContent = fait(f, puces.length);
    total += puces.length; faits += f;
  });
  const p = nav.querySelector('.som-progres');
  p.querySelector('.som-progres-txt').textContent = T(
    `${faits} ${faits > 1 ? 'exercices faits' : 'exercice fait'} sur ${total}`,
    `${faits} de ${total} ${faits === 1 ? 'ejercicio hecho' : 'ejercicios hechos'}`);
  p.querySelector('.barre i').style.width = Math.round(faits / total * 100) + '%';
  p.hidden = false;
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

// Page « Mon espace » : les résultats de l'élève.
async function mesResultats(){
  const sec = document.getElementById('mes-resultats');
  if(!sec) return;
  sec.hidden = false;
  // Lien « Mes résultats » du menu (espace.html#mes-resultats) : la section était cachée, on y descend maintenant.
  if(location.hash === '#mes-resultats') sec.scrollIntoView();
  const liste = sec.querySelector('.liste');
  liste.innerHTML = `<p class="muted">${T('Chargement…', 'Cargando…')}</p>`;
  try {
    const snap = await getDocs(query(collection(db, 'resultats'), where('uid', '==', session.user.uid)));
    const r = snap.docs.map(d => d.data()).sort((a, b) => (b.date?.toMillis() || 0) - (a.date?.toMillis() || 0));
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
      + r.map(x => `<tr><td class="date">${date(x.date)}</td><td><a href="${esc(x.page)}.html">${esc(x.titre)}</a><span class="page">${esc(nomPage(x.page))}</span></td><td>${pastille(x.score, x.total)}</td><td>${listeErreurs(x.erreurs)}</td></tr>`).join('')
      + '</tbody></table></div>';
  } catch(err){ liste.innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; }
}

// Le sous-menu de l'espace élève n'est affiché qu'aux élèves connectées : on le note dans le navigateur pour que
// toutes les pages (même sans ce script) le sachent dès leur affichage (voir l'en-tête, dans maj_site.py).
function noter(oui, admin = false){
  try {
    oui ? localStorage.setItem('pn-connecte', '1') : localStorage.removeItem('pn-connecte');
    admin ? localStorage.setItem('pn-admin', '1') : localStorage.removeItem('pn-admin');
  } catch(e){}
  document.documentElement.classList.toggle('connecte', oui);
  document.documentElement.classList.toggle('admin', admin);
}

// « Se déconnecter » dans le menu du haut : un lien vers espace.html?sortir (il marche depuis toutes les pages).
let sortie = PAGE === 'espace' && new URLSearchParams(location.search).has('sortir');
if(sortie){
  history.replaceState(null, '', location.pathname);
  noter(false);
  signOut(auth).finally(() => { sortie = false; });
}

onAuthStateChanged(auth, async user => {
  if(sortie && user) return;  // déconnexion en cours : on attend l'appel suivant, sans élève
  if(!user){ session = null; noter(false); formulaire(); pret(null); return; }
  const email = (user.email || '').toLowerCase();
  const lire = p => getDoc(p).then(d => d.exists() ? d.data() : null).catch(() => null);
  const [el, ad] = await Promise.all([lire(doc(db, 'eleves', email)), lire(doc(db, 'admins', user.uid))]);
  session = {user, email, nom: el ? el.nom : '', actif: !!(el && el.actif), admin: !!ad};
  if(!session.actif && !session.admin){ noter(false); refus(); pret(null); return; }
  noter(true, session.admin);
  barre();
  if(EXOS) await ouvrir();
  if(PAGE === 'espace') mesResultats();
  pret(session);
});
