// Page Administration : ajouter ou retirer des élèves, et voir leurs résultats.
// Réservée aux comptes inscrits dans la collection « admins » de Firestore (identifiant du compte, voir _outils/LISEZMOI.md).
//
// Ajouter une élève : on l'inscrit dans « eleves », on lui crée un compte (avec un mot de passe aléatoire,
// grâce à une seconde connexion Firebase pour ne pas déconnecter l'administratrice), puis Firebase lui envoie
// l'e-mail « choisir mon mot de passe ». L'élève ne reçoit donc jamais de mot de passe par quelqu'un d'autre.
import { quandPret } from './espace.js?v=f00f2fe3';
import {
  config, db, T, ES, esc, date, erreur, initializeApp, getAuth, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut,
  doc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, orderBy, limit, serverTimestamp, writeBatch
} from './firebase.js?v=97c721d1';

const sec = document.getElementById('admin');
const second = getAuth(initializeApp(config, 'creation'));
let eleves = [];       // [{email, nom, actif, ajoute, langue}]
let choisie = null;    // e-mail de l'élève dont on regarde les résultats

const SITE = 'https://profenatalia.fr/';
const lienEspace = langue => SITE + (langue === 'es' ? 'es/' : '') + 'espace.html';
const motDePasseAleatoire = () => crypto.getRandomValues(new Uint32Array(4)).join('-') + 'Aa!';

quandPret(s => {
  if(!s || !s.admin){
    sec.hidden = false;
    sec.querySelector('.wrap').innerHTML = s === null
      ? ''
      : `<p>${T('Cette page est réservée à l\'administration du site.', 'Esta página está reservada a la administración del sitio.')}</p>`;
    return;
  }
  sec.hidden = false;
  sec.querySelector('.wrap').innerHTML = `
    <h2>${T('Élèves', 'Alumnos')}</h2>
    <form class="card ajout">
      <h3>${T('Ajouter à la liste', 'Agregar a la lista')}</h3>
      <div class="champs">
        <label>${T('Nom', 'Nombre')}<input name="nom" required autocomplete="off"></label>
        <label>${T('Adresse e-mail', 'Correo electrónico')}<input name="email" type="email" required autocomplete="off"></label>
        <label>${T('Langue de l\'e-mail', 'Idioma del correo')}<select name="langue">
          <option value="fr"${ES ? '' : ' selected'}>Français</option><option value="es"${ES ? ' selected' : ''}>Español</option></select></label>
      </div>
      <button class="btn b" type="submit">${T('Ajouter et envoyer l\'invitation', 'Agregar y enviar la invitación')}</button>
      <p class="acces-msg" aria-live="polite"></p>
    </form>
    <div class="liste-eleves"></div>
    <h2 id="resultats" style="margin-top:56px">${T('Résultats', 'Resultados')}</h2>
    <div class="resultats"></div>`;
  sec.querySelector('.ajout').addEventListener('submit', ajouter);
  chargerEleves();
  resultats();
});

function dire(el, t, ok){ el.textContent = t; el.className = 'acces-msg ' + (ok ? 'ok' : 'non'); }

