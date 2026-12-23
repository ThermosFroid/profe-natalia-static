// Page Administration : ajouter ou retirer des élèves, et voir leurs résultats.
// Réservée aux comptes inscrits dans la collection « admins » de Firestore (identifiant du compte, voir _outils/LISEZMOI.md).
//
// Ajouter un élève (fenêtre « + Ajouter un élève ») : on l'inscrit dans « eleves », on lui crée un compte (avec un mot de passe aléatoire,
// grâce à une seconde connexion Firebase pour ne pas déconnecter l'administratrice), puis Firebase lui envoie
// l'e-mail « choisir mon mot de passe ». L'élève ne reçoit donc jamais de mot de passe par quelqu'un d'autre.
//
// Deux sections de admin.html : #admin (la liste des élèves) et #admin-resultats.
// Exercices : la colonne « Exercices » dit combien sont ouverts à l'élève ; le bouton « Gérer les exercices » mène à la page
// gestion-exercices.html (l'élève passe par le stockage de session, jamais dans l'adresse).
// Tarif personnel : un prix par durée convenu avec un élève (fiche eleves, champ tarif), appliqué à ses demandes de cours
// et aux cours ajoutés pour lui (page Mes cours et agenda) ; les cours déjà prévus gardent leur prix. Il peut être plus cher
// que le tarif normal (élève venu d'une plateforme) : un avertissement le signale, et l'élève ne demande alors qu'à ce prix.
// Format habituel (champ format : 'visio', 'pres' ou 'tous', absent = 'tous') : il préchoisit le format des formulaires.
// E-mails automatiques (champ avis : false = coupés, absent = envoyés) : réglés dans « Ajouter un élève » et le menu « Compte ▾ » ;
// ils cochent ou décochent d'office la case « Prévenir … par e-mail » des pages Mes cours et agenda et Bibliothèque.
// Personnes sans compte (collection contacts, cours réservés hors du site et ajoutés dans l'agenda) : leur format et leur
// tarif se changent comme ceux d'un élève ; « Créer son compte » l'ajoute à la liste des élèves et lui passe ses cours.
import { quandPret } from './espace.js?v=c966cd8e';
import {
  config, db, T, ES, esc, date, erreur, nomPage, pastille, listeErreurs, initializeApp, getAuth, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut,
  doc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, orderBy, limit, serverTimestamp, writeBatch, deleteField,
  TARIF, montant, nouveauTri, trier, enTete, menuTri, ecouterTri, ORDRE, menusSousBouton
} from './firebase.js?v=9c21b272';
import { CATALOGUE } from './catalogue-exercices.js?v=ad8df6f0';

const sec = document.getElementById('admin');
const secR = document.getElementById('admin-resultats');
const second = getAuth(initializeApp(config, 'creation'));
let eleves = [];       // [{email, nom, actif, ajoute, langue, tarif, format, avis}]
let contacts = [];     // personnes sans compte : [{id, nom, format, tarif}]
let coursSC = [];      // leurs cours (élève vide, contact : l'identifiant de la personne)
let choisie = '';      // e-mail de l'élève dont on regarde les résultats ('' : tout le monde)
// Venue de la page Gestion des exercices (« Voir les résultats de … ») : on ouvre les résultats de la fiche choisie
try { choisie = sessionStorage.getItem('pn-resultats-eleve') || ''; sessionStorage.removeItem('pn-resultats-eleve'); } catch(err){}
// Toutes les clés d'exercice du site (catalogue-exercices.js) : pour compter ceux qui sont ouverts à chaque élève
const CLES = new Set(CATALOGUE.flatMap(g => g.cartes.flatMap(c => c.etapes.flatMap(e => e.ex.map(x => x.cle)))));
const nbOuverts = e => Object.keys(e.ouverts || {}).filter(k => CLES.has(k)).length;
// Tableau des élèves : colonnes triables (voir trier() dans firebase.js), par nom au départ.
// Format et tarif : trié par le prix d'une heure en visio (tarif personnel en cours, sinon normal).
const COL_ELEVES = {
  nom: {nom: T('Élève', 'Estudiante'), val: e => e.nom, ordre: ORDRE.texte},
  ajoute: {nom: T('Ajouté le', 'Agregado el'), val: e => e.ajoute && e.ajoute.toDate ? e.ajoute.toDate() : null, ordre: ORDRE.date},
  tarif: {nom: T('Format et tarif', 'Modalidad y tarifa'), val: e => tarifEnCours(e.tarif) ? e.tarif[60] : TARIF[60],
    ordre: [T('le moins cher d\'abord', 'la más barata primero'), T('le plus cher d\'abord', 'la más cara primero')]},
  exos: {nom: T('Exercices', 'Ejercicios'), val: nbOuverts,
    ordre: [T('le moins d\'exercices ouverts d\'abord', 'menos ejercicios abiertos primero'), T('le plus d\'exercices ouverts d\'abord', 'más ejercicios abiertos primero')]}
};
const triEleves = nouveauTri('nom');

// Format habituel des cours
const FORMATS = {visio: T('En visio', 'En línea'), pres: T('En présentiel', 'En persona'), tous: T('En visio et présentiel', 'En línea y en persona')};
const optionsFormat = choisi => ['visio', 'pres', 'tous'].map(f => `<option value="${f}"${f === choisi ? ' selected' : ''}>${FORMATS[f]}</option>`).join('');
const LOC = ES ? 'es-CO' : 'fr-FR';
// « mardi 12 janvier » (jour au format AAAA-MM-JJ)
const jourLong = j => new Date(j + 'T12:00:00').toLocaleDateString(LOC, {weekday: 'long', day: 'numeric', month: 'long'});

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
  chargerEleves().then(chargerSansCompte).then(resultats).then(() => { if(choisie) secR.scrollIntoView(); });
});


