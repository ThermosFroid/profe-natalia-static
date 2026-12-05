// Exercice « Los números » : un nombre est annoncé en lettres (et à l'oral si le navigateur sait le dire),
// on touche la bonne case de la grille, comme à la lotería.
{
const U = ['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince',
  'dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco',
  'veintiséis','veintisiete','veintiocho','veintinueve'];
const T = {3:'treinta',4:'cuarenta',5:'cincuenta',6:'sesenta',7:'setenta',8:'ochenta',9:'noventa'};
const es = n => n < 30 ? U[n] : n === 100 ? 'cien' : T[Math.floor(n / 10)] + (n % 10 ? ' y ' + U[n % 10] : '');

// Des paires qui se confondent facilement : 15/50, 16/60, 17/70, 12/20, 13/30…
const POOL = [[12,20],[13,30],[14,40],[15,50],[16,60],[17,70],[18,80],[19,90],[22,32],[44,54],[67,76],[98,89],[100,10],[71,61]];
const ROUNDS = 10;

const grid = document.getElementById('grid');
const prompt = document.getElementById('prompt');
const say = document.getElementById('say');
const status = document.getElementById('nstatus');
const scoreEl = document.getElementById('nscore');
const done = document.getElementById('ndone');
let targets = [], round = 0, errors = 0, missed = false;

const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Voix espagnole si disponible ; sinon le bouton reste caché.
const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
function speak(t){
  try{
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'es-ES'; u.rate = .85;
    const v = speechSynthesis.getVoices().find(v => /^es/i.test(v.lang));
    if(v) u.voice = v;
    speechSynthesis.speak(u);
  }catch(e){ say.hidden = true; }
}
if(canSpeak){ say.hidden = false; say.addEventListener('click', () => speak(prompt.textContent)); }

function setup(){
  const pairs = shuffle(POOL).slice(0, 6);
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
  scoreEl.textContent = `Nombre ${round + 1} / ${ROUNDS} · ${errors} erreur${errors > 1 ? 's' : ''}`;
  feedback(status, 'info', [['', 'Touchez le bon nombre sur la grille.']]);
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
    errors++; missed = true;
    c.classList.remove('miss'); void c.offsetWidth; c.classList.add('miss'); setTimeout(() => c.classList.remove('miss'), 600);
    feedback(status, 'bad', [['lead', 'No'], ['', `${n} se dit`], ['es', es(n)], ['', '· regardez bien la fin du mot.']]);
    scoreEl.textContent = `Nombre ${round + 1} / ${ROUNDS} · ${errors} erreur${errors > 1 ? 's' : ''}`;
  }
}

function finish(){
  prompt.textContent = '¡Bingo!';
  scoreEl.textContent = `${ROUNDS} / ${ROUNDS} · ${errors} erreur${errors > 1 ? 's' : ''}`;
  feedback(status, 'good', [['lead', '¡Bingo!'], ['', errors === 0 ? 'Aucune erreur, ¡excelente!' : errors <= 3 ? 'Très bien, quelques confusions seulement.' : 'Les dizaines se confondent facilement : recommencez pour les fixer.']]);
  done.hidden = false;
}

document.getElementById('nagain').addEventListener('click', setup);
setup();
}
