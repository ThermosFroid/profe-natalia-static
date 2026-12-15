// Page Administration : ajouter ou retirer des élèves, et voir leurs résultats.
// Réservée aux comptes inscrits dans la collection « admins » de Firestore (identifiant du compte, voir _outils/LISEZMOI.md).
//
// Ajouter une élève : on l'inscrit dans « eleves », on lui crée un compte (avec un mot de passe aléatoire,
// grâce à une seconde connexion Firebase pour ne pas déconnecter l'administratrice), puis Firebase lui envoie
// l'e-mail « choisir mon mot de passe ». L'élève ne reçoit donc jamais de mot de passe par quelqu'un d'autre.
//
// Deux sections de admin.html : #admin (la liste des élèves) et #admin-resultats.
// Exercices : la colonne « Exercices » dit combien sont ouverts à l'élève ; le bouton « Gérer les exercices » mène à la page
// gestion-exercices.html (l'élève passe par le stockage de session, jamais dans l'adresse).
// Tarif personnel : un prix par durée convenu avec un élève (fiche eleves, champ tarif), appliqué à ses demandes de cours
// et aux cours ajoutés pour lui (page Mes cours et agenda) ; les cours déjà prévus gardent leur prix.
import { quandPret } from './espace.js?v=5c7fef33';
import {
  config, db, T, ES, esc, date, erreur, nomPage, pastille, listeErreurs, initializeApp, getAuth, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut,
  doc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, orderBy, limit, serverTimestamp, writeBatch, deleteField,
  TARIF, montant, nouveauTri, trier, enTete, menuTri, ecouterTri, ORDRE
} from './firebase.js?v=23aeef65';
import { CATALOGUE } from './catalogue-exercices.js?v=b370b7e8';

const sec = document.getElementById('admin');
const secR = document.getElementById('admin-resultats');
const second = getAuth(initializeApp(config, 'creation'));
let eleves = [];       // [{email, nom, actif, ajoute, langue, tarif}]
let choisie = '';      // e-mail de l'élève dont on regarde les résultats ('' : tout le monde)
// Venue de la page Gestion des exercices (« Voir les résultats de … ») : on ouvre les résultats de la fiche choisie
try { choisie = sessionStorage.getItem('pn-resultats-eleve') || ''; sessionStorage.removeItem('pn-resultats-eleve'); } catch(err){}
// Toutes les clés d'exercice du site (catalogue-exercices.js) : pour compter ceux qui sont ouverts à chaque élève
const CLES = new Set(CATALOGUE.flatMap(g => g.cartes.flatMap(c => c.etapes.flatMap(e => e.ex.map(x => x.cle)))));
const nbOuverts = e => Object.keys(e.ouverts || {}).filter(k => CLES.has(k)).length;
// Tableau des élèves : colonnes triables (voir trier() dans firebase.js), par nom au départ.
// Tarif : prix d'une heure en visio (tarif personnel en cours, sinon normal) ; un tarif personnel n'est jamais plus cher.
const COL_ELEVES = {
  nom: {nom: T('Élève', 'Alumno'), val: e => e.nom, ordre: ORDRE.texte},
  ajoute: {nom: T('Ajouté le', 'Agregado el'), val: e => e.ajoute && e.ajoute.toDate ? e.ajoute.toDate() : null, ordre: ORDRE.date},
  tarif: {nom: T('Tarif', 'Tarifa'), val: e => tarifEnCours(e.tarif) ? e.tarif[60] : TARIF[60],
    ordre: [T('le moins cher d\'abord', 'la más barata primero'), T('le plus cher d\'abord', 'la más cara primero')]},
  exos: {nom: T('Exercices', 'Ejercicios'), val: nbOuverts,
    ordre: [T('le moins d\'exercices ouverts d\'abord', 'menos ejercicios abiertos primero'), T('le plus d\'exercices ouverts d\'abord', 'más ejercicios abiertos primero')]}
};
const triEleves = nouveauTri('nom');

const SITE = 'https://profenatalia.fr/';
const lienEspace = langue => SITE + (langue === 'es' ? 'es/' : '') + 'espace.html';
const motDePasseAleatoire = () => crypto.getRandomValues(new Uint32Array(4)).join('-') + 'Aa!';

