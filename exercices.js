// Moteur d'exercices : QCM et texte à trous, sans dépendance.
// Pour ajouter un exercice : une entrée dans EXOS, et un <div class="card ex" data-exo="cle"> dans la page.
{
const EXOS = {
  present: [
    {t:'qcm', q:'Yo <em>___</em> español los martes.', fr:'Je parle espagnol le mardi.', o:['hablo','hablas','habla','hablamos'], a:'hablo', why:'Verbe en -ar : yo → -o.'},
    {t:'qcm', q:'Nosotros <em>___</em> en Bogotá.', fr:'Nous vivons à Bogotá.', o:['vive','vivimos','vivís','viven'], a:'vivimos', why:'Verbe en -ir : nosotros → -imos.'},
    {t:'fill', q:'Ella <em>___</em> (tener) dos hermanos.', fr:'Elle a deux frères.', a:'tiene', why:'Tener diphtongue : e → ie (tengo, tienes, tiene…).'},
    {t:'qcm', q:'¿Tú <em>___</em> café o té?', fr:'Tu bois du café ou du thé ?', o:['bebo','bebe','bebes','beben'], a:'bebes', why:'Verbe en -er : tú → -es.'},
    {t:'fill', q:'Yo no <em>___</em> (saber) la respuesta.', fr:'Je ne connais pas la réponse.', a:'sé', why:'Saber est irrégulier à la 1re personne : yo sé, avec un accent.'},
    {t:'fill', q:'Ellos <em>___</em> (poder) venir mañana.', fr:'Ils peuvent venir demain.', a:'pueden', why:'Poder diphtongue : o → ue (puedo, puedes, pueden…).'}
  ],
  serestar: [
    {t:'qcm', q:'Mi madre <em>___</em> colombiana.', fr:'Ma mère est colombienne.', o:['es','está'], a:'es', why:'Origine et nationalité : ser.'},
    {t:'qcm', q:'Hoy <em>___</em> muy cansado.', fr:"Aujourd'hui je suis très fatigué.", o:['soy','estoy'], a:'estoy', why:'État passager : estar.'},
    {t:'qcm', q:'Cartagena <em>___</em> en la costa.', fr:'Carthagène est sur la côte.', o:['es','está'], a:'está', why:"Localisation d'un lieu ou d'un objet : estar."},
    {t:'qcm', q:'La clase <em>___</em> a las seis.', fr:'Le cours est à six heures.', o:['es','está'], a:'es', why:"L'heure et le moment d'un événement : ser."},
    {t:'qcm', q:'Nosotros <em>___</em> profesores.', fr:'Nous sommes professeurs.', o:['somos','estamos'], a:'somos', why:'Profession : ser.'},
    {t:'qcm', q:'La sopa <em>___</em> fría.', fr:'La soupe est froide.', o:['es','está'], a:'está', why:"Ici c'est un état (elle a refroidi) : estar."}
  ],
  silabas: [
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«sol»</em>?', fr:'Combien de syllabes dans « sol » ?', o:['1','2','3','4'], a:'1', why:'sol : une seule syllabe.'},
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«mesa»</em>?', fr:'Combien de syllabes dans « mesa » ?', o:['1','2','3','4'], a:'2', why:'me-sa : deux syllabes.'},
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«ventana»</em>?', fr:'Combien de syllabes dans « ventana » ?', o:['1','2','3','4'], a:'3', why:'ven-ta-na : trois syllabes.'},
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«mariposa»</em>?', fr:'Combien de syllabes dans « mariposa » ?', o:['2','3','4','5'], a:'4', why:'ma-ri-po-sa : quatre syllabes.'},
    {t:'fill', q:'Separa <em>«libro»</em> en sílabas.', fr:'Écrivez les syllabes séparées par des tirets.', a:'li-bro', why:'li-bro : la consonne + r reste groupée (br).'},
    {t:'fill', q:'Separa <em>«naranja»</em> en sílabas.', fr:'Écrivez les syllabes séparées par des tirets.', a:'na-ran-ja', why:'na-ran-ja : une voyelle au cœur de chaque syllabe.'}
  ]
};

const ACC = ['á','é','í','ó','ú','ñ','ü'];
const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,'').trim();

