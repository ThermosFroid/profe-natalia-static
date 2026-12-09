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
  serverTimestamp, writeBatch
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
export { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';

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
  return T('Une erreur est survenue', 'Ocurrió un error') + (c ? ` (${c}).` : '.');
};