quandPret(s => {
  if(!s || !s.admin){
    sec.hidden = secR.hidden = true;
    if(s) document.querySelector('.acces .wrap').insertAdjacentHTML('beforeend',
      `<p class="acces-msg non reserve">${T('Cette page est réservée à l\'administration du site.', 'Esta página está reservada a la administración del sitio.')}</p>`);
    return;
  }
  monter();
  chargerEleves().then(resultats).then(() => { if(choisie) secR.scrollIntoView(); });
});

// Le menu « Compte ▾ » d'un élève est posé sous son bouton : on le referme dès que la page ou le tableau défile
document.addEventListener('scroll', () => document.querySelectorAll('.menu-compte:popover-open').forEach(m => m.hidePopover()), {capture: true, passive: true});

// Construit les deux sections de la page (la liste se remplit ensuite).
function monter(){
  sec.hidden = secR.hidden = false;
  sec.querySelector('.wrap').innerHTML = `
    <div class="eyebrow">Alumnos</div>
    <h2>${T('Élèves', 'Alumnos')}</h2>
    <p class="muted compte" style="margin-top:8px"></p>
    <form class="card ajout">
      <h3>${T('Ajouter à la liste', 'Agregar a la lista')}</h3>
      <p class="muted">${T('Un e-mail part tout de suite pour choisir le mot de passe.', 'Se envía enseguida un correo para elegir la contraseña.')}</p>
      <div class="champs">
        <label>${T('Nom', 'Nombre')}<input name="nom" required autocomplete="off"></label>
        <label>${T('Adresse e-mail', 'Correo electrónico')}<input name="email" type="email" required autocomplete="off"></label>
        <label>${T('Langue de l\'e-mail', 'Idioma del correo')}<select name="langue">
          <option value="fr"${ES ? '' : ' selected'}>Français</option><option value="es"${ES ? ' selected' : ''}>Español</option></select></label>
        <button class="btn b" type="submit">${T('Ajouter', 'Agregar')}</button>
      </div>
      <p class="acces-msg" aria-live="polite"></p>
    </form>
    <div class="liste-eleves"></div>`;
  secR.querySelector('.wrap').innerHTML = `
    <div class="eyebrow">Resultados</div>
    <div class="res-tete">
      <h2>${T('Résultats', 'Resultados')}</h2>
      <label class="filtre">${T('Voir', 'Ver')}<select></select></label>
    </div>
    <div class="resultats"></div>`;
  sec.querySelector('.ajout').addEventListener('submit', ajouter);
  ecouterTri(sec.querySelector('.liste-eleves'), triEleves, afficherEleves);
  monterTarif();
  secR.querySelector('.filtre select').addEventListener('change', e => { choisie = e.target.value; resultats(); });
}

function dire(el, t, ok){ el.textContent = t; el.className = 'acces-msg ' + (ok ? 'ok' : 'non'); }

async function chargerEleves(){
  try {
    const snap = await getDocs(collection(db, 'eleves'));
    eleves = snap.docs.map(d => ({email: d.id, ...d.data()})).sort((a, b) => a.nom.localeCompare(b.nom));
  } catch(err){ sec.querySelector('.liste-eleves').innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; return; }
  afficherEleves();
}

