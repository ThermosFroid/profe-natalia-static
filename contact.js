// Formulaire de contact de la page Contact (FR / ES).
// Le message part vers le script Google Apps Script des notifications (même adresse que NOTIFICATION
// dans firebase.js), qui l'envoie par e-mail à contact@profenatalia.fr. Rien n'est enregistré sur le site.
// Contre les robots : un champ piège caché (« pn_verif », nom rare pour que les navigateurs ne le remplissent pas),
// la durée depuis l'affichage de la page, et une limite de messages par jour vérifiée par le script (voir _prive/apps-script/).
(() => {
  const SCRIPT = 'https://script.google.com/macros/s/AKfycby34gB_AnoQaCwArRqtseiDasEiuS0KmTbxTdiQ-mxkrHI4djUVrzoilHsWOMBWxEPq/exec';
  const form = document.getElementById('form-contact');
  if(!form) return;
  const es = document.documentElement.lang === 'es';
  const T = (fr, esp) => es ? esp : fr;
  const msg = form.querySelector('.acces-msg'), bouton = form.querySelector('button[type=submit]');
  const debut = Date.now();
  const dire = (t, ok) => { msg.textContent = t; msg.className = 'acces-msg ' + (ok ? 'ok' : 'non'); };
  const AILLEURS = T(' Vous pouvez aussi m\'écrire à contact@profenatalia.fr ou sur WhatsApp.', ' También puedes escribirme a contact@profenatalia.fr o por WhatsApp.');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const champ = n => form.elements[n].value;
    // Les choix (pour qui, âge, format, niveau) partent à part : le script les montre dans une fiche, en français pour Natalia,
    // et n'accepte que les valeurs de ce formulaire. L'âge est un nombre entier de 1 à 30 (min, max et step du champ),
    // envoyé seulement pour un enfant.
    const choix = n => (form.elements[n].value || '').trim();
    const message = champ('message').trim();
    bouton.disabled = true;
    dire(T('Envoi en cours…', 'Enviando…'), true);
    let etat = '';
    try {
      const r = await fetch(SCRIPT, {method: 'POST', body: JSON.stringify({contact: {
        nom: champ('nom'), email: champ('email'), message, piege: champ('pn_verif'),
        pour: choix('pour'), age: choix('pour') === 'enfant' ? choix('age') : '', format: choix('format'), niveau: choix('niveau'),
        duree: Date.now() - debut, langue: es ? 'es' : 'fr'}})});
      etat = (await r.json()).etat;
    } catch(err){ console.error(err); }
    bouton.disabled = false;
    if(etat === 'ok' || etat === 'deja' || etat === 'robot'){
      form.reset();
      dire(T('Merci, votre message est bien parti ! Je vous réponds par e-mail.', '¡Gracias, tu mensaje se envió! Te respondo por correo.'), true);
      if(window.umami) window.umami.track('formulaire');
    } else if(etat === 'vite'){
      dire(T('Le message est parti un peu vite : relisez-le, puis cliquez de nouveau sur « Envoyer ».', 'El mensaje salió muy rápido: reléelo y vuelve a hacer clic en «Enviar».'), false);
    } else if(etat === 'refus'){
      dire(T('Le message n\'a pas pu partir : vérifiez votre nom et votre adresse e-mail.', 'El mensaje no se pudo enviar: revisa tu nombre y tu correo.') + AILLEURS, false);
    } else if(etat === 'limite'){
      dire(T('Le formulaire a reçu beaucoup de messages aujourd\'hui et ne peut plus en envoyer.', 'El formulario recibió muchos mensajes hoy y ya no puede enviar más.') + AILLEURS, false);
    } else {
      dire(T('Le message n\'a pas pu partir (problème de connexion ?). Réessayez dans un instant.', 'El mensaje no se pudo enviar (¿problema de conexión?). Inténtalo de nuevo en un momento.') + AILLEURS, false);
    }
  });
})();
