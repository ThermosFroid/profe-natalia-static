// Sous-menu « Exercices » : ouvert au survol sur ordinateur, au bouton sur mobile et au clavier.
{
document.querySelectorAll('.has-sub').forEach(li => {
  const btn = li.querySelector('.sub-btn');
  btn.addEventListener('click', () => {
    const open = li.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  li.addEventListener('keydown', e => { if(e.key === 'Escape'){ li.classList.remove('open'); btn.setAttribute('aria-expanded', false); btn.focus(); } });
  document.addEventListener('click', e => { if(!li.contains(e.target)){ li.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
});
}

// Message de correction des exercices, construit sans HTML injecté.
// parts : [[classe, texte], …] avec les classes lead (exclamation), es (mot espagnol), sep (flèche).
window.feedback = (el, kind, parts) => {
  el.className = 'msg ' + kind;
  el.replaceChildren(...parts.map(([cls, txt]) => {
    const s = document.createElement('span');
    if(cls) s.className = cls;
    if(cls === 'es') s.lang = 'es';
    s.textContent = txt;
    return s;
  }));
};