function afficherEleves(){
  const zone = sec.querySelector('.liste-eleves');
  const actifs = eleves.filter(e => e.actif).length;
  sec.querySelector('.compte').textContent = !eleves.length ? ''
    : T(`${eleves.length} personne${eleves.length > 1 ? 's' : ''} dans la liste, dont ${actifs} avec un accès actif.`,
        `${eleves.length} persona${eleves.length > 1 ? 's' : ''} en la lista, ${actifs} con acceso activo.`);
  // Le filtre des résultats suit la liste.
  const filtre = secR.querySelector('.filtre select');
  filtre.innerHTML = `<option value="">${T('Les 50 derniers, toute la liste', 'Los últimos 50, toda la lista')}</option>`
    + eleves.map(e => `<option value="${esc(e.email)}">${esc(e.nom)}</option>`).join('');
  filtre.value = choisie;
  if(!eleves.length){ zone.innerHTML = `<div class="card vide"><p>${T('Personne dans la liste pour l\'instant : ajoutez vos élèves ci-dessus.', 'Todavía no hay nadie en la lista: agrega a tus estudiantes arriba.')}</p></div>`; return; }
  // Cinq colonnes, sans défilement sur un écran d'ordinateur : l'accès et la date d'ajout sont sous le nom,
  // la gestion du compte (rarement utile) dans un petit menu « Compte ▾ »
  const t = triEleves, c = COL_ELEVES;
  zone.innerHTML = `${menuTri(t, c)}<div class="tab-wrap"><table class="tab tab-eleves"><thead><tr>
      ${enTete(t, c, ['nom', 'ajoute'])}${enTete(t, c, 'tarif')}${enTete(t, c, 'exos')}<th>${T('Suivi', 'Seguimiento')}</th><th>${T('Compte', 'Cuenta')}</th>
    </tr></thead><tbody>${trier(eleves, t, c).map((e, i) => `<tr data-email="${esc(e.email)}"${e.actif ? '' : ' class="suspendu"'}>
      <td class="td-eleve"><span class="nom-ligne"><b class="nom">${esc(e.nom)}</b>${e.actif ? `<span class="note-score oui">${T('Actif', 'Activo')}</span>` : `<span class="note-score gris">${T('Suspendu', 'Suspendido')}</span>`}</span>
        <span class="page">${esc(e.email)}</span>${e.ajoute ? `<span class="ajoute">${T('Ajouté le', 'Agregado el')} ${jour(e.ajoute)}</span>` : ''}</td>
      <td class="tarif-cell">${celluleTarif(e)}<button class="lien" data-a="tarif">${T('Changer', 'Cambiar')}</button></td>
      <td class="exos-cell">${celluleExos(e)}<a class="btn b petit" href="gestion-exercices.html" data-gerer>${T('Gérer les exercices', 'Gestionar los ejercicios')}</a></td>
      <td class="suivi"><div class="actions"><button class="btn b petit" data-a="voir">${T('Résultats', 'Resultados')}</button>
        <a class="btn b petit" href="bibliotheque.html#prets" data-livres>${T('Livres', 'Libros')}</a></div></td>
      <td class="gestion"><button class="btn o clair petit" type="button" popovertarget="compte-${i}" aria-label="${T(`Gérer le compte de ${esc(e.nom)}`, `Gestionar la cuenta de ${esc(e.nom)}`)}">${T('Compte', 'Cuenta')} <span aria-hidden="true">▾</span></button>
        <div class="menu-compte" id="compte-${i}" popover>
          <button type="button" data-a="renommer">${T('Renommer', 'Cambiar nombre')}</button>
          <button type="button" data-a="actif">${e.actif ? T('Suspendre l\'accès', 'Suspender el acceso') : T('Réactiver l\'accès', 'Reactivar el acceso')}</button>
          <button type="button" data-a="inviter">${T('Renvoyer l\'e-mail du mot de passe', 'Reenviar el correo de la contraseña')}</button>
          <button type="button" class="rouge" data-a="suppr">${T('Supprimer de la liste', 'Eliminar de la lista')}</button>
        </div></td></tr>`).join('')}</tbody></table></div>
    <p class="acces-msg" aria-live="polite"></p>`;
  // Menu « Compte ▾ » : posé sous son bouton à l'ouverture (il s'affiche au-dessus de la page), refermé au défilement
  zone.querySelectorAll('.menu-compte').forEach(m => m.addEventListener('toggle', ev => {
    if(ev.newState !== 'open') return;
    const r = zone.querySelector(`[popovertarget="${m.id}"]`).getBoundingClientRect();
    const bas = r.bottom + 6 + m.offsetHeight > innerHeight;
    m.style.top = (bas ? Math.max(8, r.top - 6 - m.offsetHeight) : r.bottom + 6) + 'px';
    m.style.left = Math.max(8, Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8)) + 'px';
  }));
  zone.querySelectorAll('button[data-a]').forEach(b => b.addEventListener('click', () => {
    b.closest('[popover]')?.hidePopover();
    action(b.dataset.a, b.closest('tr').dataset.email);
  }));
  // « Livres » : l'élève choisi passe à la page Bibliothèque par le stockage de session, jamais dans l'adresse
  // (l'adresse des pages est comptée par Umami : aucune adresse e-mail ne doit y figurer)
  zone.querySelectorAll('a[data-livres]').forEach(a => a.addEventListener('click', () => {
    try { sessionStorage.setItem('pn-biblio-eleve', a.closest('tr').dataset.email); } catch(err){}
  }));
  zone.querySelectorAll('a[data-gerer]').forEach(a => a.addEventListener('click', () => {
    try { sessionStorage.setItem('pn-gestion-eleve', a.closest('tr').dataset.email); } catch(err){}
  }));
}

