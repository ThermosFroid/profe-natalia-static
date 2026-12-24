// Connexion à Firebase (projet « profe-natalia »), partagée par espace.js et admin.js.
// Cette configuration n'est pas secrète : ce sont les règles de sécurité (firestore.rules)
// et la liste des domaines autorisés de la console Firebase qui protègent les données.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

export const config = {
  apiKey: 'AIzaSyDPIlLOqD3PY-sdP3JH6AZOMq-ZlMA_9Hw',
  authDomain: 'profe-natalia.firebaseapp.com',
  projectId: 'profe-natalia',
  storageBucket: 'profe-natalia.firebasestorage.app',
  messagingSenderId: '165919002893',
  appId: '1:165919002893:web:a669dd9f7e9ee76199a044'
};

export const ES = document.documentElement.lang === 'es';
export const T = (fr, es) => ES ? es : fr;

export const app = initializeApp(config);
export const auth = getAuth(app);
auth.languageCode = ES ? 'es' : 'fr';  // langue des e-mails envoyés par Firebase (mot de passe oublié)
export const db = getFirestore(app);

export {
  onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
  createUserWithEmailAndPassword, getAuth
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
export {
  doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, collection, query, where, orderBy, limit,
  serverTimestamp, writeBatch, Timestamp, deleteField
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
export { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';

// Tarif en vigueur des cours en direct (CGV, article 5) : prix d'un cours en visio selon sa durée, et déplacement en présentiel.
// À changer en même temps que la page Tarifs, les CGV et prixValide dans firestore.rules.
export const TARIF = {30: 9, 45: 12, 60: 15, dep: 5};
// Montant court : « 9 € », « 8,50 € » (espace insécable : le « € » ne part jamais seul à la ligne)
export const montant = n => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + '\u00a0€';

// Adresse du script Google Apps Script qui prévient Profe Natalia par e-mail d'une demande (livre, cours) ou d'une annulation
// de cours (déploiement « Application Web », voir _prive/apps-script/LISEZMOI.md). Vide : pas d'e-mail, la demande reste
// visible dans la page de l'administratrice.
export const NOTIFICATION = 'https://script.google.com/macros/s/AKfycby34gB_AnoQaCwArRqtseiDasEiuS0KmTbxTdiQ-mxkrHI4djUVrzoilHsWOMBWxEPq/exec';

// Prévient un élève par e-mail quand une administratrice agit sur ses cours ou ses livres (même script) :
// corps = {cours: [id…], action, avant?}, {pret: id} ou {demande: id, action: 'refuse'}. Le script vérifie que le jeton
// est celui d'une administratrice et écrit l'e-mail à partir de la base. Rend vrai si l'e-mail est parti
// (ou l'était déjà), faux sinon : la page dit alors de prévenir l'élève.
export async function prevenirEleve(corps){
  if(!NOTIFICATION || !auth.currentUser) return false;
  try {
    const jeton = await auth.currentUser.getIdToken();
    const r = await fetch(NOTIFICATION, {method: 'POST', body: JSON.stringify({...corps, jeton, eleve: true})});
    const etat = (await r.json()).etat;
    return etat === 'ok' || etat === 'deja';
  } catch(err){ console.warn(err); return false; }
}
// Phrase ajoutée au message de la prof après un appel à prevenirEleve
export const avisEleve = (parti, nom) => parti
  ? T(` Un e-mail a prévenu ${nom}.`, ` Un correo le avisó a ${nom}.`)
  : T(` L'e-mail n'est pas parti : pensez à prévenir ${nom}.`, ` El correo no se envió: recuerda avisarle a ${nom}.`);

// E-mails automatiques d'un élève (champ avis de sa fiche : false = coupés par la prof dans l'Administration, absent = envoyés).
// La case « Prévenir … par e-mail » d'une fenêtre (agenda, bibliothèque) est cochée d'office selon ce réglage ; la prof peut la
// changer pour une fois. aide : petite précision sous la case (quand le réglage n'est pas coupé).
export function caseAvis(input, span, nom, avis, aide = ''){
  input.checked = avis !== false;
  span.innerHTML = T(`Prévenir ${esc(nom)} par e-mail`, `Avisar a ${esc(nom)} por correo`)
    + (avis === false ? `<small>${T(`e-mails coupés pour ${esc(nom)} : cochez pour cette fois`, `correos desactivados para ${esc(nom)}: marca para esta vez`)}</small>`
      : aide ? `<small>${aide}</small>` : '');
}
// Phrase ajoutée au message de la prof quand la case n'est pas cochée
export const sansEmail = (nom, avis) => avis === false
  ? T(` Pas d'e-mail (e-mails coupés) : pensez à prévenir ${nom}.`, ` Sin correo (correos desactivados): recuerda avisarle a ${nom}.`)
  : T(` Pas d'e-mail : pensez à prévenir ${nom}.`, ` Sin correo: recuerda avisarle a ${nom}.`);

// Petit utilitaire : texte échappé pour l'insérer dans du HTML.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// --- Tri des tableaux (Bibliothèque, Administration) ---
// Un tableau triable décrit ses colonnes : {cle: {nom: 'Livre', val: ligne => valeur, ordre: [libellé croissant, libellé décroissant]}}.
// La valeur est un texte, un nombre, une date, ou une liste de ces valeurs (comparée dans l'ordre) ; vide, elle va toujours en dernier.
// Sur ordinateur : un bouton dans l'en-tête de chaque colonne triable (aria-sort sur la colonne triée ; un 2e clic inverse l'ordre).
// Sur téléphone, où les en-têtes sont cachés : un menu « Trier par » au-dessus du tableau (menuTri).
// État d'un tableau : {cle, sens, puis} (sens 1 croissant, -1 décroissant ; puis : colonne qui départage les égalités).
export const nouveauTri = (cle, puis = cle) => ({cle, sens: 1, puis});
const COLLATION = new Intl.Collator(ES ? 'es' : 'fr', {numeric: true, sensitivity: 'base'});
const vide = v => v === null || v === undefined || v === '' || (typeof v === 'number' && isNaN(v));
function comparer(a, b, sens = 1){
  if(vide(a) || vide(b)) return vide(a) === vide(b) ? 0 : vide(a) ? 1 : -1;
  if(Array.isArray(a)){ for(let i = 0; i < a.length; i++){ const c = comparer(a[i], b[i], sens); if(c) return c; } return 0; }
  return sens * (typeof a === 'string' ? COLLATION.compare(a, b) : +a - +b);
}
export function trier(liste, tri, colonnes){
  const v = colonnes[tri.cle].val, w = colonnes[tri.puis] && colonnes[tri.puis].val;
  return [...liste].sort((x, y) => comparer(v(x), v(y), tri.sens) || (w ? comparer(w(x), w(y)) : 0));
}
// En-tête d'une colonne triable. cles : une colonne, ou plusieurs quand une cellule en montre plusieurs
// (Élève : le nom, et la date d'ajout écrite dessous) : un bouton par tri, le premier donne son nom à la colonne.
export function enTete(tri, colonnes, cles, classe = ''){
  cles = [].concat(cles);
  const actif = cles.includes(tri.cle);
  return `<th${classe ? ` class="${classe}"` : ''}${actif ? ` aria-sort="${tri.sens > 0 ? 'ascending' : 'descending'}"` : ''}>`
    + cles.map((cle, i) => { const oui = tri.cle === cle;
      return `<button class="tri${i ? ' second' : ''}${oui ? ' actif' : ''}" type="button" data-tri="${cle}">${colonnes[cle].nom}`
        + `<span class="fleche" aria-hidden="true">${oui ? (tri.sens > 0 ? '▲' : '▼') : '↕'}</span></button>`; }).join('') + '</th>';
}
// Menu « Trier par » (téléphone) : chaque colonne dans les deux sens, « Livre (A → Z) »
export function menuTri(tri, colonnes){
  const choix = Object.entries(colonnes).flatMap(([cle, c]) => [1, -1].map(s =>
    `<option value="${cle}:${s}"${tri.cle === cle && tri.sens === s ? ' selected' : ''}>${c.nom} (${c.ordre[s > 0 ? 0 : 1]})</option>`));
  return `<label class="filtre tri-mobile">${T('Trier par', 'Ordenar por')}<select data-tri-menu>${choix.join('')}</select></label>`;
}
// Écoute les en-têtes et le menu d'une zone redessinée à chaque tri (dessiner) ; le focus revient sur la commande utilisée
export function ecouterTri(zone, tri, dessiner){
  zone.addEventListener('click', e => {
    const b = e.target.closest('button[data-tri]');
    if(!b) return;
    const cle = b.dataset.tri;
    tri.sens = tri.cle === cle ? -tri.sens : 1; tri.cle = cle;
    dessiner();
    const n = zone.querySelector(`button[data-tri="${cle}"]`); if(n) n.focus();
  });
  zone.addEventListener('change', e => {
    if(!e.target.matches('[data-tri-menu]')) return;
    const [cle, s] = e.target.value.split(':');
    tri.cle = cle; tri.sens = +s;
    dessiner();
    const n = zone.querySelector('[data-tri-menu]'); if(n) n.focus();
  });
}
// Libellés des deux sens, pour les colonnes ordinaires
// Petit menu d'actions qui s'ouvre sous son bouton (« Compte ▾ » de l'Administration, « Gérer ▾ » de la Bibliothèque) :
// un élément .menu-compte avec l'attribut popover, ouvert par un bouton popovertarget. Il s'affiche au-dessus de la page :
// on le pose sous son bouton (ou au-dessus, s'il n'y a pas la place) et on le referme dès que la page ou le tableau défile.
export function menusSousBouton(zone){
  zone.querySelectorAll('.menu-compte').forEach(m => m.addEventListener('toggle', ev => {
    if(ev.newState !== 'open') return;
    const r = zone.querySelector(`[popovertarget="${m.id}"]`).getBoundingClientRect();
    const bas = r.bottom + 6 + m.offsetHeight > innerHeight;
    m.style.top = (bas ? Math.max(8, r.top - 6 - m.offsetHeight) : r.bottom + 6) + 'px';
    m.style.left = Math.max(8, Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8)) + 'px';
  }));
}
document.addEventListener('scroll', () => document.querySelectorAll('.menu-compte:popover-open').forEach(m => m.hidePopover()), {capture: true, passive: true});

export const ORDRE = {
  texte: ['A → Z', 'Z → A'],
  date: [T('plus ancien d\'abord', 'más antiguo primero'), T('plus récent d\'abord', 'más reciente primero')],
  echeance: [T('le plus proche d\'abord', 'más cercana primero'), T('le plus lointain d\'abord', 'más lejana primero')],
  niveau: ['A1 → C2', 'C2 → A1']
};

// Date lisible, dans la langue de la page.
export const date = ts => ts && ts.toDate ? ts.toDate().toLocaleString(ES ? 'es-CO' : 'fr-FR', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'}) : '';

// Messages d'erreur de Firebase, en clair.
export const erreur = e => {
  const c = e && e.code || '';
  if(c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found' || c === 'auth/invalid-email')
    return T('Adresse e-mail ou mot de passe incorrect.', 'Correo o contraseña incorrectos.');
  if(c === 'auth/too-many-requests') return T('Trop d\'essais. Réessayez dans quelques minutes.', 'Demasiados intentos. Vuelve a intentarlo en unos minutos.');
  if(c === 'auth/network-request-failed' || c === 'unavailable') return T('Pas de connexion à Internet ?', '¿Sin conexión a Internet?');
  if(c === 'permission-denied') return T('Accès refusé.', 'Acceso denegado.');
  // Autre erreur : un message simple pour l'utilisateur, le détail technique seulement dans la console du navigateur
  console.error(e);
  return T('Une erreur est survenue. Réessayez, et si cela continue, écrivez à contact@profenatalia.fr.',
    'Ocurrió un error. Vuelve a intentarlo y, si continúa, escribe a contact@profenatalia.fr.');
};

// Nom de la page d'exercices (pour les tableaux de résultats), dans la langue du site.
const PAGES = {
  presente: ['Le présent', 'El presente'], 'preterito-perfecto': ['Le passé composé', 'El pretérito perfecto'],
  indefinido: ['Le passé simple', 'El pretérito indefinido'], imperfecto: ["L'imparfait", 'El pretérito imperfecto'],
  futuro: ['Le futur', 'El futuro'], imperativo: ["L'impératif", 'El imperativo'], condicional: ['Le conditionnel', 'El condicional'],
  'subjuntivo-presente': ['Le subjonctif présent', 'El presente de subjuntivo'],
  'subjuntivo-imperfecto': ['Le subjonctif imparfait', 'El imperfecto de subjuntivo'],
  'tiempos-compuestos': ['Les temps composés', 'Los tiempos compuestos'],
  'gramatica-a1': ['Grammaire A1', 'Gramática A1'], 'gramatica-a2': ['Grammaire A2', 'Gramática A2'], 'gramatica-b1': ['Grammaire B1', 'Gramática B1'],
  'gramatica-b2': ['Grammaire B2', 'Gramática B2'], 'gramatica-c1': ['Grammaire C1', 'Gramática C1'], 'gramatica-c2': ['Grammaire C2', 'Gramática C2'],
  pronunciacion: ['Prononciation', 'Pronunciación'], expresiones: ['Expressions et faux amis', 'Expresiones y falsos amigos'],
  familia: ['La familia'], colores: ['Los colores'], cuerpo: ['El cuerpo'], cara: ['La cara'], mascotas: ['Las mascotas'], finca: ['Los animales de la finca'], deportes: ['Los deportes'], numeros: ['Los números'], saludos: ['Los saludos'],
  restaurante: ['En el restaurante'], aeropuerto: ['En el aeropuerto'], transporte: ['En el transporte público'], taxi: ['En el taxi'], mercado: ['En el mercado'], tienda: ['En la tienda de ropa'], cine: ['En el cine'], museo: ['En el museo'], hotel: ['En el hotel'],
  medico: ['En el consultorio'], apartamento: ['Buscando apartamento'], entrevista: ['La entrevista de trabajo']
};
export const nomPage = p => { const n = PAGES[p]; return n ? (ES && n[1] ? n[1] : n[0]) : p; };

// Score sous forme de pastille : verte si tout est juste, jaune à partir de la moitié, rouge en dessous.
export const pastille = (score, total) => {
  score = Number(score) || 0; total = Number(total) || 1;  // des nombres seulement : le résultat est inséré en HTML
  const c = score === total ? 'oui' : score / total >= .5 ? 'moyen' : 'non';
  return `<span class="note-score ${c}">${score}/${total}</span>`;
};

// Détail des erreurs d'un exercice, repliable : la question, la réponse donnée (barrée) → la bonne réponse.
export const listeErreurs = erreurs => erreurs && erreurs.length
  ? `<details><summary>${erreurs.length} ${T(erreurs.length > 1 ? 'erreurs' : 'erreur', erreurs.length > 1 ? 'errores' : 'error')}</summary><ul class="erreurs">${erreurs.map(e =>
      `<li>${e.q ? `<span class="err-q" lang="es">${esc(e.q)}</span>` : ''}<span><s>${esc(e.rep)}</s> → <b lang="es">${esc(e.ok)}</b>${e.accent ? ` <span class="muted">(${T('accent', 'tilde')})</span>` : ''}</span></li>`).join('')}</ul></details>`
  : `<span class="muted">${T('Aucune', 'Ninguno')}</span>`;
