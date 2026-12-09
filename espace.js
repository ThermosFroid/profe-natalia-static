// Espace élève : connexion par e-mail et mot de passe, ouverture des exercices, suivi des résultats.
// Chargé (type="module") sur toutes les pages d'exercices, sur espace.html et sur admin.html.
//
// Sur une page d'exercices, les moteurs (exercices.js, match.js…) se sont inscrits dans window.LANCEURS
// sans démarrer. Une fois l'élève connectée, ce script lit le contenu de la page dans Firestore
// (contenu/<page>, envoyé par _outils/publier-exercices.html) et lance les moteurs avec ce contenu.
// À la fin de chaque exercice, les moteurs appellent suivi.fin(…), qui enregistre le résultat.
import {
  auth, db, T, esc, date, erreur, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
  doc, getDoc, getDocs, addDoc, collection, query, where, serverTimestamp
} from './firebase.js?v=97c721d1';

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

function formulaire(){
  zone.classList.remove('connecte');
  box.innerHTML = `<div class="card acces-card">
    <h2>${EXOS ? T('Exercices réservés aux élèves', 'Ejercicios reservados a los alumnos') : T('Connexion', 'Iniciar sesión')}</h2>
    <p>${T('Connectez-vous avec l\'adresse e-mail que vous avez donnée à Profe Natalia.', 'Inicia sesión con el correo que le diste a Profe Natalia.')}</p>
    <form class="login">
      <label>${T('Adresse e-mail', 'Correo electrónico')}<input type="email" name="email" autocomplete="username" required></label>
      <label>${T('Mot de passe', 'Contraseña')}<input type="password" name="mdp" autocomplete="current-password" required></label>
      <div class="login-btns"><button class="btn b" type="submit">${T('Se connecter', 'Entrar')}</button>
      <button class="lien" type="button" data-oubli>${T('Mot de passe oublié ?', '¿Olvidaste tu contraseña?')}</button></div>
    </form>
    <p class="acces-msg" aria-live="polite"></p>
    ${PAGE === 'admin' ? '' : `<p class="muted">${T('Pas encore élève ? <a href="contact.html#reserver">Réservez un premier cours</a> : l\'accès aux exercices est compris.', '¿Todavía no eres alumno? <a href="contact.html#reserver">Reserva una primera clase</a>: el acceso a los ejercicios está incluido.')}</p>`}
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

function barre(){
  zone.classList.add('connecte');
  const liens = [];
  if(PAGE !== 'espace') liens.push(`<a href="espace.html">${T('Mon espace', 'Mi espacio')}</a>`);
  if(session.admin && PAGE !== 'admin') liens.push(`<a href="admin.html">${T('Administration', 'Administración')}</a>`);
  if(PAGE === 'espace' || PAGE === 'admin') liens.push(`<a href="exercices.html">${T('Les exercices', 'Los ejercicios')}</a>`);
  box.innerHTML = `<div class="acces-barre">
    <span>${session.nom ? T('Bonjour ', 'Hola, ') + `<b>${esc(session.nom)}</b>` : `<b>${esc(session.email)}</b>`}</span>
    ${liens.join('')}
    <button class="lien" type="button" data-sortir>${T('Se déconnecter', 'Cerrar sesión')}</button>
  </div>`;
  box.querySelector('[data-sortir]').addEventListener('click', async () => { await signOut(auth); location.reload(); });
}

function refus(){
  zone.classList.remove('connecte');
  box.innerHTML = `<div class="card acces-card">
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
    }).catch(err => console.error('Résultat non enregistré', err));
  }
};

// Page « Mon espace » : les résultats de l'élève.
async function mesResultats(){
  let sec = document.getElementById('mes-resultats');
  if(!sec) return;
  sec.hidden = false;
  const liste = sec.querySelector('.liste');
  try {
    const snap = await getDocs(query(collection(db, 'resultats'), where('uid', '==', session.user.uid)));
    const r = snap.docs.map(d => d.data()).sort((a, b) => (b.date?.toMillis() || 0) - (a.date?.toMillis() || 0));
    if(!r.length){ liste.innerHTML = `<p class="muted">${T('Pas encore d\'exercice terminé. <a href="exercices.html">C\'est parti !</a>', 'Todavía no has terminado ningún ejercicio. <a href="exercices.html">¡Vamos!</a>')}</p>`; return; }
    liste.innerHTML = `<table class="tab"><thead><tr><th>${T('Date', 'Fecha')}</th><th>${T('Exercice', 'Ejercicio')}</th><th>${T('Score', 'Puntaje')}</th></tr></thead><tbody>`
      + r.map(x => `<tr><td>${date(x.date)}</td><td><a href="${esc(x.page)}.html">${esc(x.titre)}</a></td><td><b>${x.score}/${x.total}</b></td></tr>`).join('')
      + '</tbody></table>';
  } catch(err){ liste.innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; }
}

onAuthStateChanged(auth, async user => {
  if(!user){ session = null; formulaire(); pret(null); return; }
  const email = (user.email || '').toLowerCase();
  const lire = p => getDoc(p).then(d => d.exists() ? d.data() : null).catch(() => null);
  const [el, ad] = await Promise.all([lire(doc(db, 'eleves', email)), lire(doc(db, 'admins', user.uid))]);
  session = {user, email, nom: el ? el.nom : '', actif: !!(el && el.actif), admin: !!ad};
  if(!session.actif && !session.admin){ refus(); pret(null); return; }
  barre();
  if(EXOS) await ouvrir();
  if(PAGE === 'espace') mesResultats();
  pret(session);
});