async function chargerEleves(){
  const zone = sec.querySelector('.liste-eleves');
  try {
    const snap = await getDocs(collection(db, 'eleves'));
    eleves = snap.docs.map(d => ({email: d.id, ...d.data()})).sort((a, b) => a.nom.localeCompare(b.nom));
  } catch(err){ zone.innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; return; }
  if(!eleves.length){ zone.innerHTML = `<p class="muted">${T('Personne dans la liste pour l\'instant.', 'Todavía no hay nadie en la lista.')}</p>`; return; }
  zone.innerHTML = `<div class="tab-wrap"><table class="tab"><thead><tr>
      <th>${T('Nom', 'Nombre')}</th><th>${T('E-mail', 'Correo')}</th><th>${T('Ajout', 'Agregado')}</th><th>${T('Accès', 'Acceso')}</th><th></th>
    </tr></thead><tbody>${eleves.map(e => `<tr data-email="${esc(e.email)}">
      <td><b>${esc(e.nom)}</b></td><td>${esc(e.email)}</td><td>${date(e.ajoute)}</td>
      <td>${e.actif ? `<span class="etat oui">${T('Actif', 'Activo')}</span>` : `<span class="etat non">${T('Suspendu', 'Suspendido')}</span>`}</td>
      <td class="actions">
        <button class="lien" data-a="voir">${T('Résultats', 'Resultados')}</button>
        <button class="lien" data-a="actif">${e.actif ? T('Suspendre', 'Suspender') : T('Réactiver', 'Reactivar')}</button>
        <button class="lien" data-a="inviter">${T('Renvoyer l\'e-mail', 'Reenviar el correo')}</button>
        <button class="lien rouge" data-a="suppr">${T('Supprimer', 'Eliminar')}</button>
      </td></tr>`).join('')}</tbody></table></div>
    <p class="acces-msg" aria-live="polite"></p>`;
  zone.querySelectorAll('button[data-a]').forEach(b => b.addEventListener('click', () => action(b.dataset.a, b.closest('tr').dataset.email)));
}

// Crée le compte s'il n'existe pas encore, puis envoie l'e-mail pour choisir le mot de passe.
async function inviter(email, langue){
  try { await createUserWithEmailAndPassword(second, email, motDePasseAleatoire()); }
  catch(err){ if(err.code !== 'auth/email-already-in-use') throw err; }
  finally { if(second.currentUser) await signOut(second); }
  second.languageCode = langue;
  await sendPasswordResetEmail(second, email, {url: lienEspace(langue)});
}

async function ajouter(e){
  e.preventDefault();
  const f = e.target, msg = f.querySelector('.acces-msg'), btn = f.querySelector('button');
  const email = f.email.value.trim().toLowerCase(), nom = f.nom.value.trim(), langue = f.langue.value;
  if(eleves.some(x => x.email === email)){ dire(msg, T('Cette adresse est déjà dans la liste.', 'Este correo ya está en la lista.')); return; }
  btn.disabled = true; dire(msg, T('Ajout en cours…', 'Agregando…'), true);
  try {
    await setDoc(doc(db, 'eleves', email), {nom, actif: true, langue, ajoute: serverTimestamp()});
    await inviter(email, langue);
    dire(msg, T(`${nom} : c'est fait ! Un e-mail part à ${email} pour choisir le mot de passe (à chercher aussi dans les indésirables).`, `${nom}: ¡listo! Se envía un correo a ${email} para elegir la contraseña (que revise también el spam).`), true);
    f.reset(); f.langue.value = ES ? 'es' : 'fr';
  } catch(err){ dire(msg, erreur(err)); }
  btn.disabled = false;
  chargerEleves();
}

async function action(a, email){
  const e = eleves.find(x => x.email === email);
  const msg = sec.querySelector('.liste-eleves > .acces-msg');
  try {
    if(a === 'voir'){ choisie = email; resultats(); document.getElementById('resultats').scrollIntoView(); return; }
    if(a === 'actif'){ await updateDoc(doc(db, 'eleves', email), {actif: !e.actif}); }
    if(a === 'inviter'){
      await inviter(email, e.langue || 'fr');
      dire(msg, T(`E-mail renvoyé à ${email}.`, `Correo reenviado a ${email}.`), true);
      return;
    }
    if(a === 'suppr'){
      if(!confirm(T(`Supprimer ${e.nom} (${email}) et tous ses résultats ? C'est définitif.`, `¿Eliminar a ${e.nom} (${email}) y todos sus resultados? No se puede deshacer.`))) return;
      const snap = await getDocs(query(collection(db, 'resultats'), where('email', '==', email)));
      for(let i = 0; i < snap.docs.length; i += 400){
        const b = writeBatch(db);
        snap.docs.slice(i, i + 400).forEach(d => b.delete(d.ref));
        await b.commit();
      }
      await deleteDoc(doc(db, 'eleves', email));
      if(choisie === email){ choisie = null; resultats(); }
      await chargerEleves();
      dire(sec.querySelector('.liste-eleves > .acces-msg'), T(`${e.nom} et ses résultats ont été supprimés. Le compte de connexion reste dans la console Firebase (Authentication) : vous pouvez l'y supprimer aussi.`, `${e.nom} y sus resultados fueron eliminados. La cuenta de acceso sigue en la consola de Firebase (Authentication): también puedes eliminarla ahí.`), true);
      return;
    }
    chargerEleves();
  } catch(err){ dire(msg, erreur(err)); }
}