function mount(box, Q){
  let i = 0, score = 0, answered = false;

  function render(){
    answered = false;
    if(i >= Q.length) return end();
    const q = Q[i];
    const pct = Math.round(i / Q.length * 100);
    let body;
    if(q.t === 'qcm'){
      body = '<div class="opts">' + q.o.map(o => `<button class="opt" lang="es" data-v="${o}">${o}</button>`).join('') + '</div>';
    } else {
      body = `<form class="fill"><input lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Votre réponse" placeholder="Votre réponse"><button class="btn b" type="submit">Valider</button></form>
      <div class="acc" aria-label="Accents">${ACC.map(c => `<button type="button" data-c="${c}" aria-label="Insérer ${c}">${c}</button>`).join('')}</div>`;
    }
    box.innerHTML = `
      <div class="ex-head"><span>Question ${i+1} / ${Q.length}</span><span class="bar"><i style="width:${pct}%"></i></span><span>${score} pt</span></div>
      <p class="q" lang="es">${q.q}</p>
      <p class="hint">${q.fr}</p>
      ${body}
      <div class="fb"></div>
      <button class="btn y next" style="display:none;align-self:flex-start">Question suivante</button>`;
    if(q.t === 'qcm'){
      box.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => checkQcm(b)));
    } else {
      const inp = box.querySelector('input');
      box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); checkFill(inp.value); });
      box.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
        const s = inp.selectionStart ?? inp.value.length, e2 = inp.selectionEnd ?? s;
        inp.value = inp.value.slice(0,s) + b.dataset.c + inp.value.slice(e2);
        inp.focus(); inp.setSelectionRange(s+1, s+1);
      }));
    }
    box.querySelector('.next').addEventListener('click', () => { i++; render(); });
  }

  function feedback(kind, msg){
    const fb = box.querySelector('.fb');
    fb.className = 'fb show ' + kind;
    fb.textContent = msg;
    answered = true;
    const n = box.querySelector('.next');
    n.style.display = 'inline-flex';
    if(i === Q.length - 1) n.textContent = 'Voir mon résultat';
    n.focus();
  }

  function checkQcm(btn){
    if(answered) return;
    const q = Q[i];
    box.querySelectorAll('.opt').forEach(b => {
      b.disabled = true;
      if(b.dataset.v === q.a) b.classList.add('good');
    });
    if(btn.dataset.v === q.a){ score++; feedback('good', '¡Muy bien! ' + q.why); }
    else { btn.classList.add('bad'); feedback('bad', `Pas tout à fait : c'était « ${q.a} ». ${q.why}`); }
  }

  function checkFill(v){
    if(answered) return;
    const q = Q[i], val = v.trim().toLowerCase().replace(/\s+/g,'');
    if(!val) return;
    box.querySelectorAll('form input, form button, .acc button').forEach(el => el.disabled = true);
    if(val === q.a){ score++; feedback('good', '¡Perfecto! ' + q.why); }
    else if(plain(val) === plain(q.a)){ score++; feedback('mid', `Presque parfait : attention à l'accent, on écrit « ${q.a} ». ${q.why}`); }
    else feedback('bad', `Pas tout à fait : c'était « ${q.a} ». ${q.why}`);
  }

  function end(){
    const n = Q.length;
    const msg = score === n ? '¡Excelente! Tout est juste.' : score >= n - 2 ? '¡Muy bien! Encore un petit effort.' : 'Un bon début : ça se travaille vite en cours.';
    box.innerHTML = `<div class="end">
      <span class="score">${score}/${n}</span>
      <p class="q" style="font-size:24px">${msg}</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">
        <button class="btn b again">Recommencer</button>
        <a class="btn y" href="contact.html#reserver">Réserver un cours</a>
      </div></div>`;
    box.querySelector('.again').addEventListener('click', () => { i = 0; score = 0; render(); });
  }

  render();
}

document.querySelectorAll('[data-exo]').forEach(el => {
  const Q = EXOS[el.dataset.exo];
  if(Q) mount(el, Q);
});
}