// « 39 ouverts sur 211 » (sous le titre « Exercices » de la colonne), avec une petite barre
function celluleExos(e){
  const n = nbOuverts(e), t = CLES.size;
  return `<span class="resume-exos">${T(`<b>${n}</b> ${n > 1 ? 'ouverts' : 'ouvert'} sur ${t}`, `<b>${n}</b> ${n === 1 ? 'abierto' : 'abiertos'} de ${t}`)}`
    + `<span class="mini-barre" aria-hidden="true"><i style="width:${Math.round(n / t * 100)}%"></i></span></span>`;
}

// Renommer : le nom devient un champ de saisie dans la ligne, avec Enregistrer / Annuler.
function renommer(e){
  const td = sec.querySelector(`tr[data-email="${CSS.escape(e.email)}"] td:first-child`);
  td.innerHTML = `<form class="renommer">
    <input name="nom" value="${esc(e.nom)}" maxlength="100" required aria-label="${T('Nouveau nom', 'Nuevo nombre')}">
    <span class="page">${esc(e.email)}</span>
    <div class="actions"><button class="btn b petit" type="submit">${T('Enregistrer', 'Guardar')}</button>
    <button class="lien" type="button" data-annuler>${T('Annuler', 'Cancelar')}</button></div>
  </form>`;
  const f = td.querySelector('form');
  f.nom.focus(); f.nom.select();
  f.querySelector('[data-annuler]').addEventListener('click', afficherEleves);
  f.addEventListener('keydown', ev => { if(ev.key === 'Escape') afficherEleves(); });
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const nom = f.nom.value.trim();
    if(!nom || nom === e.nom){ afficherEleves(); return; }
    f.querySelector('[type=submit]').disabled = true;
    try {
      await updateDoc(doc(db, 'eleves', e.email), {nom});
      await chargerEleves();
      resultats();  // les résultats affichent le nom à partir de la liste
      dire(sec.querySelector('.liste-eleves > .acces-msg'), T(`${e.nom} s'appelle maintenant ${nom}.`, `${e.nom} ahora se llama ${nom}.`), true);
    } catch(err){
      afficherEleves();
      dire(sec.querySelector('.liste-eleves > .acces-msg'), erreur(err));
    }
  });
}

// Crée le compte s'il n'existe pas encore, puis envoie l'e-mail pour choisir le mot de passe.
// Renvoie true si le compte vient d'être créé, false s'il existait déjà.
async function inviter(email, langue){
  let nouveau = true;
  try { await createUserWithEmailAndPassword(second, email, motDePasseAleatoire()); }
  catch(err){ if(err.code !== 'auth/email-already-in-use') throw err; nouveau = false; }
  finally { if(second.currentUser) await signOut(second); }
  second.languageCode = langue;
  await sendPasswordResetEmail(second, email, {url: lienEspace(langue)});
  return nouveau;
}

