// Page exercices.html, pour un élève connecté : les cartes suivent les exercices que la prof lui a ouverts
// (fiche eleves, champ ouverts ; page Gestion des exercices), et un bandeau annonce ceux ouverts depuis moins d'une semaine.
//   - carte sans exercice ouvert : grisée, « Pas encore ouvert » avec un cadenas, et plus cliquable (lien retiré) ;
//   - carte ouverte en partie : « 3 sur 22 exercices ouverts » ;
//   - carte avec un exercice ouvert depuis moins d'une semaine : étiquette « Nouveau ».
// Les visiteurs ne chargent rien de plus : Firebase n'est importé que si le navigateur a noté une connexion (classe connecte,
// posée par l'en-tête). La page reste indexée : elle ne charge pas espace.js.
const html = document.documentElement;
if(html.classList.contains('connecte')){
  const [{CATALOGUE}, fb] = await Promise.all([import('./catalogue-exercices.js?v=ad8df6f0'), import('./firebase.js?v=9c21b272')]);
  const {auth, db, T, esc, onAuthStateChanged, doc, getDoc} = fb;
  const SEMAINE = 7 * 24 * 3600e3;
  const L = T(0, 1);  // indice de la langue dans le catalogue : [français, espagnol]
  const CADENAS = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  // Les cartes du catalogue, retrouvées par leur lien (presente.html, gramatica-a1.html#gustar)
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
        a.removeAttribute('href');  // plus un lien : rien à faire sur une page sans exercice ouvert
        a.setAttribute('aria-disabled', 'true');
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

  // Bandeau « ¡Nuevos ejercicios! », en haut de la partie Conjugaison (sur son fond bleu clair) : un titre, puis une petite
  // carte par page (au plus 5), avec ses nouveaux exercices s'ils sont peu nombreux (style choisi parmi trois, DECISIONS.md).
  function bandeau(nouvelles){
    const total = nouvelles.reduce((s, [, n]) => s + n.length, 0);
    const carte = ([c, n, href]) => {
      const titre = c.titre[L];
      const detail = n.length > 3 || (n.length === 1 && n[0].nom[L] === titre)
        ? T(`${n.length} ${n.length > 1 ? 'exercices' : 'exercice'}`, `${n.length} ${n.length > 1 ? 'ejercicios' : 'ejercicio'}`)
        : n.map(x => esc(x.nom[L])).join(', ');
      return `<a href="${esc(href)}"><span class="pill">${T('Nouveau', 'Nuevo')}</span><b>${esc(titre)}</b><span>${detail}</span></a>`;
    };
    const reste = nouvelles.length - 5;
    const sec = document.createElement('div');
    sec.className = 'nouveautes';
    sec.setAttribute('role', 'status');
    sec.innerHTML = `<div class="eyebrow">¡Nuevos ejercicios!</div>
      <h2>${T(`Profe Natalia vous a ouvert ${total > 1 ? `${total} nouveaux exercices` : 'un nouvel exercice'}`,
        `Profe Natalia te abrió ${total > 1 ? `${total} ejercicios nuevos` : 'un ejercicio nuevo'}`)}</h2>
      <div class="nv-pages">${nouvelles.slice(0, 5).map(carte).join('')}</div>
      ${reste > 0 ? `<p class="muted">${T(`Et ${reste} ${reste > 1 ? 'autres pages' : 'autre page'}, marquées « Nouveau » ci-dessous.`,
        `Y ${reste} ${reste > 1 ? 'páginas más' : 'página más'}, marcadas «Nuevo» más abajo.`)}</p>` : ''}`;
    document.querySelector('#conjugaison .wrap').prepend(sec);
  }
}
