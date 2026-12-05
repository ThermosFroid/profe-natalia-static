// Exercice « Los saludos » : relier chaque salutation espagnole à sa traduction.
// On touche une carte dans une colonne, puis sa traduction dans l'autre (dans n'importe quel ordre).
{
const PAIRS = [
  ['Hola', 'Salut'],
  ['Buenos días', 'Bonjour (le matin)'],
  ['Buenas tardes', "Bonjour (l'après-midi)"],
  ['Buenas noches', 'Bonsoir, bonne nuit'],
  ['¿Cómo estás?', 'Comment vas-tu ?'],
  ['¿Cómo está usted?', 'Comment allez-vous ?'],
  ['¿Qué más?', 'Quoi de neuf ? (Colombie)'],
  ['Mucho gusto', 'Enchanté'],
  ['Hasta luego', 'À plus tard'],
  ['Hasta mañana', 'À demain']
];
// Version espagnole (pages de es/) : consignes en espagnol ; la colonne de droite reste en français.
const ES = document.documentElement.lang === 'es';
const T = (fr, es) => ES ? es : fr;
const COLORS = ['c-y', 'c-b', 'c-r'];

const colEs = document.getElementById('col-es');
const colFr = document.getElementById('col-fr');
const status = document.getElementById('sstatus');
const scoreEl = document.getElementById('sscore');
const done = document.getElementById('sdone');
let found = 0, errors = 0, pick = null;

const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const update = () => scoreEl.textContent = `${found} / ${PAIRS.length} · ` + (ES ? `${errors} error${errors === 1 ? '' : 'es'}` : `${errors} erreur${errors > 1 ? 's' : ''}`);

function setup(){
  found = 0; errors = 0; pick = null; done.hidden = true;
  colEs.innerHTML = shuffle(PAIRS.map((p, i) => [p[0], i])).map(([t, i]) => `<button type="button" class="tile" lang="es" data-side="es" data-i="${i}">${t}</button>`).join('');
  colFr.innerHTML = shuffle(PAIRS.map((p, i) => [p[1], i])).map(([t, i]) => `<button type="button" class="tile" lang="fr" data-side="fr" data-i="${i}">${t}</button>`).join('');
  document.querySelectorAll('.tile').forEach(b => b.addEventListener('click', () => choose(b)));
  update();
  feedback(status, 'info', [['', T('Touchez une salutation, puis sa traduction.', 'Toca un saludo y luego su traducción.')]]);
}

function choose(b){
  if(b.disabled) return;
  if(b.dataset.side === 'es' && window.voz) voz.speak(b.textContent);
  if(!pick || pick.dataset.side === b.dataset.side){
    if(pick) pick.classList.remove('sel');
    pick = pick === b ? null : b;
    if(pick) pick.classList.add('sel');
    return;
  }
  const a = pick; pick = null; a.classList.remove('sel');
  if(a.dataset.i === b.dataset.i){
    const c = COLORS[found % COLORS.length];
    [a, b].forEach(x => { x.disabled = true; x.dataset.n = found + 1; x.classList.add('ok', c); });
    found++;
    const es = a.dataset.side === 'es' ? a : b;
    feedback(status, 'good', [['lead', '¡Eso es!'], ['es', es.textContent], ['sep', '→'], ['fr', PAIRS[+es.dataset.i][1]]]);
    if(found === PAIRS.length){ feedback(status, 'good', [['lead', errors === 0 ? '¡Perfecto!' : '¡Muy bien!'], ['', errors === 0 ? T('Aucune erreur.', 'Ningún error.') : T('Toutes les paires sont trouvées.', 'Encontraste todas las parejas.')]]); done.hidden = false; }
  } else {
    errors++;
    [a, b].forEach(x => { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 600); });
    feedback(status, 'bad', [['lead', 'Casi…'], ['', T('Ce n\'est pas la bonne traduction. Essayez encore.', 'Esa no es la traducción. Inténtalo otra vez.')]]);
  }
  update();
}

document.getElementById('sagain').addEventListener('click', setup);
setup();
}
