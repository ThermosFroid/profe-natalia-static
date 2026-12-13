// Exercices d'association : glisser chaque mot sur la bonne image.
// Le jeu de données est choisi par l'attribut data-set de #board (restaurante, colores…) ;
// les mots et les images sont dans _prive/contenu/images.js et arrivent de Firebase (voir espace.js).
// Fonctionne à la souris, au doigt (pointer events) et au clavier / par tapotement :
// on choisit un mot, puis on touche l'image.
(window.LANCEURS = window.LANCEURS || []).push(C => {
// Version espagnole (pages de es/) : consignes en espagnol, la traduction française reste en aide.
const ES = document.documentElement.lang === 'es';
const T = (fr, es) => ES ? es : fr;
const board = document.getElementById('board');
// Exercice fermé à l'élève (espace.js l'a remplacé par un cadenas) ou contenu absent : rien à monter.
if(!board || !C.images || !C.images[board.dataset.set]) return;
const bank = document.getElementById('bank');
const status = document.getElementById('status');
const scoreEl = document.getElementById('score');
const ITEMS = C.images[board.dataset.set];
let placed = 0, errors = 0, selected = null, errs = [];

// Son : les mots trouvés sont lus à voix haute seulement si l'élève l'active (coupé à chaque ouverture de la page).
let sound = false;
const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/>';
const ON = SPK + '<path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>', OFF = SPK + '<path d="M17 9l5 6M22 9l-5 6"/></svg>';
const speak = w => { if(sound && window.voz) voz.speak(w); };
if(window.voz && voz.ok){
  const tog = document.createElement('button');
  tog.type = 'button'; tog.className = 'son';
  tog.setAttribute('aria-label', T('Lire les mots à voix haute', 'Leer las palabras en voz alta'));
  const show = () => { tog.setAttribute('aria-pressed', sound); tog.innerHTML = sound ? ON : OFF; tog.title = sound ? T('Couper le son', 'Apagar el sonido') : T('Activer le son', 'Activar el sonido'); };
  tog.addEventListener('click', () => { sound = !sound; show(); if(!sound) speechSynthesis.cancel(); });
  show();
  const tools = document.createElement('span');
  tools.className = 'rtools';
  scoreEl.replaceWith(tools);
  tools.append(tog, scoreEl);
}

const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function setup(){
  placed = 0; errors = 0; selected = null; errs = [];
  board.innerHTML = shuffle(ITEMS).map(it => `
    <button type="button" class="pic" data-w="${it.w}" aria-label="${T(`Image : ${it.fr}. Déposer un mot ici`, `Imagen: ${it.fr}. Suelta una palabra aquí`)}">
      <svg viewBox="0 0 100 100" aria-hidden="true">${it.svg}</svg>
      <span class="slot">?</span>
    </button>`).join('');
  bank.innerHTML = shuffle(ITEMS).map(it => `<button type="button" class="word" lang="es" data-w="${it.w}">${it.w}</button>`).join('');
  // Une image déjà trouvée redit son mot quand on la touche.
  board.querySelectorAll('.pic').forEach(p => p.addEventListener('click', () => {
    if(p.classList.contains('done')) speak(p.dataset.w);
    else if(selected) drop(selected, p);
  }));
  bank.querySelectorAll('.word').forEach(w => {
    w.addEventListener('pointerdown', startDrag);
    w.addEventListener('click', () => select(w));
  });
  update();
  say(T('Glissez un mot sur son image, ou touchez un mot puis l\'image.', 'Arrastra cada palabra a su imagen, o toca una palabra y luego la imagen.'));
}

function say(t){ feedback(status, 'info', [['', t]]); }
function update(){ scoreEl.textContent = `${placed} / ${ITEMS.length} · ` + (ES ? `${errors} error${errors === 1 ? '' : 'es'}` : `${errors} erreur${errors > 1 ? 's' : ''}`); }

function select(w){
  if(w.disabled) return;
  if(w.dataset.dragged){ delete w.dataset.dragged; return; } // le clic qui suit un glisser
  if(selected) selected.classList.remove('sel');
  selected = selected === w ? null : w;
  if(selected){ selected.classList.add('sel'); feedback(status, 'info', [['es', w.textContent], ['', T('choisi : touchez l\'image correspondante.', 'elegida: toca la imagen que corresponde.')]]); }
}

function drop(w, pic){
  if(pic.classList.contains('done')) return;
  w.classList.remove('sel'); selected = null;
  if(w.dataset.w === pic.dataset.w){
    pic.classList.add('done');
    pic.querySelector('.slot').textContent = w.dataset.w;
    pic.setAttribute('aria-label', T(`Trouvé : ${w.dataset.w}`, `Encontrada: ${w.dataset.w}`));
    w.disabled = true; w.classList.add('used');
    placed++;
    feedback(status, 'good', [['lead', '¡Bien!'], ['es', w.dataset.w], ['sep', '→'], ['fr', ITEMS.find(it => it.w === w.dataset.w).fr]]);
    speak(w.dataset.w);
    if(placed === ITEMS.length) finish();
  } else {
    errors++; errs.push({rep: w.dataset.w, ok: pic.dataset.w});
    pic.classList.remove('no'); void pic.offsetWidth; pic.classList.add('no');
    feedback(status, 'bad', [['lead', 'No'], ['es', w.dataset.w], ['', T('ne va pas sur cette image. Essayez encore.', 'no va en esta imagen. Inténtalo otra vez.')]]);
  }
  update();
}

// Glisser-déposer à la souris et au doigt
let ghost = null, src = null, sx = 0, sy = 0, moving = false;
function startDrag(e){
  if(e.button > 0 || e.currentTarget.disabled) return;
  src = e.currentTarget; sx = e.clientX; sy = e.clientY; moving = false;
  src.setPointerCapture(e.pointerId);
  src.addEventListener('pointermove', move);
  src.addEventListener('pointerup', end, {once:true});
  src.addEventListener('pointercancel', cancel, {once:true});
}
function move(e){
  if(!moving){
    if(Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;
    moving = true;
    ghost = src.cloneNode(true); ghost.classList.add('ghost'); document.body.appendChild(ghost);
    src.classList.add('lifting');
  }
  ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
  board.querySelectorAll('.pic').forEach(p => p.classList.remove('over'));
  const t = target(e); if(t) t.classList.add('over');
}
function target(e){ const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest('.pic:not(.done)'); }
function end(e){
  src.removeEventListener('pointermove', move);
  if(moving){
    const s0 = src; s0.dataset.dragged = '1'; setTimeout(() => delete s0.dataset.dragged, 80);
    const t = target(e);
    cleanup();
    if(t) drop(src, t);
  }
  src = null;
}
function cancel(){ if(src) src.removeEventListener('pointermove', move); cleanup(); src = null; }
function cleanup(){
  if(ghost){ ghost.remove(); ghost = null; }
  if(src) src.classList.remove('lifting');
  board.querySelectorAll('.pic').forEach(p => p.classList.remove('over'));
  moving = false;
}

function finish(){
  const rates = new Set(errs.map(e => e.ok));
  if(window.suivi) suivi.fin({cle: 'images', el: board, score: ITEMS.length - rates.size, total: ITEMS.length, erreurs: errs});
  const msg = errors === 0 ? T('¡Excelente! Tout juste du premier coup.', '¡Excelente! Todo bien al primer intento.') : errors <= 3 ? T('¡Muy bien! Toutes les paires sont trouvées.', '¡Muy bien! Encontraste todas las parejas.') : T('Toutes les paires sont trouvées. Recommencez pour faire moins d\'erreurs !', 'Encontraste todas las parejas. ¡Vuelve a empezar para cometer menos errores!');
  feedback(status, 'good', [['', msg]]);
  document.getElementById('done').hidden = false;
  bank.hidden = true;
}

document.getElementById('again').addEventListener('click', () => { document.getElementById('done').hidden = true; bank.hidden = false; setup(); });
setup();
});
