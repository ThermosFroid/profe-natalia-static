// Exercices d'association : glisser chaque mot sur la bonne image.
// Le jeu de données est choisi par l'attribut data-set de #board (restaurante, colores…).
// Fonctionne à la souris, au doigt (pointer events) et au clavier / par tapotement :
// on choisit un mot, puis on touche l'image.
{
const S = 'stroke="#22304A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const SETS = {};
SETS.restaurante = [
  {w:'el tenedor', fr:'la fourchette', svg:`<rect x="46" y="44" width="8" height="46" rx="4" fill="#69717A" ${S}/><path d="M34 12v22a16 12 0 0 0 32 0V12" fill="none" ${S}/><path d="M44.7 12v24M55.3 12v24" fill="none" ${S}/><path d="M34 34a16 12 0 0 0 32 0" fill="#DCE7EC" ${S}/>`},
  {w:'el cuchillo', fr:'le couteau', svg:`<path d="M45 10c12 4 14 22 10 44H45z" fill="#DCE7EC" ${S}/><rect x="44" y="54" width="12" height="38" rx="5" fill="#22304A" ${S}/>`},
  {w:'la cuchara', fr:'la cuillère', svg:`<ellipse cx="50" cy="28" rx="14" ry="19" fill="#DCE7EC" ${S}/><rect x="46" y="46" width="8" height="46" rx="4" fill="#69717A" ${S}/>`},
  {w:'el plato', fr:"l'assiette", svg:`<circle cx="50" cy="52" r="38" fill="#fff" ${S}/><circle cx="50" cy="52" r="24" fill="#FAF7F1" ${S}/><path d="M26 30a34 34 0 0 1 14-10" fill="none" stroke="#3465A4" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el vaso', fr:'le verre', svg:`<path d="M28 14h44l-6 74H34z" fill="#fff" ${S}/><path d="M31.5 42h37l-3.4 46H34.9z" fill="#9CC3E6"/><path d="M28 14h44l-6 74H34z" fill="none" ${S}/>`},
  {w:'la servilleta', fr:'la serviette', svg:`<path d="M14 30h72L50 86z" fill="#BF2E00" ${S}/><path d="M14 30 50 14l36 16" fill="#E0573A" ${S}/><path d="M32 46h36" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 6"/>`},
  {w:'la carta', fr:'le menu', svg:`<rect x="24" y="10" width="52" height="80" rx="5" fill="#22304A" ${S}/><rect x="31" y="18" width="38" height="64" rx="3" fill="#FAF7F1"/><path d="M38 34h24M38 44h18M38 54h24M38 64h14" stroke="#69717A" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="25" r="3" fill="#FFD428"/>`},
  {w:'la mesa', fr:'la table', svg:`<path d="M10 40h80l-8 12H18z" fill="#B47804" ${S}/><path d="M22 52v38M78 52v38M34 52v24M66 52v24" fill="none" ${S} stroke-width="5"/><path d="M14 40h72" stroke="#E4DFD2" stroke-width="3"/>`},
  {w:'la botella', fr:'la bouteille', svg:`<path d="M43 8h14v18c0 6 11 10 11 22v38a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V48c0-12 11-16 11-22z" fill="#127622" ${S}/><rect x="34" y="54" width="32" height="20" rx="2" fill="#FFD428" ${S}/>`},
  {w:'la taza', fr:'la tasse', svg:`<path d="M20 34h48v26a20 20 0 0 1-20 20h-8a20 20 0 0 1-20-20z" fill="#3465A4" ${S}/><path d="M68 42h6a10 10 0 0 1 0 20h-7" fill="none" ${S}/><path d="M12 84h68" ${S}/><path d="M36 14c-4 6 4 8 0 14M48 14c-4 6 4 8 0 14" fill="none" stroke="#69717A" stroke-width="3" stroke-linecap="round"/>`}
];

SETS.colores = [
  {w:'rojo', fr:'rouge', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#C62828" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'azul', fr:'bleu', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#1E56B0" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'amarillo', fr:'jaune', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#FFD428" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'verde', fr:'vert', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#2E8B3E" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'negro', fr:'noir', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#1B1B1B" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'blanco', fr:'blanc', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#FFFFFF" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity="0"/>`},
  {w:'naranja', fr:'orange', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#F57C00" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'morado', fr:'violet', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#6A2C91" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'rosa', fr:'rose', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#F48FB1" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'gris', fr:'gris', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#9E9E9E" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`}
];

SETS.aeropuerto = [
  {w:'el avión', fr:"l'avion", svg:`<path d="M50 8c4 0 6 5 6 12v18l32 18v8l-32-9v20l10 8v6l-16-4-16 4v-6l10-8V55l-32 9v-8l32-18V20c0-7 2-12 6-12z" fill="#fff" ${S}/><path d="M46 22h8" stroke="#3465A4" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el pasaporte', fr:'le passeport', svg:`<rect x="24" y="10" width="52" height="80" rx="6" fill="#22304A" ${S}/><circle cx="50" cy="44" r="12" fill="none" stroke="#FFD428" stroke-width="3"/><path d="M38 44h24M50 32c-5 6-5 18 0 24M50 32c5 6 5 18 0 24" fill="none" stroke="#FFD428" stroke-width="2"/><path d="M38 70h24" stroke="#FFD428" stroke-width="3" stroke-linecap="round"/>`},
  {w:'la maleta', fr:'la valise', svg:`<path d="M38 24v-8h24v8" fill="none" ${S}/><rect x="18" y="24" width="64" height="56" rx="8" fill="#BF2E00" ${S}/><path d="M34 24v56M66 24v56" stroke="#22304A" stroke-width="3"/><circle cx="30" cy="86" r="4" fill="#22304A"/><circle cx="70" cy="86" r="4" fill="#22304A"/>`},
  {w:'la mochila', fr:'le sac à dos', svg:`<path d="M40 18a10 10 0 0 1 20 0" fill="none" ${S}/><path d="M26 40a24 24 0 0 1 48 0v42a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6z" fill="#3465A4" ${S}/><rect x="34" y="58" width="32" height="22" rx="4" fill="#DCE7EC" ${S}/><path d="M34 66h32" stroke="#22304A" stroke-width="3"/>`},
  {w:'el pasabordo', fr:"la carte d'embarquement", svg:`<path d="M10 28h80v14a8 8 0 0 0 0 16v14H10V58a8 8 0 0 0 0-16z" fill="#fff" ${S}/><path d="M64 28v44" stroke="#69717A" stroke-width="2" stroke-dasharray="4 4"/><path d="M20 40h30M20 50h22M20 60h28" stroke="#22304A" stroke-width="3" stroke-linecap="round"/><path d="M72 38v24M76 38v24M80 38v24M84 38v24" stroke="#22304A" stroke-width="2"/><path d="M60 28v-4" stroke="none"/>`},
  {w:'el asiento', fr:'le siège', svg:`<path d="M34 12h18a6 6 0 0 1 6 6v42H40a6 6 0 0 1-6-6z" fill="#3465A4" ${S}/><path d="M36 60h40a6 6 0 0 1 6 6v6H42a6 6 0 0 1-6-6z" fill="#3465A4" ${S}/><path d="M46 72v16M74 72v16M40 88h40" fill="none" ${S}/><rect x="36" y="12" width="20" height="10" rx="3" fill="#FAF7F1" ${S}/>`},
  {w:'la ventanilla', fr:'le hublot', svg:`<rect x="24" y="8" width="52" height="84" rx="26" fill="#E4DFD2" ${S}/><rect x="32" y="16" width="36" height="68" rx="18" fill="#9CC3E6" ${S}/><path d="M38 52a7 7 0 0 1 12-5 6 6 0 0 1 11 3 5 5 0 0 1-1 10H40a5 5 0 0 1-2-8z" fill="#fff"/>`},
  {w:'el cinturón', fr:'la ceinture', svg:`<path d="M6 50h30M64 50h30" stroke="#69717A" stroke-width="14" stroke-linecap="round"/><rect x="34" y="36" width="34" height="28" rx="5" fill="#E4DFD2" ${S}/><rect x="42" y="44" width="18" height="12" rx="2" fill="#69717A" ${S}/>`},
  {w:'la pantalla', fr:"l'écran des vols", svg:`<rect x="8" y="16" width="84" height="56" rx="5" fill="#22304A" ${S}/><path d="M16 30h22M46 30h12M66 30h18" stroke="#FFD428" stroke-width="4" stroke-linecap="round"/><path d="M16 44h22M46 44h12M66 44h18M16 58h22M46 58h12M66 58h18" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M42 72v14M58 72v14M34 86h32" fill="none" ${S}/>`},
  {w:'el carrito', fr:'le chariot', svg:`<path d="M14 14h10l8 56h50" fill="none" ${S} stroke-width="4"/><rect x="36" y="30" width="36" height="34" rx="4" fill="#BF2E00" ${S}/><path d="M48 30v-6h12v6" fill="none" ${S}/><circle cx="38" cy="82" r="7" fill="#fff" ${S}/><circle cx="74" cy="82" r="7" fill="#fff" ${S}/>`}
];

const board = document.getElementById('board');
const bank = document.getElementById('bank');
const status = document.getElementById('status');
const scoreEl = document.getElementById('score');
const ITEMS = SETS[board.dataset.set] || SETS.restaurante;
let placed = 0, errors = 0, selected = null;

const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function setup(){
  placed = 0; errors = 0; selected = null;
  board.innerHTML = shuffle(ITEMS).map(it => `
    <button type="button" class="pic" data-w="${it.w}" aria-label="Image : ${it.fr}. Déposer un mot ici">
      <svg viewBox="0 0 100 100" aria-hidden="true">${it.svg}</svg>
      <span class="slot">?</span>
    </button>`).join('');
  bank.innerHTML = shuffle(ITEMS).map(it => `<button type="button" class="word" lang="es" data-w="${it.w}">${it.w}</button>`).join('');
  board.querySelectorAll('.pic').forEach(p => p.addEventListener('click', () => { if(selected) drop(selected, p); }));
  bank.querySelectorAll('.word').forEach(w => {
    w.addEventListener('pointerdown', startDrag);
    w.addEventListener('click', () => select(w));
  });
  update();
  say('Glissez un mot sur son image, ou touchez un mot puis l\'image.');
}

function say(t){ feedback(status, 'info', [['', t]]); }
function update(){ scoreEl.textContent = `${placed} / ${ITEMS.length} · ${errors} erreur${errors > 1 ? 's' : ''}`; }

function select(w){
  if(w.disabled) return;
  if(w.dataset.dragged){ delete w.dataset.dragged; return; } // le clic qui suit un glisser
  if(selected) selected.classList.remove('sel');
  selected = selected === w ? null : w;
  if(selected){ selected.classList.add('sel'); feedback(status, 'info', [['es', w.textContent], ['', 'choisi : touchez l\'image correspondante.']]); }
}

function drop(w, pic){
  if(pic.classList.contains('done')) return;
  w.classList.remove('sel'); selected = null;
  if(w.dataset.w === pic.dataset.w){
    pic.classList.add('done');
    pic.querySelector('.slot').textContent = w.dataset.w;
    pic.setAttribute('aria-label', `Trouvé : ${w.dataset.w}`);
    w.disabled = true; w.classList.add('used');
    placed++;
    feedback(status, 'good', [['lead', '¡Bien!'], ['es', w.dataset.w], ['sep', '→'], ['', ITEMS.find(it => it.w === w.dataset.w).fr]]);
    if(placed === ITEMS.length) finish();
  } else {
    errors++;
    pic.classList.remove('no'); void pic.offsetWidth; pic.classList.add('no');
    feedback(status, 'bad', [['lead', 'No'], ['es', w.dataset.w], ['', 'ne va pas sur cette image. Essayez encore.']]);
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
  const msg = errors === 0 ? '¡Excelente! Tout juste du premier coup.' : errors <= 3 ? '¡Muy bien! Toutes les paires sont trouvées.' : 'Toutes les paires sont trouvées. Recommencez pour faire moins d\'erreurs !';
  feedback(status, 'good', [['', msg]]);
  document.getElementById('done').hidden = false;
  bank.hidden = true;
}

document.getElementById('again').addEventListener('click', () => { document.getElementById('done').hidden = true; bank.hidden = false; setup(); });
setup();
}