async function ajouter(e){
  e.preventDefault();
  const f = e.target, msg = f.querySelector('.acces-msg'), btn = f.querySelector('button');
  const email = f.email.value.trim().toLowerCase(), nom = f.nom.value.trim(), langue = f.langue.value;
  if(eleves.some(x => x.email === email)){ dire(msg, T('Cette adresse est déjà dans la liste.', 'Este correo ya está en la lista.')); return; }
  btn.disabled = true; dire(msg, T('Ajout en cours…', 'Agregando…'), true);
  try {
    await setDoc(doc(db, 'eleves', email), {nom, actif: true, langue, ajoute: serverTimestamp()});
    const nouveau = await inviter(email, langue);
    if(nouveau) dire(msg, T(`${nom} : c'est fait ! Un e-mail part à ${email} pour choisir le mot de passe (à chercher aussi dans les indésirables).`, `${nom}: ¡listo! Se envía un correo a ${email} para elegir la contraseña (que revise también el spam).`), true);
    // Un compte de connexion existait déjà pour cette adresse : normal pour un ancien élève, suspect sinon
    // (n'importe qui peut créer un compte à l'avance avec l'adresse d'un futur élève, voir firestore.rules).
    else dire(msg, T(`${nom} est ajouté, mais attention : un compte de connexion existait déjà pour ${email}. Si ce n'est pas un ancien élève, supprimez ce compte dans la console Firebase (Authentication), puis cliquez sur « Renvoyer l'e-mail ».`,
      `${nom} fue agregado, pero atención: ya existía una cuenta de acceso para ${email}. Si no es un antiguo estudiante, elimina esa cuenta en la consola de Firebase (Authentication) y luego haz clic en «Reenviar el correo».`));
    f.reset(); f.langue.value = ES ? 'es' : 'fr';
  } catch(err){ dire(msg, erreur(err)); }
  btn.disabled = false;
  chargerEleves();
}

async function action(a, email){
  const e = eleves.find(x => x.email === email);
  const msg = () => sec.querySelector('.liste-eleves > .acces-msg');
  try {
    if(a === 'voir'){ choisie = email; secR.querySelector('.filtre select').value = email; resultats(); secR.scrollIntoView(); return; }
    if(a === 'renommer'){ renommer(e); return; }
    if(a === 'tarif'){ ouvrirTarif(e); return; }
    if(a === 'actif'){ await updateDoc(doc(db, 'eleves', email), {actif: !e.actif}); }
    if(a === 'inviter'){
      await inviter(email, e.langue || 'fr');
      dire(msg(), T(`E-mail renvoyé à ${email}.`, `Correo reenviado a ${email}.`), true);
      return;
    }
    if(a === 'suppr'){
      // Ses prêts et ses demandes de livres (page Bibliothèque) sont effacés aussi, mais pas tant qu'un livre n'est pas rendu
      const sesPrets = (await getDocs(query(collection(db, 'prets'), where('eleve', '==', email)))).docs;
      if(sesPrets.some(d => !d.data().rendu)){
        dire(msg(), T(`${e.nom} a encore un livre de la bibliothèque : marquez-le comme rendu (page Bibliothèque) avant de supprimer sa fiche.`, `${e.nom} todavía tiene un libro de la biblioteca: márcalo como devuelto (página Biblioteca) antes de eliminar su ficha.`));
        return;
      }
      if(!confirm(T(`Supprimer ${e.nom} (${email}), tous ses résultats, ses cours (agenda) et l'historique de ses prêts de livres ? C'est définitif.`, `¿Eliminar a ${e.nom} (${email}), todos sus resultados, sus clases (agenda) y el historial de sus préstamos de libros? No se puede deshacer.`))) return;
      const snap = await getDocs(query(collection(db, 'resultats'), where('email', '==', email)));
      const sesDemandes = (await getDocs(query(collection(db, 'demandes'), where('eleve', '==', email)))).docs;
      // Ses cours (page Mes cours et agenda) et les créneaux qu'ils occupaient (même identifiant)
      const sesCours = (await getDocs(query(collection(db, 'cours'), where('eleve', '==', email)))).docs;
      const aEffacer = [...snap.docs, ...sesPrets, ...sesDemandes, ...sesCours, ...sesCours.map(d => ({ref: doc(db, 'creneaux', d.id)}))];
      for(let i = 0; i < aEffacer.length; i += 400){
        const b = writeBatch(db);
        aEffacer.slice(i, i + 400).forEach(d => b.delete(d.ref));
        await b.commit();
      }
      await deleteDoc(doc(db, 'eleves', email));
      if(choisie === email) choisie = '';
      await chargerEleves();
      resultats();
      dire(msg(), T(`${e.nom}, ses résultats, ses cours et ses prêts de livres ont été supprimés. Le compte de connexion reste dans la console Firebase (Authentication) : vous pouvez l'y supprimer aussi.`, `${e.nom}, sus resultados, sus clases y sus préstamos de libros fueron eliminados. La cuenta de acceso sigue en la consola de Firebase (Authentication): también puedes eliminarla ahí.`), true);
      return;
    }
    chargerEleves();
  } catch(err){ dire(msg(), erreur(err)); }
}

