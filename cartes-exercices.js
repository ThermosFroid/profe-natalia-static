// Page exercices.html, pour un élève connecté : les cartes suivent les exercices que la prof lui a ouverts
// (fiche eleves, champ ouverts ; page Gestion des exercices), et un bandeau annonce ceux ouverts depuis moins d'une semaine.
//   - carte sans exercice ouvert : grisée, « Pas encore ouvert » avec un cadenas (elle mène quand même à la page) ;
//   - carte ouverte en partie : « 3 sur 22 exercices ouverts » ;
//   - carte avec un exercice ouvert depuis moins d'une semaine : étiquette « Nouveau ».
// Les visiteurs ne chargent rien de plus : Firebase n'est importé que si le navigateur a noté une connexion (classe connecte,
// posée par l'en-tête). La page reste indexée : elle ne charge pas espace.js.
const html = document.documentElement;
if(html.classList.contains('connecte')){
  const [{CATALOGUE}, fb] = await Promise.all([import('./catalogue-exercices.js?v=7647c511'), import('./firebase.js?v=bc7ad3d2')]);
  const {auth, db, T, esc, onAuthStateChanged, doc, getDoc} = fb;
  const SEMAINE = 7 * 24 * 3600e3;
  const L = T(0, 1);  // indice de la langue dans le catalogue : [français, espagnol]
  const CADENAS = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const ETOILE = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z"/></svg>';

  // Les cartes du catalogue, retrouvées par leur lien (presente.html, gramatica.html#gustar)
  const cartes = new Map();
  CATALOGUE.forEach(g => g.cartes.forEach(c => cartes.set(c.page + '.html' + (c.ancre ? '#' + c.ancre : ''), c)));
  const exosDe = c => c.etapes.flatMap(e => e.ex);

  const lire = p => getDoc(p).then(d => d.exists() ? d.data() : null).catch(() => null);
  onAuthStateChanged(auth, async user => {
    if(!user) return;
    const [el, ad] = await Promise.all([lire(doc(db, 'eleves', (user.email || '').toLowerCase())), lire(doc(db, 'admins', user.uid))]);
    if(ad || !el || !el.actif) return;  // l'administratrice voit tout ouvert ; un accès suspendu est géré par espace.js
    const ouverts = Object.assign(Object.create(null), el.ouverts);
    const neuf = k => ouverts[k]?.toMillis && Date.now() - ouverts[k].toMillis() < SEMAINE;
    const nouvelles = [];  // [carte, [exercices nouveaux]]
    document.querySelectorAll('.excards a.card').forEach(a => {
      const c = cartes.get(a.getAttribute('href'));
      if(!c) return;
      const ex = exosDe(c), o = ex.filter(x => x.cle in ouverts), n = o.filter(x => neuf(x.cle));
      const bouton = a.querySelector('.btn.si-connecte');
      if(!o.length){
        a.classList.add('ferme');
        bouton?.insertAdjacentHTML('afterend', `<span class="pas-ouvert si-connecte">${CADENAS}${T('Pas encore ouvert', 'Todavía no abierto')}</span>`);
        bouton?.remove();
        return;
      }
      if(o.length < ex.length) bouton?.insertAdjacentHTML('beforebegin', `<span class="ouverts">${T(
        `${o.length} sur ${ex.length} exercices ouverts`, `${o.length} de ${ex.length} ejercicios abiertos`)}</span>`);
      if(n.length){ a.insertAdjacentHTML('afterbegin', `<span class="pill">${T('Nouveau', 'Nuevo')}</span>`); nouvelles.push([c, n, a.getAttribute('href')]); }
    });
    if(nouvelles.length) bandeau(nouvelles);
  });

  // Bandeau « ¡Nuevos ejercicios! », sous les onglets : une ligne par page (au plus 5), avec les exercices s'ils sont peu nombreux.
  function bandeau(nouvelles){
    const total = nouvelles.reduce((s, [, n]) => s + n.length, 0);
    const ligne = ([c, n, href]) => {
      const titre = c.titre[L];
      const detail = n.length > 3 ? T(` : ${n.length} exercices`, `: ${n.length} ejercicios`)
        : n.length > 1 || n[0].nom[L] !== titre ? T(' : ', ': ') + n.map(x => esc(x.nom[L])).join(', ') : '';
      return `<li><a href="${esc(href)}">${esc(titre)}</a>${detail}</li>`;
    };
    const sec = document.createElement('section');
    sec.className = 'nouveautes-zone';
    sec.innerHTML = `<div class="wrap"><div class="nouveautes" role="status"><span class="etoile">${ETOILE}</span><div>
      <div class="eyebrow">¡Nuevos ejercicios!</div>
      <h2>${T(`Profe Natalia vous a ouvert ${total > 1 ? `${total} nouveaux exercices` : 'un nouvel exercice'}`,
        `Profe Natalia te abrió ${total > 1 ? `${total} ejercicios nuevos` : 'un ejercicio nuevo'}`)}</h2>
      <ul>${nouvelles.slice(0, 5).map(ligne).join('')}${nouvelles.length > 5 ? `<li>${T(
        `et ${nouvelles.length - 5} ${nouvelles.length - 5 > 1 ? 'autres pages' : 'autre page'}, marquées « Nouveau » ci-dessous`,
        `y ${nouvelles.length - 5} ${nouvelles.length - 5 > 1 ? 'páginas más' : 'página más'}, marcadas «Nuevo» más abajo`)}</li>` : ''}</ul>
    </div></div></div>`;
    document.getElementById('conjugaison').before(sec);
  }
}
