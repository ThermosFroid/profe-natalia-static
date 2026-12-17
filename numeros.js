// Exercice « Los números » : un nombre est annoncé en lettres (et à l'oral si le navigateur sait le dire),
// on touche la bonne case de la grille, comme à la lotería.
// La grille peut limiter les nombres (data-max="20" sur #grid : page de démo, de 0 à 20).
(window.LANCEURS = window.LANCEURS || []).push(C => {
const U = ['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince',
  'dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco',
  'veintiséis','veintisiete','veintiocho','veintinueve'];
const T = {3:'treinta',4:'cuarenta',5:'cincuenta',6:'sesenta',7:'setenta',8:'ochenta',9:'noventa'};
const es = n => n < 30 ? U[n] : n === 100 ? 'cien' : T[Math.floor(n / 10)] + (n % 10 ? ' y ' + U[n % 10] : '');

const grid = document.getElementById('grid');
if(!grid) return;
const PETITS = +grid.dataset.max <= 20;
// Des paires qui se confondent facilement : 15/50, 16/60, 17/70, 12/20, 13/30…
// De 0 à 20 : 5/15, 6/16, 2/12, 6/7, 12/20…
const POOL = PETITS
  ? [[0,10],[1,11],[2,12],[3,13],[4,14],[5,15],[6,16],[7,17],[8,18],[9,19],[12,20],[6,7]]
  : [[12,20],[13,30],[14,40],[15,50],[16,60],[17,70],[18,80],[19,90],[22,32],[44,54],[67,76],[98,89],[100,10],[71,61]];
const ROUNDS = 10;
// Version espagnole (pages de es/) : consignes en espagnol.
const ES = document.documentElement.lang === 'es';
const tr = (fr, es) => ES ? es : fr;
const err = () => ES ? `${errors} error${errors === 1 ? '' : 'es'}` : `${errors} erreur${errors > 1 ? 's' : ''}`;

const prompt = document.getElementById('prompt');
const say = document.getElementById('say');
const status = document.getElementById('nstatus');
const scoreEl = document.getElementById('nscore');
const done = document.getElementById('ndone');
let targets = [], round = 0, errors = 0, missed = false, errs = [];

const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Voix espagnole (voz, dans nav.js) si le navigateur sait lire ; sinon le bouton reste caché.
if(window.voz && voz.ok){ say.hidden = false; say.addEventListener('click', () => voz.speak(prompt.textContent)); }

function setup(){
  errs = [];
  // Six paires sans nombre en commun (12 cases)
  const pairs = [], pris = new Set();
  for(const p of shuffle(POOL)){
    if(pairs.length === 6) break;
    if(p.some(n => pris.has(n))) continue;
    pairs.push(p); p.forEach(n => pris.add(n));
  }
  const nums = shuffle(pairs.flat());              // 12 cases : chaque nombre a son « piège » sur la grille
  targets = shuffle(nums).slice(0, ROUNDS);
  round = 0; errors = 0;
  done.hidden = true; grid.hidden = false;
  grid.innerHTML = nums.map(n => `<button type="button" class="cell" data-n="${n}">${n}</button>`).join('');
  grid.querySelectorAll('.cell').forEach(c => c.addEventListener('click', () => pick(c)));
  next();
}

function next(){
  missed = false;
  if(round >= ROUNDS) return finish();
  prompt.textContent = es(targets[round]);
  scoreEl.textContent = `${tr('Nombre', 'Número')} ${round + 1} / ${ROUNDS} · ${err()}`;
  feedback(status, 'info', [['', tr('Touchez le bon nombre sur la grille.', 'Toca el número correcto en la cuadrícula.')]]);
}

function pick(c){
  if(c.disabled) return;
  const n = +c.dataset.n, want = targets[round];
  if(n === want){
    c.disabled = true; c.classList.add('hit');
    c.innerHTML = `${n}<small lang="es">${es(n)}</small>`;
    feedback(status, 'good', [['lead', missed ? '¡Eso es!' : '¡Bien!'], ['es', es(want)], ['sep', '='], ['', String(want)]]);
    round++;
    setTimeout(next, 700);
  } else {
    errors++; missed = true; errs.push({q: es(want), rep: String(n), ok: String(want)});
    c.classList.remove('miss'); void c.offsetWidth; c.classList.add('miss'); setTimeout(() => c.classList.remove('miss'), 600);
    feedback(status, 'bad', [['lead', 'No'], ['', tr(`${n} se dit`, `${n} se dice`)], ['es', es(n)], ['', PETITS ? tr('· regardez bien tout le mot.', '· fíjate bien en toda la palabra.') : tr('· regardez bien la fin du mot.', '· fíjate bien en el final de la palabra.')]]);
    scoreEl.textContent = `${tr('Nombre', 'Número')} ${round + 1} / ${ROUNDS} · ${err()}`;
  }
}

function finish(){
  if(window.suivi) suivi.fin({cle: 'numeros', el: grid, score: ROUNDS - new Set(errs.map(e => e.ok)).size, total: ROUNDS, erreurs: errs});
  prompt.textContent = '¡Bingo!';
  scoreEl.textContent = `${ROUNDS} / ${ROUNDS} · ${err()}`;
  feedback(status, 'good', [['lead', '¡Bingo!'], ['', errors === 0 ? tr('Aucune erreur, ¡excelente!', 'Ningún error, ¡excelente!') : errors <= 3 ? tr('Très bien, quelques confusions seulement.', 'Muy bien, solo unas pocas confusiones.') : PETITS ? tr('Ces nombres se ressemblent : recommencez pour les fixer.', 'Estos números se parecen: vuelve a empezar para fijarlos.') : tr('Les dizaines se confondent facilement : recommencez pour les fixer.', 'Las decenas se confunden fácilmente: vuelve a empezar para fijarlas.')]]);
  done.hidden = false;
}

document.getElementById('nagain').addEventListener('click', setup);
setup();
});