// --- Tarif personnel d'un élève ---
const aujourdhui = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Paris'}).format(new Date());
// Date sans l'heure : « 9 déc. 2026 » (jour au format AAAA-MM-JJ, ou date de Firestore)
const jour = ts => ts && ts.toDate ? ts.toDate().toLocaleDateString(ES ? 'es-CO' : 'fr-FR', {day: 'numeric', month: 'short', year: 'numeric'}) : '';
const finCourte = j => new Date(j + 'T12:00:00').toLocaleDateString(ES ? 'es-CO' : 'fr-FR', {day: 'numeric', month: 'short', year: 'numeric'});
// Un tarif personnel court tant que sa date de fin (facultative) n'est pas passée
const tarifEnCours = t => !!t && (!t.fin || t.fin >= aujourdhui());
let tarifDe = null;   // l'élève dont la fenêtre du tarif est ouverte

function celluleTarif(e){
  const t = e.tarif;
  if(!tarifEnCours(t)) return `<span class="note-score gris">${T('Normal', 'Normal')}</span>`
    + (t ? `<span class="detail">${T('tarif personnel terminé le', 'tarifa personal terminada el')} ${finCourte(t.fin)}</span>` : '');
  return `<span class="etiq">${T('Personnel', 'Personal')}</span><dl class="prix-perso"><dt>30 min</dt><dd>${montant(t[30])}</dd>`
    + `<dt>45 min</dt><dd>${montant(t[45])}</dd><dt>1 h</dt><dd>${montant(t[60])}</dd></dl>`
    + `${t.fin ? `<span class="detail">${T('jusqu\'au', 'hasta el')} ${finCourte(t.fin)}</span>` : (t.depuis ? `<span class="detail">${T('depuis le', 'desde el')} ${jour(t.depuis)}</span>` : '')}`;
}

