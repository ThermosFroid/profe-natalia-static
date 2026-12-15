// Langue de la page : les pages de es/ portent <html lang="es">. Les scripts d'exercices
// choisissent leurs textes (consignes, corrections) d'après cette langue.
window.ES = document.documentElement.lang === 'es';

// Menu sur téléphone : le bouton à trois traits déplie ou replie le menu.
{
const btn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu-principal');
if(btn && menu){
  const set = open => {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', ES ? (open ? 'Cerrar el menú' : 'Abrir el menú') : (open ? 'Fermer le menu' : 'Ouvrir le menu'));
  };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  // Un lien vers une ancre de la même page ne recharge rien : on referme le menu.
  menu.addEventListener('click', e => { if(e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && menu.classList.contains('open')){ set(false); btn.focus(); } });
}
}

// Sous-menu de l'espace élève : une fois connecté, le bouton « Espace élève ▾ » l'ouvre et le referme
// (au clic, au doigt, au clavier) ; sur ordinateur, il s'ouvre aussi au survol (style.css).
// Non connecté, ce bouton est caché : le lien .esp-lien mène à la page de connexion.
{
document.querySelectorAll('.has-sub').forEach(li => {
  const btn = li.querySelector('.esp-btn');
  if(!btn) return;
  btn.addEventListener('click', () => {
    const open = li.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  li.addEventListener('keydown', e => { if(e.key === 'Escape'){ li.classList.remove('open'); btn.setAttribute('aria-expanded', false); btn.focus(); } });
  document.addEventListener('click', e => { if(!li.contains(e.target)){ li.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
});
}

// Fenêtres d'information (niveaux de Cours) : un bouton data-fenetre="id" ouvre la fenêtre <dialog class="fen-info" id="id">.
// Les éléments data-fermer et un clic à côté la referment ; le focus revient alors sur le bouton.
document.querySelectorAll('[data-fenetre]').forEach(b => {
  const f = document.getElementById(b.dataset.fenetre);
  if(!f || !f.showModal) return;
  b.addEventListener('click', () => f.showModal());
  // Un clic à côté : le clic commence et finit sur le fond (pas en sélectionnant du texte dans la fenêtre).
  let surFond = false;
  f.addEventListener('pointerdown', e => { surFond = e.target === f; });
  f.addEventListener('click', e => {
    const fermer = e.target.closest('[data-fermer]');
    if((e.target === f && surFond) || (fermer && f.contains(fermer))) f.close();
  });
  f.addEventListener('close', () => b.focus());
});

// Message de correction des exercices, construit sans HTML injecté.
// parts : [[classe, texte], …] avec les classes lead (exclamation), es (mot espagnol), fr (traduction française), sep (flèche).
window.feedback = (el, kind, parts) => {
  el.className = 'msg ' + kind;
  el.replaceChildren(...parts.map(([cls, txt]) => {
    const s = document.createElement('span');
    if(cls) s.className = cls;
    if(cls === 'es' || cls === 'fr') s.lang = cls;
    s.textContent = txt;
    return s;
  }));
};

// Lecture à voix haute en espagnol, avec la synthèse vocale du navigateur (aucun fichier audio).
// voz.speak(texte) lit un texte ; voz.btn(texte) crée un bouton haut-parleur, caché si le navigateur ne sait pas lire.
// On préfère une voix colombienne, puis latino-américaine, puis d'Espagne.
window.voz = (() => {
  const ok = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const PREF = ['es-co', 'es-419', 'es-mx', 'es-us', 'es-es'];
  let voice = null;
  const pick = () => {
    const all = speechSynthesis.getVoices();
    const vs = all.filter(v => /^es([-_]|$)/i.test(v.lang));
    const norm = v => v.lang.replace('_', '-').toLowerCase();
    voice = PREF.map(p => vs.find(v => norm(v) === p)).find(Boolean) || vs[0] || null;
    // Des voix sont chargées mais aucune n'est espagnole : on cache les boutons plutôt que de lire avec un accent anglais.
    document.documentElement.classList.toggle('sin-voz', all.length > 0 && !vs.length);
  };
  if(ok){ pick(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', pick); }
  const speak = t => {
    if(!ok || !t) return;
    try{
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = voice ? voice.lang : 'es-CO';
      if(voice) u.voice = voice;
      u.rate = .9;
      speechSynthesis.speak(u);
    }catch(e){}
  };
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>';
  // texte : une chaîne, ou une fonction qui renvoie le texte au moment du clic.
  const btn = (texte, label = ES ? 'Escuchar' : 'Écouter') => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'voz'; b.hidden = !ok;
    b.innerHTML = ICON;
    b.title = label;
    b.setAttribute('aria-label', ES ? label : label + ' en espagnol');
    b.addEventListener('click', e => { e.stopPropagation(); speak(typeof texte === 'function' ? texte() : texte); });
    return b;
  };
  return {ok, speak, btn};
})();