// Construit les deux sections de la page (la liste se remplit ensuite).
function monter(){
  sec.hidden = secR.hidden = false;
  sec.querySelector('.wrap').innerHTML = `
    <div class="res-tete">
      <div><div class="eyebrow">Estudiantes</div><h2>${T('Élèves', 'Estudiantes')}</h2>
        <p class="muted compte" style="margin-top:8px"></p></div>
      <button class="btn b" type="button" id="ajouter-eleve">${T('+ Ajouter un élève', '+ Agregar un estudiante')}</button>
    </div>
    <p class="acces-msg" id="msg-ajout" aria-live="polite"></p>
    <div class="liste-eleves"></div>
    <div class="partie-sans-compte">
      <h2>${T('Personnes sans compte', 'Personas sin cuenta')}</h2>
      <p>${T('Des personnes à qui vous donnez des cours en dehors du site. Leurs cours sont seulement dans votre agenda ; elles ne voient rien.', 'Personas a las que das clases fuera del sitio. Sus clases están solo en tu agenda; ellas no ven nada.')}</p>
      <div class="liste-sans-compte"><p class="muted">${T('Chargement…', 'Cargando…')}</p></div>
    </div>`;
  secR.querySelector('.wrap').innerHTML = `
    <div class="eyebrow">Resultados</div>
    <div class="res-tete">
      <h2>${T('Résultats', 'Resultados')}</h2>
      <label class="filtre">${T('Voir', 'Ver')}<select></select></label>
    </div>
    <div class="resultats"></div>`;
  document.getElementById('ajouter-eleve').addEventListener('click', ouvrirAjout);
  ecouterTri(sec.querySelector('.liste-eleves'), triEleves, afficherEleves);
  monterTarif();
  monterAjout();
  monterCompte();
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
        <span class="page">${esc(e.email)}</span>${e.ajoute ? `<span class="ajoute">${T('Ajouté le', 'Agregado el')} ${jour(e.ajoute)}</span>` : ''}${e.avis === false ? `<span class="sans-avis">${ICONE_SANS_AVIS}${T('E-mails coupés', 'Correos desactivados')}</span>` : ''}</td>
      <td class="tarif-cell">${celluleTarif(e)}<button class="lien" data-a="tarif">${T('Changer', 'Cambiar')}</button></td>
      <td class="exos-cell">${celluleExos(e)}<a class="btn b petit" href="gestion-exercices.html" data-gerer>${T('Gérer les exercices', 'Gestionar los ejercicios')}</a></td>
      <td class="suivi"><div class="actions"><button class="btn b petit" data-a="voir">${T('Résultats', 'Resultados')}</button>
        <a class="btn b petit" href="bibliotheque.html#prets" data-livres>${T('Livres', 'Libros')}</a></div></td>
      <td class="gestion"><button class="btn o clair petit" type="button" popovertarget="compte-${i}" aria-label="${T(`Gérer le compte de ${esc(e.nom)}`, `Gestionar la cuenta de ${esc(e.nom)}`)}">${T('Compte', 'Cuenta')} <span aria-hidden="true">▾</span></button>
        <div class="menu-compte" id="compte-${i}" popover>
          <button type="button" data-a="renommer">${T('Renommer', 'Cambiar nombre')}</button>
          <button type="button" data-a="actif">${e.actif ? T('Suspendre l\'accès', 'Suspender el acceso') : T('Réactiver l\'accès', 'Reactivar el acceso')}</button>
          <button type="button" data-a="avis">${e.avis === false ? T('Envoyer de nouveau les e-mails', 'Volver a enviar los correos') : T('Ne plus envoyer d\'e-mails', 'No enviar más correos')}</button>
          <button type="button" data-a="inviter">${T('Renvoyer l\'e-mail du mot de passe', 'Reenviar el correo de la contraseña')}</button>
          <button type="button" class="rouge" data-a="suppr">${T('Supprimer de la liste', 'Eliminar de la lista')}</button>
        </div></td></tr>`).join('')}</tbody></table></div>
    <p class="acces-msg" aria-live="polite"></p>`;
  menusSousBouton(zone);  // menu « Compte ▾ » posé sous son bouton, refermé au défilement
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

// --- Ajouter un élève : fenêtre ouverte par « + Ajouter un élève » ---
// Nom, e-mail, langue des e-mails, format habituel, tarif (normal ou personnel dès l'ajout) et e-mails automatiques
// (avis : false si la prof n'en veut pas pour cet élève ; absent, ils partent). L'e-mail du mot de passe part dans tous les cas.
function monterAjout(){
  const normal = T(`${montant(TARIF[30])} les 30 min, ${montant(TARIF[45])} les 45 min, ${montant(TARIF[60])} l'heure en visio ; + ${montant(TARIF.dep)} en présentiel`,
    `${montant(TARIF[30])} los 30 min, ${montant(TARIF[45])} los 45 min, ${montant(TARIF[60])} la hora en línea; + ${montant(TARIF.dep)} en persona`);
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="fenetre" id="f-ajout" aria-labelledby="n-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><div class="eyebrow">Nuevo estudiante</div><h2 id="n-titre">${T('Ajouter un élève', 'Agregar un estudiante')}</h2></div><button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button></div>
  <div class="champs">
    <label class="large">${T('Nom', 'Nombre')} <small>${T('(prénom et nom : le prénom sert dans les e-mails)', '(nombre y apellido: el nombre se usa en los correos)')}</small><input id="n-nom" maxlength="100" autocomplete="off" required></label>
    <label class="large">${T('Adresse e-mail', 'Correo electrónico')}<input type="email" id="n-email" autocomplete="off" required></label>
    <label class="large">${T('Langue des e-mails', 'Idioma de los correos')} <small>${T('invitation et e-mails automatiques', 'invitación y correos automáticos')}</small><select id="n-langue">
      <option value="fr">Français</option><option value="es">Español</option></select></label>
    <label class="large">${T('Format des cours', 'Modalidad de las clases')} <small>${T('choisi d\'office dans ses demandes', 'preseleccionada en sus solicitudes')}</small><select id="n-format">${optionsFormat('tous')}</select></label>
  </div>
  <fieldset class="choix-radio" id="n-tarif"><legend>${T('Tarif', 'Tarifa')}</legend>
    <label><input type="radio" name="n-prix" id="n-normal" checked><span>${T('Tarif normal', 'Tarifa normal')} <small>${normal}</small></span></label>
    <label><input type="radio" name="n-prix" id="n-perso"><span>${T('Tarif personnel', 'Tarifa personal')} <small>${T('par exemple le prix déjà pratiqué sur une plateforme', 'por ejemplo el precio que ya se cobra en una plataforma')}</small></span></label>
  </fieldset>
  <div class="bloc-tarif" id="n-bloc" hidden>
    ${grilleTarif('n')}
    <p class="alerte-tarif" id="n-alerte" role="status"></p>
    <p class="recap-pres" id="n-pres"></p>
    ${champFin('n')}
  </div>
  <label class="case case-mail"><input type="checkbox" id="n-avis" checked><span>${T('Prévenir par e-mail quand je réponds à une demande, ajoute, déplace ou annule un cours, ou prête un livre', 'Avisar por correo cuando respondo a una solicitud, agrego, cambio o cancelo una clase, o presto un libro')}</span></label>
  <p class="note">${T('Un e-mail part tout de suite pour choisir le mot de passe. Aucun exercice n\'est ouvert : ouvrez-les ensuite avec « Gérer les exercices ».', 'Se envía enseguida un correo para elegir la contraseña. No hay ningún ejercicio abierto: ábrelos después con «Gestionar los ejercicios».')}</p>
  <p class="acces-msg" id="n-msg" aria-live="polite"></p>
  <div class="boutons"><button class="btn y" type="button" id="n-ok">${T('Ajouter l\'élève', 'Agregar al estudiante')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
</form>
</dialog>`);
  const f = document.getElementById('f-ajout');
  f.querySelectorAll('[data-fermer]').forEach(b => b.addEventListener('click', () => f.close()));
  document.getElementById('n-tarif').addEventListener('change', () => {
    document.getElementById('n-bloc').hidden = !document.getElementById('n-perso').checked;
    verifierTarif('n');
  });
  f.querySelector('.grille-tarif').addEventListener('input', () => verifierTarif('n'));
  document.getElementById('n-nom').addEventListener('input', () => { if(!document.getElementById('n-bloc').hidden) verifierTarif('n'); });
  document.getElementById('n-ok').addEventListener('click', ajouter);
}

function ouvrirAjout(){
  document.getElementById('n-nom').value = '';
  document.getElementById('n-email').value = '';
  document.getElementById('n-langue').value = ES ? 'es' : 'fr';
  document.getElementById('n-format').value = 'tous';
  document.getElementById('n-normal').checked = true;
  document.getElementById('n-bloc').hidden = true;
  for(const cle of [30, 45, 60, 'dep']) document.getElementById('n-' + cle).value = String(TARIF[cle]);
  document.getElementById('n-fin').value = '';
  document.getElementById('n-fin').min = aujourdhui();
  document.getElementById('n-avis').checked = true;
  const msg = document.getElementById('n-msg'); msg.textContent = ''; msg.className = 'acces-msg';
  document.getElementById('f-ajout').showModal();
  document.getElementById('n-nom').focus();
}

async function ajouter(){
  const msg = document.getElementById('n-msg'), btn = document.getElementById('n-ok');
  const champEmail = document.getElementById('n-email');
  const email = champEmail.value.trim().toLowerCase(), nom = document.getElementById('n-nom').value.trim();
  const langue = document.getElementById('n-langue').value, format = document.getElementById('n-format').value;
  if(!nom){ dire(msg, T('Indiquez le nom de l\'élève.', 'Indica el nombre del estudiante.')); return; }
  if(!email || !champEmail.checkValidity()){ dire(msg, T('Indiquez une adresse e-mail valide.', 'Indica un correo electrónico válido.')); return; }
  if(eleves.some(x => x.email === email)){ dire(msg, T('Cette adresse est déjà dans la liste.', 'Este correo ya está en la lista.')); return; }
  const fiche = {nom, actif: true, langue, format, ajoute: serverTimestamp()};
  if(!document.getElementById('n-avis').checked) fiche.avis = false;
  if(document.getElementById('n-perso').checked){
    const t = lireTarif('n'), fin = document.getElementById('n-fin').value;
    if(!t){ dire(msg, T('Chaque prix doit être un montant de 0 à 100 €.', 'Cada precio debe ser un monto de 0 a 100 €.')); return; }
    if(fin && fin < aujourdhui()){ dire(msg, T('La date de fin est déjà passée.', 'La fecha de fin ya pasó.')); return; }
    // Les mêmes prix que le tarif normal, sans date de fin : pas besoin de tarif personnel
    if(!([30, 45, 60, 'dep'].every(c => t[c] === TARIF[c]) && !fin)) fiche.tarif = {...t, fin, depuis: serverTimestamp()};
  }
  btn.disabled = true; dire(msg, T('Ajout en cours…', 'Agregando…'), true);
  try {
    await setDoc(doc(db, 'eleves', email), fiche);
    const nouveau = await inviter(email, langue);
    document.getElementById('f-ajout').close();
    await chargerEleves();
    const sansAvis = fiche.avis === false ? SANS_AVIS_AJOUT() : '';
    if(nouveau) dire(document.getElementById('msg-ajout'), T(`${nom} : c'est fait ! Un e-mail part à ${email} pour choisir le mot de passe (à chercher aussi dans les indésirables).`, `${nom}: ¡listo! Se envía un correo a ${email} para elegir la contraseña (que revise también el spam).`) + sansAvis, true);
    // Un compte de connexion existait déjà pour cette adresse : normal pour un ancien élève, suspect sinon
    // (n'importe qui peut créer un compte à l'avance avec l'adresse d'un futur élève, voir firestore.rules).
    else dire(document.getElementById('msg-ajout'), T(`${nom} est dans la liste, mais attention : un compte de connexion existait déjà pour ${email}. Si ce n'est pas un ancien élève, supprimez ce compte dans la console Firebase (Authentication), puis cliquez sur « Renvoyer l'e-mail ».`,
      `${nom} ya está en la lista, pero atención: ya existía una cuenta de acceso para ${email}. Si no es un antiguo estudiante, elimina esa cuenta en la consola de Firebase (Authentication) y luego haz clic en «Reenviar el correo».`) + sansAvis);
  } catch(err){ dire(msg, erreur(err)); }
  finally { btn.disabled = false; }
}

// Fin du message d'un ajout (« Ajouter un élève », « Créer son compte ») quand la case des e-mails est décochée
const SANS_AVIS_AJOUT = () => T(' Pas d\'e-mails automatiques pour cet élève (menu « Compte ▾ » pour les rétablir).', ' Sin correos automáticos para este estudiante (menú «Cuenta ▾» para activarlos).');

// Petite enveloppe barrée devant « E-mails coupés », sous le nom d'un élève
const ICONE_SANS_AVIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M3 6h18v12H3z M3 6l9 7 9-7 M4 20 20 4"/></svg>';

async function action(a, email){
  const e = eleves.find(x => x.email === email);
  const m = document.getElementById('msg-ajout'); m.textContent = ''; m.className = 'acces-msg';   // le message d'un ajout s'efface
  const msg = () => sec.querySelector('.liste-eleves > .acces-msg');
  try {
    if(a === 'voir'){ choisie = email; secR.querySelector('.filtre select').value = email; resultats(); secR.scrollIntoView(); return; }
    if(a === 'renommer'){ renommer(e); return; }
    if(a === 'tarif'){ ouvrirTarif(e); return; }
    if(a === 'actif'){ await updateDoc(doc(db, 'eleves', email), {actif: !e.actif}); }
    if(a === 'avis'){
      const coupe = e.avis !== false;
      await updateDoc(doc(db, 'eleves', email), {avis: coupe ? false : deleteField()});
      await chargerEleves();
      dire(msg(), coupe
        ? T(`Plus d'e-mails automatiques pour ${e.nom} : pensez à prévenir ${e.nom} vous-même, ou cochez « Prévenir … par e-mail » pour une fois.`, `No más correos automáticos para ${e.nom}: recuerda avisarle tú, o marca «Avisar a … por correo» para una vez.`)
        : T(`${e.nom} reçoit de nouveau les e-mails automatiques.`, `${e.nom} vuelve a recibir los correos automáticos.`), true);
      return;
    }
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
      const aEffacer = [...snap.docs, ...sesPrets, ...sesDemandes, ...sesCours, ...sesCours.map(d => ({ref: doc(db, 'creneaux', d.id)})),
        {ref: doc(db, 'repasos', email)}];  // et l'état de son repaso (accueil de l'espace)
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
let tarifDe = null;   // l'élève ou la personne sans compte dont la fenêtre du tarif est ouverte : {type, id, nom, tarif, format}

// Un prix du tarif personnel au-dessus du tarif normal
const auDessus = t => [30, 45, 60, 'dep'].some(c => t[c] > TARIF[c]);
// Format habituel, puis le tarif (« Normal » ou « Personnel » avec ses prix), pour un élève ou une personne sans compte
function celluleTarif(e){
  const t = e.tarif, f = `<span class="format-l">${FORMATS[e.format] || FORMATS.tous}</span>`;
  if(!tarifEnCours(t)) return f + `<span class="note-score gris">${T('Normal', 'Normal')}</span>`
    + (t ? `<span class="detail">${T('tarif personnel terminé le', 'tarifa personal terminada el')} ${finCourte(t.fin)}</span>` : '');
  return f + `<span class="etiq">${T('Personnel', 'Personal')}</span><dl class="prix-perso"><dt>30 min</dt><dd>${montant(t[30])}</dd>`
    + `<dt>45 min</dt><dd>${montant(t[45])}</dd><dt>1 h</dt><dd>${montant(t[60])}</dd></dl>`
    + (auDessus(t) ? `<span class="detail au-dessus">${T('au-dessus du tarif normal', 'por encima de la tarifa normal')}</span>` : '')
    + `${t.fin ? `<span class="detail">${T('jusqu\'au', 'hasta el')} ${finCourte(t.fin)}</span>` : (t.depuis ? `<span class="detail">${T('depuis le', 'desde el')} ${jour(t.depuis)}</span>` : '')}`;
}

// Les quatre prix d'un tarif personnel (préfixe des champs : t, fenêtre « Tarif et format » ; n, fenêtre « Ajouter un élève »)
function grilleTarif(p){
  const champ = (cle, lib, normal) => `<label>${lib}<span class="champ-euros"><input type="number" id="${p}-${cle}" min="0" max="100" step="0.01" inputmode="decimal" required></span>
      <small class="tarif-normal">${normal}</small></label>`;
  return `<div class="grille-tarif">
    ${champ(30, '30 min', T(`normal : ${montant(TARIF[30])}`, `normal: ${montant(TARIF[30])}`))}
    ${champ(45, '45 min', T(`normal : ${montant(TARIF[45])}`, `normal: ${montant(TARIF[45])}`))}
    ${champ(60, T('1 heure', '1 hora'), T(`normal : ${montant(TARIF[60])}`, `normal: ${montant(TARIF[60])}`))}
    ${champ('dep', T('Déplacement', 'Desplazamiento'), T(`en présentiel, normal : ${montant(TARIF.dep)}`, `en persona, normal: ${montant(TARIF.dep)}`))}
  </div>`;
}
const champFin = p => `<label><span>${T('Jusqu\'au', 'Hasta el')} <small>${T('facultatif : sans date, le tarif dure jusqu\'à ce que vous le changiez', 'opcional: sin fecha, la tarifa dura hasta que la cambies')}</small></span><input type="date" id="${p}-fin"></label>`;

function monterTarif(){
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="fenetre" id="f-tarif" aria-labelledby="t-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><div class="eyebrow">Tarifa y modalidad</div><h2 id="t-titre"></h2></div><button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button></div>
  <label class="format-sel">${T('Format des cours', 'Modalidad de las clases')}<select id="t-format">${optionsFormat('tous')}</select><small id="t-format-aide"></small></label>
  <p id="t-texte"></p>
  ${grilleTarif('t')}
  <p class="alerte-tarif" id="t-alerte" role="status"></p>
  <p class="recap-pres" id="t-pres"></p>
  ${champFin('t')}
  <p class="note" id="t-vu"></p>
  <p class="acces-msg" id="t-msg" aria-live="polite"></p>
  <div class="boutons"><button class="btn y" type="button" id="t-ok">${T('Enregistrer', 'Guardar')}</button><button class="lien" type="button" id="t-normal">${T('Revenir au tarif normal', 'Volver a la tarifa normal')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
</form>
</dialog>`);
  document.querySelectorAll('#f-tarif [data-fermer]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  document.querySelector('#f-tarif .grille-tarif').addEventListener('input', () => verifierTarif());
  document.getElementById('t-ok').addEventListener('click', sauverTarif);
  document.getElementById('t-normal').addEventListener('click', tarifNormal);
}

// Les quatre montants saisis (virgule acceptée), de 0 à 100 €, ou null si l'un n'est pas un montant
function lireTarif(p = 't'){
  const t = {};
  for(const cle of [30, 45, 60, 'dep']){
    const champ = document.getElementById(p + '-' + cle);
    const v = Math.round(Number(String(champ.value).replace(',', '.')) * 100) / 100;
    if(champ.value === '' || !Number.isFinite(v) || v < 0 || v > 100) return null;
    t[cle] = v;
  }
  return t;
}

// Avertit si une durée coûte plus cher qu'une durée plus longue, ou si un prix dépasse le tarif normal (accepté, mais à
// vérifier), et montre les prix en présentiel
function verifierTarif(p = 't'){
  const t = lireTarif(p), alerte = document.getElementById(p + '-alerte'), pres = document.getElementById(p + '-pres');
  // L'élève ou la personne dont on règle le tarif ; dans « Ajouter un élève », le nom tapé
  const de = p === 't' ? tarifDe : {type: 'eleve', nom: document.getElementById('n-nom').value.trim() || T('cet élève', 'este estudiante')};
  if(!t){ alerte.textContent = ''; pres.textContent = ''; return; }
  const trop = [[30, 45], [45, 60], [30, 60]].find(([a, b]) => t[a] > t[b]);
  const lib = {30: '30 min', 45: '45 min', 60: T('1 heure', '1 hora'), dep: T('Déplacement', 'Desplazamiento')};
  const dessus = [30, 45, 60, 'dep'].filter(c => t[c] > TARIF[c]).map(c => T(`${lib[c]} à ${montant(t[c])} (normal : ${montant(TARIF[c])})`, `${lib[c]} a ${montant(t[c])} (normal: ${montant(TARIF[c])})`));
  const nom = de ? de.nom : '';
  alerte.textContent = [
    trop ? T(`Le cours de ${trop[0]} min (${montant(t[trop[0]])}) coûte plus cher que le cours ${trop[1] === 60 ? 'd\'une heure' : `de ${trop[1]} min`} (${montant(t[trop[1]])}). Vérifiez avant d'enregistrer.`,
      `La clase de ${trop[0]} min (${montant(t[trop[0]])}) cuesta más que la clase de ${trop[1] === 60 ? 'una hora' : `${trop[1]} min`} (${montant(t[trop[1]])}). Verifica antes de guardar.`) : '',
    dessus.length ? T(`${dessus.join(', ')} : au-dessus du tarif normal, vérifiez que c'est convenu avec ${nom}.`, `${dessus.join(', ')}: por encima de la tarifa normal, verifica que lo acordaste con ${nom}.`)
      + (de && de.type === 'eleve' ? T(` Tant que ce tarif court, ${nom} demandera ses cours à ce prix, pas au tarif normal.`, ` Mientras esta tarifa esté vigente, ${nom} pedirá sus clases a este precio, no a la tarifa normal.`) : '') : ''
  ].filter(Boolean).join(' ');
  pres.innerHTML = T(`En présentiel : <b>${montant(t[30] + t.dep)}</b> les 30 min, <b>${montant(t[45] + t.dep)}</b> les 45 min, <b>${montant(t[60] + t.dep)}</b> l'heure.`,
    `En persona: <b>${montant(t[30] + t.dep)}</b> los 30 min, <b>${montant(t[45] + t.dep)}</b> los 45 min, <b>${montant(t[60] + t.dep)}</b> la hora.`);
}

// Fenêtre « Tarif et format » d'un élève (type 'eleve', id : son e-mail) ou d'une personne sans compte (type 'contact')
function ouvrirTarif(e, type = 'eleve'){
  tarifDe = {type, id: type === 'eleve' ? e.email : e.id, nom: e.nom, tarif: e.tarif || null, format: e.format || 'tous'};
  const t = tarifEnCours(e.tarif) ? e.tarif : TARIF, eleve = type === 'eleve';
  for(const cle of [30, 45, 60, 'dep']) document.getElementById('t-' + cle).value = String(t[cle]);
  document.getElementById('t-format').value = e.format || 'tous';
  document.getElementById('t-format-aide').textContent = eleve
    ? T(`Préchoisi quand ${e.nom} demande un cours et quand vous en ajoutez un ; on peut toujours choisir l'autre.`, `Preseleccionada cuando ${e.nom} pide una clase y cuando agregas una; siempre se puede elegir la otra.`)
    : T(`Préchoisi quand vous ajoutez un cours pour ${e.nom} ; on peut toujours choisir l'autre.`, `Preseleccionada cuando agregas una clase para ${e.nom}; siempre se puede elegir la otra.`);
  document.getElementById('t-texte').textContent = eleve
    ? T('Prix convenus avec cet élève pour un cours en visio. Ils valent pour ses prochaines demandes et pour les cours que vous ajoutez à son nom ; les cours déjà prévus gardent leur prix.', 'Precios acordados con este estudiante para una clase en línea. Valen para sus próximas solicitudes y para las clases que agregues a su nombre; las clases ya previstas conservan su precio.')
    : T('Prix convenus pour un cours en visio. Ils préremplissent le prix de ses prochains cours dans l\'agenda ; les cours déjà prévus gardent leur prix.', 'Precios acordados para una clase en línea. Se proponen como precio de sus próximas clases en la agenda; las clases ya previstas conservan su precio.');
  document.getElementById('t-fin').value = tarifEnCours(e.tarif) ? e.tarif.fin : '';
  document.getElementById('t-fin').min = aujourdhui();
  document.getElementById('t-titre').textContent = T(`Tarif et format de ${e.nom}`, `Tarifa y modalidad de ${e.nom}`);
  document.getElementById('t-vu').textContent = eleve
    ? T(`${e.nom} voit ce tarif dans « Mes cours et agenda ». Aucun autre élève ne le voit.`, `${e.nom} ve esta tarifa en «Mis clases y agenda». Ningún otro estudiante la ve.`)
    : T(`${e.nom} n'a pas de compte : personne d'autre que vous ne voit ce tarif.`, `${e.nom} no tiene cuenta: nadie más que tú ve esta tarifa.`);
  document.getElementById('t-normal').hidden = !e.tarif;
  const msg = document.getElementById('t-msg'); msg.textContent = ''; msg.className = 'acces-msg';
  verifierTarif();
  document.getElementById('f-tarif').showModal();
}

// La fiche (eleves ou contacts) et la zone de message de la fenêtre ouverte ; relecture de sa liste après enregistrement
const ficheTarif = () => doc(db, tarifDe.type === 'eleve' ? 'eleves' : 'contacts', tarifDe.id);
const msgListe = () => sec.querySelector(tarifDe.type === 'eleve' ? '.liste-eleves > .acces-msg' : '.liste-sans-compte > .acces-msg');
const relire = () => tarifDe.type === 'eleve' ? chargerEleves() : chargerSansCompte();
// Phrase sur le format habituel, s'il a changé dans la fenêtre (sinon vide)
const formatDit = format => format === tarifDe.format ? ''
  : T(`Format habituel de ${tarifDe.nom} : ${FORMATS[format].toLowerCase()}.`, `Modalidad habitual de ${tarifDe.nom}: ${FORMATS[format].toLowerCase()}.`);

async function sauverTarif(){
  const msg = document.getElementById('t-msg'), t = lireTarif(), fin = document.getElementById('t-fin').value, format = document.getElementById('t-format').value;
  if(!t){ dire(msg, T('Chaque prix doit être un montant de 0 à 100 €.', 'Cada precio debe ser un monto de 0 a 100 €.')); return; }
  if(fin && fin < aujourdhui()){ dire(msg, T('La date de fin est déjà passée.', 'La fecha de fin ya pasó.')); return; }
  // Les mêmes prix que le tarif normal, sans date de fin : pas besoin de tarif personnel
  const commeNormal = [30, 45, 60, 'dep'].every(c => t[c] === TARIF[c]) && !fin;
  // Le tarif a-t-il changé ? (sinon, on ne le réécrit pas : sa date « depuis » reste la même)
  const avant = tarifEnCours(tarifDe.tarif) ? tarifDe.tarif : null;
  const tarifChange = commeNormal ? !!avant : !(avant && [30, 45, 60, 'dep'].every(c => t[c] === avant[c]) && (avant.fin || '') === fin);
  const maj = {format};
  if(commeNormal) maj.tarif = deleteField();
  else if(tarifChange) maj.tarif = {...t, fin, depuis: serverTimestamp()};
  try {
    await updateDoc(ficheTarif(), maj);
    document.getElementById('f-tarif').close();
    await relire();
    const tarifDit = !tarifChange ? ''
      : commeNormal ? T(`${tarifDe.nom} paie le tarif normal.`, `${tarifDe.nom} paga la tarifa normal.`)
      : T(`Tarif de ${tarifDe.nom} enregistré : il vaut pour ses prochains cours.`, `Tarifa de ${tarifDe.nom} guardada: vale para sus próximas clases.`);
    dire(msgListe(), [formatDit(format), tarifDit].filter(Boolean).join(' ')
      || T(`Rien n'a changé pour ${tarifDe.nom}.`, `Nada cambió para ${tarifDe.nom}.`), true);
  } catch(err){ dire(msg, erreur(err)); }
}

async function tarifNormal(){
  const msg = document.getElementById('t-msg');
  try {
    const format = document.getElementById('t-format').value;
    await updateDoc(ficheTarif(), {format, tarif: deleteField()});
    document.getElementById('f-tarif').close();
    await relire();
    dire(msgListe(), [formatDit(format), T(`${tarifDe.nom} revient au tarif normal pour ses prochains cours.`, `${tarifDe.nom} vuelve a la tarifa normal para sus próximas clases.`)].filter(Boolean).join(' '), true);
  } catch(err){ dire(msg, erreur(err)); }
}

// --- Personnes sans compte (cours réservés hors du site, ajoutés dans l'agenda) ---
const prevu = c => c.statut === 'confirme' || c.statut === 'demande';
const sesCours = k => coursSC.filter(c => c.contact === k.id);
const coursTxt = n => T(`${n} cours`, `${n} ${n === 1 ? 'clase' : 'clases'}`);

async function chargerSansCompte(){
  const zone = sec.querySelector('.liste-sans-compte');
  try {
    const [k, c] = await Promise.all([getDocs(collection(db, 'contacts')), getDocs(query(collection(db, 'cours'), where('eleve', '==', '')))]);
    contacts = k.docs.map(d => ({id: d.id, ...d.data()})).sort((a, b) => a.nom.localeCompare(b.nom));
    coursSC = c.docs.map(d => ({id: d.id, ...d.data()}));
  } catch(err){ zone.innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; return; }
  afficherSansCompte();
}

function afficherSansCompte(){
  const zone = sec.querySelector('.liste-sans-compte'), n = Date.now();
  if(!contacts.length){ zone.innerHTML = `<div class="card vide"><p>${T('Personne pour l\'instant. Pour en ajouter une : dans l\'agenda, « + Ajouter un cours », puis « + Ajouter une personne sans compte » dans la liste des élèves.', 'Nadie por ahora. Para agregar a alguien: en la agenda, «+ Agregar una clase» y luego «+ Agregar una persona sin cuenta» en la lista de estudiantes.')}</p></div><p class="acces-msg" aria-live="polite"></p>`; return; }
  zone.innerHTML = `<div class="tab-wrap"><table class="tab tab-eleves"><thead><tr><th>${T('Personne', 'Persona')}</th><th>${T('Format et tarif', 'Modalidad y tarifa')}</th><th>${T('Cours', 'Clases')}</th><th>${T('Compte', 'Cuenta')}</th></tr></thead><tbody>
    ${contacts.map((k, i) => {
      const tous = sesCours(k), l = tous.filter(prevu), suite = l.filter(c => c.quand.toMillis() > n).sort((a, b) => a.quand.toMillis() - b.quand.toMillis());
      const suppr = tous.length ? T(`Supprimer, avec ${tous.length === 1 ? 'son cours' : `ses ${tous.length} cours`}`, `Eliminar, con ${tous.length === 1 ? 'su clase' : `sus ${tous.length} clases`}`) : T('Supprimer', 'Eliminar');
      return `<tr data-id="${esc(k.id)}">
      <td><b class="nom">${esc(k.nom)}</b></td>
      <td class="tarif-cell">${celluleTarif(k)}<button class="lien" type="button" data-c="tarif">${T('Changer', 'Cambiar')}</button></td>
      <td>${coursTxt(l.length)}${suite.length ? `<span class="prochain">${T('prochain :', 'próxima:')} ${esc(jourLong(suite[0].date))}</span>` : ''}</td>
      <td><div class="actions"><button class="btn b petit" type="button" data-c="compte">${T('Créer son compte', 'Crear su cuenta')}</button>
        <button class="btn o clair petit" type="button" popovertarget="sc-${i}" aria-label="${T(`Gérer la fiche de ${esc(k.nom)}`, `Gestionar la ficha de ${esc(k.nom)}`)}">${T('Gérer', 'Gestionar')} <span aria-hidden="true">▾</span></button></div>
        <div class="menu-compte" id="sc-${i}" popover>
          <button type="button" data-c="renommer">${T('Renommer', 'Cambiar nombre')}</button>
          <button type="button" class="rouge" data-c="suppr">${suppr}</button>
        </div></td></tr>`;
    }).join('')}</tbody></table></div>
    <p class="acces-msg" aria-live="polite"></p>`;
  menusSousBouton(zone);
  zone.querySelectorAll('button[data-c]').forEach(b => b.addEventListener('click', () => {
    b.closest('[popover]')?.hidePopover();
    const k = contacts.find(x => x.id === b.closest('tr').dataset.id), a = b.dataset.c;
    if(a === 'tarif') ouvrirTarif(k, 'contact');
    else if(a === 'compte') ouvrirCompte(k);
    else if(a === 'renommer') renommerContact(k);
    else if(a === 'suppr') supprimerContact(k);
  }));
}

// Écrit des changements par lots (400 au plus par écriture)
async function parLots(liste, appliquer){
  for(let i = 0; i < liste.length; i += 400){
    const b = writeBatch(db);
    liste.slice(i, i + 400).forEach(x => appliquer(b, x));
    await b.commit();
  }
}

// Renommer : le nom devient un champ dans la ligne ; ses cours prennent le nouveau nom (il s'affiche dans l'agenda)
function renommerContact(k){
  const zone = sec.querySelector('.liste-sans-compte'), td = zone.querySelector(`tr[data-id="${CSS.escape(k.id)}"] td:first-child`);
  td.innerHTML = `<form class="renommer">
    <input name="nom" value="${esc(k.nom)}" maxlength="100" required aria-label="${T('Nouveau nom', 'Nuevo nombre')}">
    <div class="actions"><button class="btn b petit" type="submit">${T('Enregistrer', 'Guardar')}</button>
    <button class="lien" type="button" data-annuler>${T('Annuler', 'Cancelar')}</button></div>
  </form>`;
  const f = td.querySelector('form');
  f.nom.focus(); f.nom.select();
  f.querySelector('[data-annuler]').addEventListener('click', afficherSansCompte);
  f.addEventListener('keydown', ev => { if(ev.key === 'Escape') afficherSansCompte(); });
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const nom = f.nom.value.trim();
    if(!nom || nom === k.nom){ afficherSansCompte(); return; }
    f.querySelector('[type=submit]').disabled = true;
    try {
      await updateDoc(doc(db, 'contacts', k.id), {nom});
      await parLots(sesCours(k), (b, c) => b.update(doc(db, 'cours', c.id), {nom, modifie: serverTimestamp()}));
      await chargerSansCompte();
      dire(zone.querySelector('.acces-msg'), T(`${k.nom} s'appelle maintenant ${nom}.`, `${k.nom} ahora se llama ${nom}.`), true);
    } catch(err){ afficherSansCompte(); dire(zone.querySelector('.acces-msg'), erreur(err)); }
  });
}

