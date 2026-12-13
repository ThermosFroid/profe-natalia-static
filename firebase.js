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

// Petit utilitaire : texte échappé pour l'insérer dans du HTML.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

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
  gramatica: ['Grammaire', 'Gramática'], 'gramatica-avanzada': ['Grammaire avancée', 'Gramática avanzada'],
  pronunciacion: ['Prononciation', 'Pronunciación'], expresiones: ['Expressions et faux amis', 'Expresiones y falsos amigos'],
  familia: ['La familia'], colores: ['Los colores'], cuerpo: ['El cuerpo'], numeros: ['Los números'], saludos: ['Los saludos'],
  restaurante: ['En el restaurante'], aeropuerto: ['En el aeropuerto'], mercado: ['En el mercado'], hotel: ['En el hotel'],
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
