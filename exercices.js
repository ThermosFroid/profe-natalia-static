// Moteur d'exercices : QCM et texte à trous, sans dépendance.
// Les questions (EXOS) ne sont pas dans ce fichier : elles sont dans _prive/contenu/exos.js et arrivent de Firebase
// une fois l'élève connectée (espace.js lance alors ce moteur avec le contenu C de la page).
// accueil-espace.js le lance aussi, dans une fenêtre, pour le repaso et le défi du jour (questions choisies, window.suivi remplacé).
// Pour ajouter un exercice : une entrée dans _prive/contenu/exos.js, et un <div class="card ex" data-exo="cle"> dans la page.
// Champs d'aide d'une question : fr, la traduction française, masquée derrière une pastille « FR »
// (sauf avec data-trad="visible" sur ce div) ; ind, un indice toujours visible (« Comptez les coups de voix. »).
// Version espagnole du site (pages de es/) : chaque question peut porter un objet es:{…} qui remplace
// ses champs (why, ind, et fr quand ce n'est pas une traduction, o et a pour les questions de sens).
// Sans es.fr, l'aide reste la traduction française.
(window.LANCEURS = window.LANCEURS || []).push(C => {
const ES = document.documentElement.lang === 'es';
const T = (fr, es) => ES ? es : fr;
const ACC = ['á','é','í','ó','ú','ñ','ü'];
// Les réponses peuvent contenir plusieurs mots (« he tomado ») : on réduit les espaces sans les supprimer.
const clean = s => s.trim().toLowerCase().replace(/\s+/g,' ').replace(/ ?- ?/g,'-');
const plain = s => clean(s.normalize('NFD').replace(/[̀-ͯ]/g,''));

// Ce qu'on lit à voix haute après la réponse : la phrase complétée (sans l'infinitif entre parenthèses),
// ou seulement le mot entre « » pour les exercices de syllabes.
const spoken = q => {
  if(q.say) return q.say;
  const m = q.q.match(/«(.+?)»/);
  if(m) return m[1].replace(/<[^>]+>/g, '');
  return q.q.replace(/<em>_+<\/em>/, q.a).replace(/\s*\([^)]*\)/g, '').replace(/<[^>]+>/g, '');
};

// Choix d'un QCM mélangés à chaque affichage : dans le contenu, la bonne réponse est souvent écrite en premier.
// Gardés dans l'ordre : deux choix (r / rr, por / para), les nombres (1, 2, 3, 4) et les questions marquées fixe:1
// (mêmes cases à chaque question, « los dos » en dernier).
const melange = a => { a = a.slice(); for(let k = a.length - 1; k > 0; k--){ const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
// Valeur d'un choix mise dans un attribut : un guillemet couperait l'attribut et la réponse ne serait jamais reconnue.
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const ordre = o => o.length < 3 || o.every(x => /^\d+$/.test(x)) ? o : melange(o);

function mount(box, Q0){
  // En espagnol, les champs de es:{…} remplacent ceux de la question.
  const TOUT = Q0.map(q => ES && q.es ? {...q, ...q.es, frHint: !q.es.fr} : {...q, frHint: ES});
  // Q : la série en cours, toutes les questions ou seulement celles manquées (« Refaire mes erreurs », reprise = true).
  let Q = TOUT, reprise = false;
  let i = 0, score = 0, answered = false, errs = [], ratees = [];
  const lancer = (serie, r) => { Q = serie; reprise = r; i = 0; score = 0; errs = []; ratees = []; render(); };
  // Pour le suivi : la question sans balises, et la réponse donnée.
  const txt = h => h.replace(/<[^>]+>/g, '');
  const note = (rep, accent) => {
    errs.push({q: txt(Q[i].q), rep, ok: Q[i].a, ...(accent ? {accent: true} : {})});
    if(!accent) ratees.push(Q[i]);  // un accent oublié n'est pas compté faux : rien à refaire
  };

  function render(){
    answered = false;
    if(i >= Q.length) return end();
    const q = Q[i];
    const pct = Math.round(i / Q.length * 100);
    let body;
    if(q.t === 'qcm'){
      // ol : langue des options (espagnol par défaut, français pour les questions de sens).
      body = '<div class="opts">' + (q.fixe ? q.o : ordre(q.o)).map(o => `<button class="opt" lang="${q.ol || 'es'}" data-v="${attr(o)}">${o}</button>`).join('') + '</div>';
    } else {
      body = `<form class="fill"><input lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${T('Votre réponse', 'Tu respuesta')}" placeholder="${T('Votre réponse', 'Tu respuesta')}"><button class="btn b" type="submit">${T('Valider', 'Comprobar')}</button></form>
      <div class="acc" aria-label="${T('Accents', 'Tildes')}">${ACC.map(c => `<button type="button" data-c="${c}" aria-label="${T('Insérer', 'Insertar')} ${c}">${c}</button>`).join('')}</div>
      <p class="acc-note">${T('Un accent oublié est signalé, mais pas compté faux.', 'Una tilde olvidada se señala, pero no cuenta como error.')}</p>`;
    }
    // Une traduction (pas de es.fr) est masquée : la pastille « FR » l'affiche pour cette question seulement.
    // Un texte de es.fr (une consigne en espagnol) reste visible, comme la traduction quand elle sert à trouver
    // la réponse : data-trad="visible" sur l'exercice (R ou RR : « pe_o » est perro ou pero selon le sens).
    const isTr = q.fr && !(q.es && q.es.fr) && box.dataset.trad !== 'visible';
    const trId = `tr-${box.dataset.exo}-${i}`;
    const pill = isTr ? `<button type="button" class="tr-btn" lang="fr" aria-expanded="false" aria-controls="${trId}" aria-label="${T('Voir la traduction', 'Ver la traducción')}">FR</button>` : '';
    box.innerHTML = `
      <div class="ex-head"><span>${T('Question', 'Pregunta')} ${i+1} / ${Q.length}</span><span class="bar"><i style="width:${pct}%"></i></span><span>${score} pt</span></div>
      <p class="q" lang="es">${q.q}${pill}</p>
      ${q.fr ? `<p class="hint"${q.frHint || isTr ? ' lang="fr"' : ''}${isTr ? ` id="${trId}" hidden` : ''}>${q.fr}</p>` : ''}
      ${q.ind ? `<p class="hint">${q.ind}</p>` : ''}
      ${body}
      <div class="fb"></div>
      <button class="btn y next" style="display:none;align-self:flex-start">${T('Question suivante', 'Siguiente pregunta')}</button>`;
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
    const tb = box.querySelector('.tr-btn');
    if(tb) tb.addEventListener('click', () => {
      const h = document.getElementById(trId), open = h.hidden;
      h.hidden = !open; tb.setAttribute('aria-expanded', open);
    });
    box.querySelector('.next').addEventListener('click', () => { i++; render(); });
  }

  function feedback(kind, msg){
    const fb = box.querySelector('.fb');
    fb.className = 'fb show ' + kind;
    fb.textContent = msg;
    if(window.voz) fb.append(voz.btn(spoken(Q[i]), T('Écouter la phrase', 'Escuchar la frase')));
    answered = true;
    // Le compteur de points suit la réponse tout de suite, sans attendre la question suivante.
    box.querySelector('.ex-head span:last-child').textContent = `${score} pt`;
    const n = box.querySelector('.next');
    n.style.display = 'inline-flex';
    if(i === Q.length - 1) n.textContent = T('Voir mon résultat', 'Ver mi resultado');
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
    else { btn.classList.add('bad'); note(btn.dataset.v); feedback('bad', T(`Pas tout à fait : c'était « ${q.a} ». `, `No exactamente: era «${q.a}». `) + q.why); }
  }

  function checkFill(v){
    if(answered) return;
    const q = Q[i], val = clean(v);
    if(!val) return;
    box.querySelectorAll('form input, form button, .acc button').forEach(el => el.disabled = true);
    // alt : autres réponses justes (par exemple « ayudase » à côté de « ayudara »).
    const ok = [q.a, ...(q.alt || [])];
    if(ok.includes(val)){ score++; feedback('good', '¡Perfecto! ' + q.why); }
    else if(ok.some(a => plain(val) === plain(a))){ score++; note(val, true); const w = ok.find(a => plain(val) === plain(a)); feedback('mid', T(`Presque parfait : attention à l'accent, on écrit « ${w} ». `, `Casi perfecto: ojo con la tilde, se escribe «${w}». `) + q.why); }
    else { note(val); feedback('bad', T(`Pas tout à fait : c'était « ${q.a} ». `, `No exactamente: era «${q.a}». `) + q.why); }
  }

  // Le bloc d'exercice suivant sur la page, puis la page indiquée par <body data-suite>,
  // ou la liste de tous les exercices.
  function nextLink(){
    const all = [...document.querySelectorAll('[data-exo]')];
    const nxt = all[all.indexOf(box) + 1];
    const blk = nxt && nxt.closest('.exblock');
    if(blk && blk.id) return `<a class="btn y" href="#${blk.id}">${T('Exercice suivant : ', 'Siguiente ejercicio: ')}${blk.querySelector('h2').textContent}</a>`;
    const b = document.body.dataset;
    // Page de démo : <body data-fin data-fin-titre> remplace la suite par un lien vers la réservation.
    if(b.fin) return `<a class="btn y" href="${b.fin}">${b.finTitre}</a>`;
    if(b.suite) return `<a class="btn y" href="${b.suite}">${T('Pour continuer : ', 'Para seguir: ')}${b.suiteTitre || T('exercices suivants', 'más ejercicios')}</a>`;
    return `<a class="btn y" href="exercices.html">${T('Autres exercices', 'Más ejercicios')}</a>`;
  }

  function end(){
    const n = Q.length;
    // Une reprise des erreurs n'est pas enregistrée : un 2/2 sur deux questions passerait pour le meilleur score de l'exercice.
    if(window.suivi && !reprise) suivi.fin({cle: box.dataset.exo, el: box, score, total: n, erreurs: errs});
    const k = ratees.length;
    const msg = reprise ? (k ? T('Encore un petit effort.', 'Un pequeño esfuerzo más.') : T('¡Eso es! Vous avez corrigé vos erreurs.', '¡Eso es! Corregiste tus errores.'))
      : score === n ? T('¡Excelente! Tout est juste.', '¡Excelente! Todo correcto.') : score >= n - 2 ? T('¡Muy bien! Encore un petit effort.', '¡Muy bien! Un pequeño esfuerzo más.') : T('Un bon début : ça se travaille vite en cours.', 'Un buen comienzo: en clase se mejora rápido.');
    box.innerHTML = `<div class="end">
      <span class="score">${score}/${n}</span>
      <p class="q" style="font-size:24px">${msg}</p>
      ${reprise && window.suivi ? `<p class="muted">${T('Ce nouvel essai ne change pas votre score.', 'Este nuevo intento no cambia tu puntaje.')}</p>` : ''}
      <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">
        ${k ? `<button class="btn b erreurs-seules" type="button">${k > 1 ? T(`Refaire mes ${k} erreurs`, `Repetir mis ${k} errores`) : T('Refaire mon erreur', 'Repetir mi error')}</button>` : ''}
        <button class="btn ${k ? 'o clair' : 'b'} again" type="button">${T('Recommencer', 'Volver a empezar')}</button>
        ${nextLink()}
      </div></div>`;
    box.querySelector('.again').addEventListener('click', () => lancer(TOUT, false));
    if(k) box.querySelector('.erreurs-seules').addEventListener('click', () => lancer(ratees, true));
  }

  render();
}

document.querySelectorAll('[data-exo]').forEach(el => {
  const Q = C.exos && C.exos[el.dataset.exo];
  if(Q) mount(el, Q);
});
});