// Supprimer : la fiche, ses cours et les créneaux qu'ils occupaient (même identifiant)
async function supprimerContact(k){
  const l = sesCours(k), zone = sec.querySelector('.liste-sans-compte');
  if(!confirm(l.length ? T(`Supprimer ${k.nom} et ${l.length === 1 ? 'son cours' : `ses ${l.length} cours`} de l'agenda ? C'est définitif.`, `¿Eliminar a ${k.nom} y ${l.length === 1 ? 'su clase' : `sus ${l.length} clases`} de la agenda? No se puede deshacer.`)
    : T(`Supprimer ${k.nom} ? C'est définitif.`, `¿Eliminar a ${k.nom}? No se puede deshacer.`))) return;
  try {
    await parLots(l, (b, c) => { b.delete(doc(db, 'cours', c.id)); b.delete(doc(db, 'creneaux', c.id)); });
    await deleteDoc(doc(db, 'contacts', k.id));
    await chargerSansCompte();
    dire(zone.querySelector('.acces-msg'), T(`${k.nom} et ses cours ont été supprimés.`, `${k.nom} y sus clases fueron eliminados.`), true);
  } catch(err){ dire(zone.querySelector('.acces-msg'), erreur(err)); }
}

// --- Créer le compte d'une personne sans compte : elle rejoint la liste des élèves, ses cours passent sur son compte ---
let compteDe = null;
function monterCompte(){
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="fenetre" id="f-compte" aria-labelledby="k-titre">
<form method="dialog" class="fen-corps">
  <div class="fen-tete"><div><div class="eyebrow">Nueva cuenta</div><h2 id="k-titre"></h2></div><button class="fermer" type="button" data-fermer aria-label="${T('Fermer', 'Cerrar')}">×</button></div>
  <div class="champs">
    <label class="large">${T('Nom', 'Nombre')} <small>${T('(prénom et nom, comme pour tout élève)', '(nombre y apellido, como para todo estudiante)')}</small><input id="k-nom" maxlength="100" autocomplete="off" required></label>
    <label>${T('Adresse e-mail', 'Correo electrónico')}<input type="email" id="k-email" autocomplete="off" required></label>
    <label>${T('Langue de l\'e-mail', 'Idioma del correo')}<select id="k-langue"><option value="fr"${ES ? '' : ' selected'}>Français</option><option value="es"${ES ? ' selected' : ''}>Español</option></select></label>
  </div>
  <div class="resume-cours"><span class="quand" id="k-quand"></span><span id="k-detail"></span></div>
  <label class="case" id="k-passes-lib"><input type="checkbox" id="k-passes" checked> <span id="k-passes-txt"></span></label>
  <fieldset class="choix-radio" id="k-tarif"><legend>${T('Son tarif sur le site', 'Su tarifa en el sitio')}</legend>
    <label><input type="radio" name="k-prix" id="k-garder" checked><span id="k-garder-txt"></span></label>
    <label><input type="radio" name="k-prix" id="k-normal"><span id="k-normal-txt"></span></label>
  </fieldset>
  <p class="alerte-tarif" id="k-alerte" role="status"></p>
  <label class="case case-mail"><input type="checkbox" id="k-avis" checked><span>${T('Prévenir par e-mail quand je réponds à une demande, ajoute, déplace ou annule un cours, ou prête un livre', 'Avisar por correo cuando respondo a una solicitud, agrego, cambio o cancelo una clase, o presto un libro')}</span></label>
  <p class="note" id="k-note"></p>
  <p class="acces-msg" id="k-msg" aria-live="polite"></p>
  <div class="boutons"><button class="btn y" type="button" id="k-ok">${T('Créer le compte', 'Crear la cuenta')}</button><button class="lien" type="button" data-fermer>${T('Annuler', 'Cancelar')}</button></div>
</form>
</dialog>`);
  document.querySelectorAll('#f-compte [data-fermer]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  document.getElementById('k-tarif').addEventListener('change', alerteCompte);
  document.getElementById('k-ok').addEventListener('click', creerCompte);
}

// Ses cours prévus, déjà faits ou à venir (les cours annulés ne passent pas sur son compte)
function coursDe(k){
  const n = Date.now(), l = sesCours(k).filter(prevu);
  return {passes: l.filter(c => c.quand.toMillis() <= n), avenir: l.filter(c => c.quand.toMillis() > n)};
}
// Exemple de prix d'une heure, au format habituel de la personne : « 25 € l'heure en présentiel »
const fHeure = k => k.format === 'pres' ? 'pres' : 'visio';
const heurePerso = k => k.tarif[60] + (fHeure(k) === 'pres' ? k.tarif.dep : 0);
const heureNormale = k => TARIF[60] + (fHeure(k) === 'pres' ? TARIF.dep : 0);
const lHeure = (p, k) => T(`${montant(p)} l'heure ${fHeure(k) === 'pres' ? 'en présentiel' : 'en visio'}`, `${montant(p)} la hora ${fHeure(k) === 'pres' ? 'en persona' : 'en línea'}`);

function ouvrirCompte(k){
  compteDe = k;
  const {passes, avenir} = coursDe(k), total = passes.length + avenir.length, perso = tarifEnCours(k.tarif);
  document.getElementById('k-titre').textContent = T(`Créer le compte de ${k.nom}`, `Crear la cuenta de ${k.nom}`);
  document.getElementById('k-nom').value = k.nom;
  document.getElementById('k-email').value = '';
  document.getElementById('k-quand').textContent = total ? T(`${total === 1 ? 'Le cours' : `Les ${total} cours`} de ${k.nom}`, `${total === 1 ? 'La clase' : `Las ${total} clases`} de ${k.nom}`) : T('Aucun cours prévu', 'Ninguna clase prevista');
  const det = [passes.length ? T(`${passes.length} déjà ${passes.length === 1 ? 'fait' : 'faits'}`, `${passes.length} ya ${passes.length === 1 ? 'dictada' : 'dictadas'}`) : '',
    avenir.length ? T(`${avenir.length} à venir`, `${avenir.length} por venir`) : ''].filter(Boolean).join(', ');
  document.getElementById('k-detail').textContent = total ? (total === 1
    ? T(`${det}. Il passera sur son compte : ${k.nom} le verra dans « Mes cours et agenda », avec son prix, et pourra annuler un cours à venir jusqu'à 24 h avant.`,
      `${det}. Pasará a su cuenta: ${k.nom} la verá en «Mis clases y agenda», con su precio, y podrá cancelar una clase futura hasta 24 h antes.`)
    : T(`${det}. Ils passeront sur son compte : ${k.nom} les verra dans « Mes cours et agenda », avec leur prix, et pourra annuler un cours à venir jusqu'à 24 h avant.`,
      `${det}. Pasarán a su cuenta: ${k.nom} las verá en «Mis clases y agenda», con su precio, y podrá cancelar una clase futura hasta 24 h antes.`)) : '';
  document.getElementById('k-passes-lib').hidden = !passes.length;
  document.getElementById('k-passes').checked = true;
  document.getElementById('k-passes-txt').innerHTML = T(`Y mettre aussi ${passes.length === 1 ? 'le cours déjà fait' : `les ${passes.length} cours déjà faits`} (son historique, à leur prix)<small>Sinon, ils restent dans votre agenda, sous « Personnes sans compte ».</small>`,
    `Pasar también ${passes.length === 1 ? 'la clase ya dictada' : `las ${passes.length} clases ya dictadas`} (su historial, a su precio)<small>Si no, se quedan en tu agenda, en «Personas sin cuenta».</small>`);
  // Son tarif sur le site : les deux choix, avec les vrais prix (seulement s'il a un tarif personnel)
  document.getElementById('k-tarif').hidden = !perso;
  document.getElementById('k-garder').checked = true;
  if(perso){
    const p = heurePerso(k), n = heureNormale(k), a = avenir.length;
    // Tous ses cours à venir sont d'une heure, au format de l'exemple : on peut dire leur prix ; sinon, on dit ce qui change
    const memes = a && avenir.every(c => c.d === 60 && c.f === fHeure(k));
    const ses = T(`${a === 1 ? 'Son cours à venir' : `Ses ${a} cours à venir`}`, `${a === 1 ? 'Su clase futura' : `Sus ${a} clases futuras`}`);
    document.getElementById('k-garder-txt').innerHTML = T(`Garder son tarif personnel : ${lHeure(p, k)}<small>${a ? `${ses} ${memes ? `${a === 1 ? 'reste' : 'restent'} à ${montant(p)}` : `${a === 1 ? 'garde son' : 'gardent leur'} prix`}, et ses` : 'Ses'} prochaines demandes sur le site seront aussi à ce prix.</small>`,
      `Mantener su tarifa personal: ${lHeure(p, k)}<small>${a ? `${ses} ${memes ? `${a === 1 ? 'sigue' : 'siguen'} a ${montant(p)}` : `${a === 1 ? 'conserva su' : 'conservan su'} precio`}, y sus` : 'Sus'} próximas solicitudes en el sitio también serán a este precio.</small>`);
    document.getElementById('k-normal-txt').innerHTML = T(`Passer au tarif normal : ${lHeure(n, k)}<small>${a ? `${ses} ${memes ? `${a === 1 ? 'passe' : 'passent'} à ${montant(n)}` : `${a === 1 ? 'passe' : 'passent'} au tarif normal`}, et ses` : 'Ses'} prochaines demandes seront au tarif normal.</small>`,
      `Pasar a la tarifa normal: ${lHeure(n, k)}<small>${a ? `${ses} ${memes ? `${a === 1 ? 'pasa' : 'pasan'} a ${montant(n)}` : `${a === 1 ? 'pasa' : 'pasan'} a la tarifa normal`}, y sus` : 'Sus'} próximas solicitudes serán a la tarifa normal.</small>`);
  }
  const fmt = {visio: T('en visio', 'en línea'), pres: T('en présentiel', 'en persona'), tous: T('en visio et présentiel', 'en línea y en persona')}[k.format || 'tous'];
  document.getElementById('k-note').textContent = T(`${k.nom} reçoit l'e-mail pour choisir son mot de passe, comme tout nouvel élève ; aucun exercice n'est ouvert. Son format habituel (${fmt}) passe aussi dans sa fiche. Format et tarif se changent ensuite dans la colonne « Format et tarif » des élèves.`,
    `${k.nom} recibe el correo para elegir su contraseña, como todo nuevo estudiante; ningún ejercicio está abierto. Su modalidad habitual (${fmt}) pasa también a su ficha. Modalidad y tarifa se cambian luego en la columna «Modalidad y tarifa» de los estudiantes.`);
  const msg = document.getElementById('k-msg'); msg.textContent = ''; msg.className = 'acces-msg';
  alerteCompte();
  document.getElementById('k-avis').checked = true;
  document.getElementById('f-compte').showModal();
}
// Avertissement : le tarif gardé est au-dessus du tarif normal (accepté, mais à vérifier avec l'élève)
function alerteCompte(){
  const k = compteDe, a = document.getElementById('k-alerte');
  const garde = tarifEnCours(k.tarif) && document.getElementById('k-garder').checked && auDessus(k.tarif);
  a.textContent = !garde ? '' : heurePerso(k) > heureNormale(k)
    ? T(`Son tarif (${lHeure(heurePerso(k), k)}) est au-dessus du tarif normal (${montant(heureNormale(k))}) : vérifiez que c'est convenu avec ${k.nom}.`, `Su tarifa (${lHeure(heurePerso(k), k)}) está por encima de la tarifa normal (${montant(heureNormale(k))}): verifica que lo acordaste con ${k.nom}.`)
    : T(`Son tarif est au-dessus du tarif normal pour certains cours : vérifiez que c'est convenu avec ${k.nom}.`, `Su tarifa está por encima de la tarifa normal para algunas clases: verifica que lo acordaste con ${k.nom}.`);
}

async function creerCompte(){
  const k = compteDe, msg = document.getElementById('k-msg'), b = document.getElementById('k-ok');
  const nom = document.getElementById('k-nom').value.trim(), champ = document.getElementById('k-email');
  const email = champ.value.trim().toLowerCase(), langue = document.getElementById('k-langue').value;
  if(!nom || !email || !champ.checkValidity()){ dire(msg, T('Écrivez son nom et une adresse e-mail valide.', 'Escribe su nombre y un correo válido.')); return; }
  if(eleves.some(x => x.email === email)){ dire(msg, T('Cette adresse est déjà dans la liste des élèves.', 'Este correo ya está en la lista de estudiantes.')); return; }
  const perso = tarifEnCours(k.tarif), garder = perso && document.getElementById('k-garder').checked;
  const {passes, avenir} = coursDe(k), avecPasses = document.getElementById('k-passes').checked;
  const avis = document.getElementById('k-avis').checked;   // e-mails automatiques (case cochée d'office)
  b.disabled = true; dire(msg, T('Création en cours…', 'Creando…'), true);
  try {
    // 1. Sa fiche d'élève (d'abord : les règles vérifient qu'elle existe avant de lui passer les cours)
    const {depuis, ...tarif} = k.tarif || {};
    await setDoc(doc(db, 'eleves', email), {nom, actif: true, langue, format: k.format || 'tous', ajoute: serverTimestamp(),
      ...(avis ? {} : {avis: false}),
      ...(garder ? {tarif: {...tarif, depuis: depuis || serverTimestamp()}} : {})});
    // 2. Ses cours passent sur son compte : les cours faits gardent leur prix ; à venir, le tarif normal s'il est choisi
    const passer = [...(avecPasses ? passes : []), ...avenir];
    const normal = c => c.quand.toMillis() > Date.now() && perso && !garder;
    await parLots(passer, (lot, c) => lot.update(doc(db, 'cours', c.id), {eleve: email, nom, contact: deleteField(), modifie: serverTimestamp(),
      ...(normal(c) ? {prix: TARIF[c.d] + (c.f === 'pres' ? TARIF.dep : 0)} : {})}));
    // 3. Sa fiche sans compte disparaît, avec ses cours annulés, sauf s'il lui reste des cours faits (laissés de côté)
    if(avecPasses || !passes.length){
      await parLots(sesCours(k).filter(c => !prevu(c)), (lot, c) => lot.delete(doc(db, 'cours', c.id)));
      await deleteDoc(doc(db, 'contacts', k.id));
    }
    // 4. L'e-mail pour choisir son mot de passe
    const nouveau = await inviter(email, langue);
    document.getElementById('f-compte').close();
    await Promise.all([chargerEleves(), chargerSansCompte()]);
    dire(sec.querySelector('.liste-eleves > .acces-msg'), (nouveau
      ? T(`Compte de ${nom} créé : un e-mail part à ${email} pour choisir le mot de passe, et ses cours sont sur son compte.`, `Cuenta de ${nom} creada: se envía un correo a ${email} para elegir la contraseña, y sus clases están en su cuenta.`)
      : T(`${nom} est dans la liste et ses cours sont sur son compte, mais attention : un compte de connexion existait déjà pour ${email}. Si ce n'est pas un ancien élève, supprimez ce compte dans la console Firebase (Authentication), puis cliquez sur « Renvoyer l'e-mail ».`,
        `${nom} ya está en la lista y sus clases están en su cuenta, pero atención: ya existía una cuenta de acceso para ${email}. Si no es un antiguo estudiante, elimina esa cuenta en la consola de Firebase (Authentication) y luego haz clic en «Reenviar el correo».`))
      + (avis ? '' : SANS_AVIS_AJOUT()), nouveau);
  } catch(err){ dire(msg, erreur(err)); }
  finally { b.disabled = false; }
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
      <th>${T('Date', 'Fecha')}</th>${choisie ? '' : `<th>${T('Élève', 'Estudiante')}</th>`}<th>${T('Exercice', 'Ejercicio')}</th><th>${T('Score', 'Puntaje')}</th><th>${T('Erreurs', 'Errores')}</th>
    </tr></thead><tbody>${r.map(x => `<tr>
      <td class="date">${date(x.date)}</td>${choisie ? '' : `<td><b class="nom">${esc(nomDe(x.email))}</b></td>`}
      <td><b class="titre">${esc(x.titre)}</b><span class="page">${esc(nomPage(x.page))}</span></td>
      <td>${pastille(x.score, x.total)}</td>
      <td>${listeErreurs(x.erreurs)}</td>
    </tr>`).join('')}</tbody></table></div>`;
}