async function resultats(){
  const zone = sec.querySelector('.resultats');
  const nomDe = email => (eleves.find(x => x.email === email) || {}).nom || email;
  zone.innerHTML = `<p class="muted">${T('Chargement…', 'Cargando…')}</p>`;
  let r;
  try {
    const q = choisie
      ? query(collection(db, 'resultats'), where('email', '==', choisie))
      : query(collection(db, 'resultats'), orderBy('date', 'desc'), limit(50));
    r = (await getDocs(q)).docs.map(d => d.data()).sort((a, b) => (b.date?.toMillis() || 0) - (a.date?.toMillis() || 0));
  } catch(err){ zone.innerHTML = `<p class="acces-msg non">${esc(erreur(err))}</p>`; return; }
  const entete = choisie
    ? `<p class="res-titre"><b>${esc(nomDe(choisie))}</b> · ${r.length} ${T('exercice(s) terminé(s)', 'ejercicio(s) terminado(s)')}${r.length ? ` · ${T('moyenne', 'promedio')} ${Math.round(r.reduce((s, x) => s + x.score / x.total, 0) / r.length * 100)} %` : ''}
       <button class="lien" data-tous>${T('Voir tout le monde', 'Ver a todos')}</button></p>`
    : `<p class="res-titre">${T('Les 50 derniers exercices terminés, toute la liste confondue. Cliquez sur « Résultats » dans la liste pour voir une seule personne.', 'Los últimos 50 ejercicios terminados, de toda la lista. Haz clic en «Resultados» en la lista para ver a una sola persona.')}</p>`;
  if(!r.length){ zone.innerHTML = entete + `<p class="muted">${T('Aucun résultat pour l\'instant.', 'Todavía no hay resultados.')}</p>`; }
  else zone.innerHTML = entete + `<div class="tab-wrap"><table class="tab"><thead><tr>
      <th>${T('Date', 'Fecha')}</th>${choisie ? '' : `<th>${T('Élève', 'Alumno')}</th>`}<th>${T('Exercice', 'Ejercicio')}</th><th>${T('Score', 'Puntaje')}</th><th>${T('Erreurs', 'Errores')}</th>
    </tr></thead><tbody>${r.map(x => `<tr>
      <td>${date(x.date)}</td>${choisie ? '' : `<td>${esc(nomDe(x.email))}</td>`}
      <td>${esc(x.titre)} <span class="muted">· ${esc(x.page)}</span></td>
      <td><b class="${x.score === x.total ? 'oui' : x.score / x.total < .5 ? 'non' : ''}">${x.score}/${x.total}</b></td>
      <td>${x.erreurs && x.erreurs.length ? `<details><summary>${x.erreurs.length}</summary><ul class="erreurs">${x.erreurs.map(e =>
        `<li>${e.q ? `<span lang="es">${esc(e.q)}</span><br>` : ''}<s>${esc(e.rep)}</s> → <b lang="es">${esc(e.ok)}</b>${e.accent ? ` <span class="muted">(${T('accent', 'tilde')})</span>` : ''}</li>`).join('')}</ul></details>` : '—'}</td>
    </tr>`).join('')}</tbody></table></div>`;
  const tous = zone.querySelector('[data-tous]');
  if(tous) tous.addEventListener('click', () => { choisie = null; resultats(); });
}