function monterTarif(){
  const champ = (cle, lib, normal) => `<label>${lib}<span class="champ-euros"><input type="number" id="t-${cle}" min="0" max="${TARIF[cle]}" step="0.01" inputmode="decimal" required></span>
      <small class="tarif-normal">${normal}</small></label>`;
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="fenetre" id="f-tarif" aria-labelledby="t-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><div class="eyebrow">Tarifa personal</div><h2 id="t-titre"></h2></div><button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button></div>
  <p>${T('Prix convenus pour un cours en visio, au plus le tarif normal. Ils valent pour ses prochaines demandes et pour les cours que vous ajoutez à son nom ; les cours déjà prévus gardent leur prix.', 'Precios acordados para una clase en línea, como máximo la tarifa normal. Valen para sus próximas solicitudes y para las clases que agregues a su nombre; las clases ya previstas conservan su precio.')}</p>
  <div class="grille-tarif">
    ${champ(30, '30 min', T(`normal : ${montant(TARIF[30])}`, `normal: ${montant(TARIF[30])}`))}
    ${champ(45, '45 min', T(`normal : ${montant(TARIF[45])}`, `normal: ${montant(TARIF[45])}`))}
    ${champ(60, T('1 heure', '1 hora'), T(`normal : ${montant(TARIF[60])}`, `normal: ${montant(TARIF[60])}`))}
    ${champ('dep', T('Déplacement', 'Desplazamiento'), T(`en présentiel, normal : ${montant(TARIF.dep)}`, `en persona, normal: ${montant(TARIF.dep)}`))}
  </div>
  <p class="alerte-tarif" id="t-alerte" role="status"></p>
  <p class="recap-pres" id="t-pres"></p>
  <label><span>${T('Jusqu\'au', 'Hasta el')} <small>${T('facultatif : sans date, le tarif dure jusqu\'à ce que vous le changiez', 'opcional: sin fecha, la tarifa dura hasta que la cambies')}</small></span><input type="date" id="t-fin"></label>
  <p class="note" id="t-vu"></p>
  <p class="acces-msg" id="t-msg" aria-live="polite"></p>
  <div class="boutons"><button class="btn y" type="button" id="t-ok">${T('Enregistrer', 'Guardar')}</button><button class="lien" type="button" id="t-normal">${T('Revenir au tarif normal', 'Volver a la tarifa normal')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
</form>
</dialog>`);
  document.querySelectorAll('#f-tarif [data-fermer]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  document.querySelector('#f-tarif .grille-tarif').addEventListener('input', verifierTarif);
  document.getElementById('t-ok').addEventListener('click', sauverTarif);
  document.getElementById('t-normal').addEventListener('click', tarifNormal);
}

// Les quatre montants saisis (virgule acceptée), ou null si l'un n'est pas un montant
function lireTarif(){
  const t = {};
  for(const cle of [30, 45, 60, 'dep']){
    const v = Math.round(Number(String(document.getElementById('t-' + cle).value).replace(',', '.')) * 100) / 100;
    if(document.getElementById('t-' + cle).value === '' || !Number.isFinite(v) || v < 0 || v > TARIF[cle]) return null;
    t[cle] = v;
  }
  return t;
}

// Avertit si une durée coûte plus cher qu'une durée plus longue, et montre les prix en présentiel
function verifierTarif(){
  const t = lireTarif(), alerte = document.getElementById('t-alerte'), pres = document.getElementById('t-pres');
  if(!t){ alerte.textContent = ''; pres.textContent = ''; return; }
  const trop = [[30, 45], [45, 60], [30, 60]].find(([a, b]) => t[a] > t[b]);
  alerte.textContent = !trop ? '' : T(`Le cours de ${trop[0]} min (${montant(t[trop[0]])}) coûte plus cher que le cours ${trop[1] === 60 ? 'd\'une heure' : `de ${trop[1]} min`} (${montant(t[trop[1]])}). Vérifiez avant d'enregistrer.`,
    `La clase de ${trop[0]} min (${montant(t[trop[0]])}) cuesta más que la clase de ${trop[1] === 60 ? 'una hora' : `${trop[1]} min`} (${montant(t[trop[1]])}). Verifica antes de guardar.`);
  pres.innerHTML = T(`En présentiel : <b>${montant(t[30] + t.dep)}</b> les 30 min, <b>${montant(t[45] + t.dep)}</b> les 45 min, <b>${montant(t[60] + t.dep)}</b> l'heure.`,
    `En persona: <b>${montant(t[30] + t.dep)}</b> los 30 min, <b>${montant(t[45] + t.dep)}</b> los 45 min, <b>${montant(t[60] + t.dep)}</b> la hora.`);
}

function ouvrirTarif(e){
  tarifDe = e;
  const t = tarifEnCours(e.tarif) ? e.tarif : TARIF;
  for(const cle of [30, 45, 60, 'dep']) document.getElementById('t-' + cle).value = String(t[cle]);
  document.getElementById('t-fin').value = tarifEnCours(e.tarif) ? e.tarif.fin : '';
  document.getElementById('t-fin').min = aujourdhui();
  document.getElementById('t-titre').textContent = T(`Tarif de ${e.nom}`, `Tarifa de ${e.nom}`);
  document.getElementById('t-vu').textContent = T(`${e.nom} voit ce tarif dans « Mes cours et agenda ». Aucun autre élève ne le voit.`, `${e.nom} ve esta tarifa en «Mis clases y agenda». Ningún otro estudiante la ve.`);
  document.getElementById('t-normal').hidden = !e.tarif;
  const msg = document.getElementById('t-msg'); msg.textContent = ''; msg.className = 'acces-msg';
  verifierTarif();
  document.getElementById('f-tarif').showModal();
}

