// Exercices de situation (restaurant, aéroport…) : trois exercices sur la même page.
// Les phrases viennent de C.situacion : _prive/contenu/situacion-*.js, envoyé vers Firebase (voir espace.js).
// 1. ¿Quién lo dice? : qui prononce la phrase ? (chaque phrase a son indice, montré après une erreur)
// 2. Ordena la frase : remettre les mots dans l'ordre.
// 3. El diálogo : choisir la bonne réponse dans une conversation.
// Version espagnole (pages de es/) : whoHintEs et toWhoEs, l'indice espagnol en 5e élément de chaque
// phrase de « quien », et l'explication espagnole en 3e élément de chaque mauvaise réponse du dialogue.
(window.LANCEURS = window.LANCEURS || []).push(C => {
const SIT = C.situacion;
const ES = document.documentElement.lang === 'es';
const T = (fr, es) => ES ? es : fr;
// Si nav.js est une ancienne version (en cache), pas de voix : les exercices marchent quand même.
const voz = window.voz || {ok: false, speak(){}, btn: () => document.createComment('voz')};
const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (tag, cls, txt, attrs = {}) => { const e = document.createElement(tag); if(cls) e.className = cls; if(txt != null) e.textContent = txt; for(const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const shake = x => { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 600); };
const plural = n => ES ? `${n} error${n === 1 ? '' : 'es'}` : `${n} erreur${n > 1 ? 's' : ''}`;

/* ---------- 1. ¿Quién lo dice? ---------- */
// Chaque exercice est facultatif : la page de démo n'affiche que le dialogue, et un exercice fermé à l'élève
// n'a ni sa zone (remplacée par un cadenas par espace.js) ni son contenu.
if(document.getElementById('quien') && SIT && SIT.quien){
const P = SIT.quien;
const WHO = SIT.who;
const box = document.getElementById('quien');
const msg = document.getElementById('quien-msg');
let order, i, errors, locked, errs;

function start(){ order = shuffle(P); i = 0; errors = 0; errs = []; render(); feedback(msg, 'info', [['', T('Qui prononce cette phrase ?', '¿Quién dice esta frase?')]]); }

function render(){
  box.replaceChildren();
  if(i >= order.length){
    // Score : phrases réussies du premier coup (une phrase ratée plusieurs fois ne compte qu'une fois), comme dans « Mes résultats ».
    const score = order.length - new Set(errs.map(e => e.q)).size;
    if(window.suivi) suivi.fin({cle: 'quien', el: box, score, total: order.length, erreurs: errs});
    box.append(el('div', 'end', null));
    box.firstChild.append(el('span', 'score', `${score}/${order.length}`), el('button', 'btn b', T('Recommencer', 'Volver a empezar'), {type: 'button'}), el('a', 'btn y', T('Exercice suivant', 'Siguiente ejercicio'), {href: '#orden-b'}));
    box.querySelector('button').addEventListener('click', start);
    feedback(msg, 'good', [['lead', errors === 0 ? '¡Perfecto!' : '¡Muy bien!'], ['', errors === 0 ? T('Aucune erreur.', 'Ningún error.') : T(`Terminé avec ${plural(errors)}.`, `Terminado con ${plural(errors)}.`)]]);
    return;
  }
  locked = false;
  const [es] = order[i];
  const qrow = el('div', 'qrow', null);
  qrow.append(el('p', 'q bubble-q', es, {lang: 'es'}), voz.btn(es, T('Écouter la phrase', 'Escuchar la frase')));
  box.append(
    el('div', 'ex-head', null),
    qrow,
    el('div', 'who', null)
  );
  box.querySelector('.ex-head').append(el('span', null, `${T('Phrase', 'Frase')} ${i + 1} / ${order.length}`), el('span', 'bar', null), el('span', null, plural(errors)));
  box.querySelector('.bar').append(el('i', null, null, {style: `width:${Math.round(i / order.length * 100)}%`}));
  for(const k of ['c', 'm']){
    const b = el('button', 'whobtn ' + k, null, {type: 'button'});
    b.innerHTML = k === 'c'
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/><path d="M9 15l3 3 3-3"/></svg>';
    b.append(el('span', null, WHO[k], {lang: 'es'}));
    b.addEventListener('click', () => answer(k, b));
    box.querySelector('.who').append(b);
  }
}

function answer(k, b){
  if(locked) return;
  const [es, who, fr] = order[i];
  if(k === who){
    locked = true;
    b.classList.add('ok');
    feedback(msg, 'good', [['lead', '¡Eso es!'], ['', T(`C'est ${WHO[who]} qui dit`, `Lo dice ${WHO[who]}:`)], ['es', es], ['sep', '→'], ['fr', fr]]);
    i++;
    setTimeout(render, 1300);
  } else {
    errors++; shake(b); errs.push({q: es, rep: WHO[k], ok: WHO[who]});
    // Indice propre à la phrase (4e élément), sinon l'indice général de la situation.
    feedback(msg, 'bad', [['lead', 'Casi…'], ['', ES ? 'Pista: ' + (order[i][4] || SIT.whoHintEs) : 'Indice : ' + (order[i][3] || SIT.whoHint)]]);
    box.querySelector('.ex-head span:last-child').textContent = plural(errors);
  }
}
start();
}

/* ---------- 2. Ordena la frase ---------- */
if(document.getElementById('orden') && SIT && SIT.orden){
// Chaque phrase : les mots dans l'ordre, la phrase affichée à la fin, la traduction, et d'autres ordres acceptés.
const S = SIT.orden;
const box = document.getElementById('orden');
const msg = document.getElementById('orden-msg');
let i, errors, built, errs;
const norm = a => a.map(x => x.toLowerCase().replace(/[¿?.,]/g, '')).join(' ');

function start(){ i = 0; errors = 0; errs = []; render(); }

function render(){
  box.replaceChildren();
  if(i >= S.length){
    // Même score que celui enregistré dans « Mes résultats ».
    const score = S.length - new Set(errs.map(e => e.ok)).size;
    if(window.suivi) suivi.fin({cle: 'orden', el: box, score, total: S.length, erreurs: errs});
    const end = el('div', 'end', null);
    end.append(el('span', 'score', `${score}/${S.length}`), el('p', null, errors === 0 ? T('Toutes les phrases du premier coup !', '¡Todas las frases al primer intento!') : T(`Terminé avec ${plural(errors)}.`, `Terminado con ${plural(errors)}.`)), el('button', 'btn b', T('Recommencer', 'Volver a empezar'), {type: 'button'}), el('a', 'btn y', T('Exercice suivant', 'Siguiente ejercicio'), {href: '#dialogo-b'}));
    end.querySelector('button').addEventListener('click', start);
    box.append(end);
    feedback(msg, 'good', [['lead', '¡Excelente!'], ['', T('Toutes les phrases sont reconstruites.', 'Todas las frases están armadas.')]]);
    return;
  }
  built = [];
  const s = S[i];
  const head = el('div', 'ex-head', null);
  head.append(el('span', null, `${T('Phrase', 'Frase')} ${i + 1} / ${S.length}`), el('span', 'bar', null), el('span', null, plural(errors)));
  head.querySelector('.bar').append(el('i', null, null, {style: `width:${Math.round(i / S.length * 100)}%`}));
  const line = el('div', 'line', null, {'aria-label': T('Votre phrase', 'Tu frase'), lang: 'es'});
  const pool = el('div', 'pool', null, {lang: 'es'});
  const row = el('div', 'orow', null);
  const reset = el('button', 'btn o', T('Effacer', 'Borrar'), {type: 'button'});
  const check = el('button', 'btn b', T('Vérifier', 'Comprobar'), {type: 'button'});
  // Écouter la phrase : une aide pour la reconstruire à l'oreille.
  row.append(reset, check, voz.btn(s.full, T('Écouter la phrase', 'Escuchar la frase')));
  // La phrase à traduire en grand (.q), comme les autres exercices ; la consigne est dans le message du bas.
  const q = el('p', 'q', s.fr, {lang: 'fr'});
  box.append(head, q, line, pool, row);

  shuffle(s.w.map((w, k) => [w, k])).forEach(([w, k]) => {
    const chip = el('button', 'chip', w, {type: 'button', 'data-k': k});
    chip.addEventListener('click', () => {
      if(chip.parentNode === pool){ line.append(chip); built.push(chip); }
      else { pool.append(chip); built = built.filter(c => c !== chip); }
      line.classList.toggle('empty', !built.length);
    });
    pool.append(chip);
  });
  line.classList.add('empty');
  reset.addEventListener('click', () => { built.forEach(c => pool.append(c)); built = []; line.classList.add('empty'); });
  check.addEventListener('click', () => {
    if(built.length < s.w.length){ feedback(msg, 'info', [['', T('Utilisez tous les mots avant de vérifier.', 'Usa todas las palabras antes de comprobar.')]]); return; }
    const got = norm(built.map(c => c.textContent));
    const ok = [s.w, ...(s.alt || [])].some(a => norm(a) === got);
    if(ok){
      feedback(msg, 'good', [['lead', '¡Bien!'], ['es', s.full], ['sep', '→'], ['fr', s.fr]]);
      line.classList.add('done'); check.disabled = reset.disabled = true;
      i++;
      setTimeout(render, 1600);
    } else {
      errors++; shake(line); errs.push({q: s.fr, rep: built.map(c => c.textContent).join(' '), ok: s.full});
      feedback(msg, 'bad', [['lead', 'Casi…'], ['', T('L\'ordre n\'est pas encore le bon. Touchez un mot pour le retirer.', 'El orden todavía no es el correcto. Toca una palabra para quitarla.')]]);
      head.querySelector('span:last-child').textContent = plural(errors);
    }
  });
  feedback(msg, 'info', [['', T('Touchez les mots dans le bon ordre pour former la phrase.', 'Toca las palabras en el orden correcto para formar la frase.')]]);
}
start();
}

/* ---------- 3. El diálogo ---------- */
if(document.getElementById('chat') && SIT && SIT.dialogo){
const D = SIT.dialogo;
const chat = document.getElementById('chat');
const opts = document.getElementById('dialogo-opts');
const msg = document.getElementById('dialogo-msg');
const again = document.getElementById('dialogo-again');
// Fin du dialogue : le message de résultat, puis les boutons (recommencer, suite) côte à côte, en dessous.
const finBtns = el('div', 'ex-btns', null);
finBtns.hidden = true;
msg.after(finBtns);
finBtns.append(again);
again.hidden = false;
let i, errors, errs;

const bubble = (who, es, fr) => {
  const b = el('div', 'bub ' + who, null);
  b.append(el('span', 'who-l', who === 'm' ? SIT.speaker : 'Usted'), el('span', 'es-t', es, {lang: 'es'}));
  const tools = el('div', 'bub-tools', null);
  // Traduction masquée : la pastille « FR » l'affiche, jusqu'à la réplique suivante (voir closeTr).
  if(fr){
    const id = 'tr-d' + chat.children.length;
    const t = el('span', 'fr-t', fr, {lang: 'fr', id});
    t.hidden = true;
    const p = el('button', 'tr-btn', 'FR', {type: 'button', lang: 'fr', 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': T('Voir la traduction', 'Ver la traducción')});
    p.addEventListener('click', () => { const open = t.hidden; t.hidden = !open; p.setAttribute('aria-expanded', open); });
    b.append(t);
    tools.append(p);
  }
  tools.append(voz.btn(es, T('Écouter la réplique', 'Escuchar la réplica')));
  b.append(tools);
  chat.append(b);
  // Pas de défilement pour la première bulle : sinon la page saute au dialogue dès l'ouverture.
  if(chat.children.length > 1) b.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
};

function start(){ i = 0; errors = 0; errs = []; chat.replaceChildren(); finBtns.hidden = true; turn(); }

// Les traductions ouvertes se referment quand le dialogue avance.
const closeTr = () => chat.querySelectorAll('.bub .fr-t').forEach(t => { t.hidden = true; t.parentNode.querySelector('.tr-btn').setAttribute('aria-expanded', 'false'); });

function turn(){
  opts.replaceChildren();
  closeTr();
  if(i >= D.length){
    if(window.suivi) suivi.fin({cle: 'dialogo', el: chat, score: D.length - new Set(errs.map(e => e.q)).size, total: D.length, erreurs: errs});
    bubble('m', SIT.bye[0], SIT.bye[1]);
    feedback(msg, 'good', [['lead', SIT.byeLead], ['', errors === 0 ? T('Dialogue réussi sans erreur.', 'Diálogo logrado sin errores.') : T(`Dialogue terminé avec ${plural(errors)}.`, `Diálogo terminado con ${plural(errors)}.`)]]);
    finBtns.hidden = false;
    // Après le dialogue : vers les autres situations.
    if(!document.getElementById('dialogo-next')){
      // Page de démo : <body data-fin data-fin-titre> remplace « Autres situations » par la réservation.
      const fin = document.body.dataset;
      const a = fin.fin
        ? el('a', 'btn y', fin.finTitre, {href: fin.fin, id: 'dialogo-next'})
        : el('a', 'btn y', T('Autres situations', 'Otras situaciones'), {href: 'exercices.html#situations', id: 'dialogo-next'});
      finBtns.append(a);
    }
    return;
  }
  const d = D[i];
  bubble('m', d.m, d.fr);
  shuffle([[d.ok, null], ...d.no.map(([t, fr, es]) => [t, ES ? es : fr])]).forEach(([t, why]) => {
    const b = el('button', 'opt', t, {type: 'button', lang: 'es'});
    b.addEventListener('click', () => {
      if(!why){
        bubble('c', t);
        feedback(msg, 'good', [['lead', '¡Eso es!'], ['es', t]]);
        i++; turn();
      } else {
        errors++; b.disabled = true; b.classList.add('bad'); errs.push({q: d.m, rep: t, ok: d.ok});
        feedback(msg, 'bad', [['lead', 'No'], ['es', t], ['', '· ' + why]]);
      }
    });
    opts.append(b);
  });
  if(i === 0) feedback(msg, 'info', [['', T(`Choisissez ce que vous répondez ${SIT.toWho}.`, `Elige lo que le respondes ${SIT.toWhoEs}.`)]]);
}
again.addEventListener('click', start);
start();
}
});