async function sauverTarif(){
  const msg = document.getElementById('t-msg'), t = lireTarif(), fin = document.getElementById('t-fin').value;
  if(!t){ dire(msg, T(`Chaque prix doit être compris entre 0 € et le tarif normal (${montant(TARIF[30])}, ${montant(TARIF[45])}, ${montant(TARIF[60])}, ${montant(TARIF.dep)} pour le déplacement).`,
    `Cada precio debe estar entre 0 € y la tarifa normal (${montant(TARIF[30])}, ${montant(TARIF[45])}, ${montant(TARIF[60])}, ${montant(TARIF.dep)} para el desplazamiento).`)); return; }
  if(fin && fin < aujourdhui()){ dire(msg, T('La date de fin est déjà passée.', 'La fecha de fin ya pasó.')); return; }
  // Les mêmes prix que le tarif normal, sans date de fin : pas besoin de tarif personnel
  const commeNormal = [30, 45, 60, 'dep'].every(c => t[c] === TARIF[c]) && !fin;
  try {
    await updateDoc(doc(db, 'eleves', tarifDe.email), {tarif: commeNormal ? deleteField() : {...t, fin, depuis: serverTimestamp()}});
    document.getElementById('f-tarif').close();
    await chargerEleves();
    dire(sec.querySelector('.liste-eleves > .acces-msg'), commeNormal ? T(`${tarifDe.nom} paie le tarif normal.`, `${tarifDe.nom} paga la tarifa normal.`)
      : T(`Tarif de ${tarifDe.nom} enregistré : il vaut pour ses prochains cours.`, `Tarifa de ${tarifDe.nom} guardada: vale para sus próximas clases.`), true);
  } catch(err){ dire(msg, erreur(err)); }
}

async function tarifNormal(){
  const msg = document.getElementById('t-msg');
  try {
    await updateDoc(doc(db, 'eleves', tarifDe.email), {tarif: deleteField()});
    document.getElementById('f-tarif').close();
    await chargerEleves();
    dire(sec.querySelector('.liste-eleves > .acces-msg'), T(`${tarifDe.nom} revient au tarif normal pour ses prochains cours.`, `${tarifDe.nom} vuelve a la tarifa normal para sus próximas clases.`), true);
  } catch(err){ dire(msg, erreur(err)); }
}

async function resultats(){
  const zone = secR.querySelector('.resultats');
  zone.innerHTML = `<p class="muted">${T('Chargement…', 'Cargando…')}</p>`;
  let r;
  try {
    const q = choisie
      ? query(collection(db, 'resultats'), where('email', '==', choisie))
      : query(collection(db, 'resultats'), orderBy('date', 'desc'), limit(50));
    r = (await getDocs(q)).docs.map(d => d.data()).sort((a, b) => (b.date?.toMillis() || 0) - (a.date?.toMillis() || 0));
  } catch(err){ zone.innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; return; }
  afficherResultats(r);
}

function afficherResultats(r){
  const zone = secR.querySelector('.resultats');
  const nomDe = email => (eleves.find(x => x.email === email) || {}).nom || email;
  if(!r.length){ zone.innerHTML = `<div class="card vide"><p>${T('Aucun exercice terminé pour l\'instant.', 'Todavía no hay ejercicios terminados.')}</p></div>`; return; }
  const moy = Math.round(r.reduce((s, x) => s + x.score / x.total, 0) / r.length * 100);
  const stats = choisie ? `<div class="lv stats">
      <div class="card"><small>${T('Exercices terminés', 'Ejercicios terminados')}</small><strong>${r.length}</strong></div>
      <div class="card"><small>${T('Réussite moyenne', 'Promedio de aciertos')}</small><strong>${moy} %</strong></div>
      <div class="card"><small>${T('Dernier exercice', 'Último ejercicio')}</small><strong class="petit">${date(r[0].date)}</strong></div>
    </div>` : '';
  zone.innerHTML = stats + `<div class="tab-wrap"><table class="tab"><thead><tr>
      <th>${T('Date', 'Fecha')}</th>${choisie ? '' : `<th>${T('Élève', 'Alumno')}</th>`}<th>${T('Exercice', 'Ejercicio')}</th><th>${T('Score', 'Puntaje')}</th><th>${T('Erreurs', 'Errores')}</th>
    </tr></thead><tbody>${r.map(x => `<tr>
      <td class="date">${date(x.date)}</td>${choisie ? '' : `<td><b class="nom">${esc(nomDe(x.email))}</b></td>`}
      <td><b class="titre">${esc(x.titre)}</b><span class="page">${esc(nomPage(x.page))}</span></td>
      <td>${pastille(x.score, x.total)}</td>
      <td>${listeErreurs(x.erreurs)}</td>
    </tr>`).join('')}</tbody></table></div>`;
}
