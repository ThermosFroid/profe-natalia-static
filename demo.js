// Page de démo (demo.html) : un petit extrait des exercices, ouvert à tous, sans connexion.
// C'est le seul contenu d'exercice du dépôt public : tout le reste vient de Firebase (voir espace.js).
// Les moteurs (exercices.js, situacion.js) se sont inscrits dans window.LANCEURS : on les lance ici
// avec ce contenu, sans suivi des résultats (window.suivi n'existe pas sur cette page).
const DEMO = {
  exos: {
    demo: [
      {t:'qcm', q:'Yo <em>___</em> español los martes.', fr:'Je parle espagnol le mardi.', o:['hablo','hablas','habla','hablamos'], a:'hablo', why:'Verbe en -ar : yo → -o.', es:{why:'Verbo en -ar: yo → -o.'}},
      {t:'qcm', q:'Nosotros <em>___</em> en Bogotá.', fr:'Nous vivons à Bogotá.', o:['vive','vivimos','vivo','viven'], a:'vivimos', why:'Verbe en -ir : nosotros → -imos.', es:{why:'Verbo en -ir: nosotros → -imos.'}},
      {t:'fill', q:'Ella <em>___</em> (tener) dos hermanos.', fr:'Elle a deux frères.', a:'tiene', why:'Tener se diphtongue : e → ie (tienes, tiene, tienen), mais yo tengo.', es:{why:'Tener diptonga: e → ie (tienes, tiene, tienen), pero yo tengo.'}},
      {t:'qcm', q:'¿Tú <em>___</em> café o té?', fr:'Tu bois du café ou du thé ?', o:['bebo','bebe','bebes','beben'], a:'bebes', why:'Verbe en -er : tú → -es. En Colombie, on dit plus souvent « tomar » (¿Tomas café?).', es:{why:'Verbo en -er: tú → -es. En Colombia se dice más «tomar» (¿Tomas café?).'}},
      {t:'fill', q:'Yo no <em>___</em> (saber) la respuesta.', fr:'Je ne connais pas la réponse.', a:'sé', why:'Saber est irrégulier à la 1re personne : yo sé. L\'accent le distingue du pronom « se ».', es:{why:'Saber es irregular en primera persona: yo sé. La tilde lo distingue del pronombre «se».'}}
    ]
  },
  situacion: {
    speaker: 'El mesero',
    toWho: 'au mesero',
    toWhoEs: 'al mesero',
    bye: ['¡Claro que sí! Gracias, vuelvan pronto.', 'Bien sûr ! Merci, revenez vite !'],
    byeLead: '¡Muy bien!',
    dialogo: [
      {m: '¡Buenas noches! ¿Cuántas personas son?', fr: 'Bonsoir ! Vous êtes combien ?', ok: 'Somos dos.', no: [['Son las ocho.', 'C\'est l\'heure : « il est huit heures ».', 'Es la hora: «son las ocho».'], ['Dos mil pesos.', 'C\'est un prix, pas un nombre de personnes.', 'Es un precio, no un número de personas.']]},
      {m: 'Aquí tienen la carta. ¿Qué desean tomar?', fr: 'Voici le menu. Que désirez-vous boire ?', ok: 'Una limonada de coco, por favor.', no: [['La cuenta, por favor.', 'On demande l\'addition à la fin du repas.', 'La cuenta se pide al final de la comida.'], ['Mucho gusto.', 'C\'est « enchanté », pour une présentation.', '«Mucho gusto» es para una presentación.']]},
      {m: '¿Ya saben qué van a pedir?', fr: 'Vous savez déjà ce que vous allez commander ?', ok: 'Sí, para mí un arroz con pollo.', no: [['No, gracias, adiós.', 'Vous partiriez avant de manger !', '¡Se iría antes de comer!'], ['Estamos en el restaurante.', '« Nous sommes au restaurant » : ça ne répond pas.', 'Eso no responde la pregunta.']]},
      {m: '¿Les gustó la comida?', fr: 'Le repas vous a plu ?', ok: '¡Sí, estaba deliciosa!', no: [['Sí, son las nueve.', 'C\'est l\'heure, pas un avis sur le repas.', 'Es la hora, no una opinión sobre la comida.'], ['Sí, está en la mesa.', '« Oui, c\'est sur la table » : ça ne répond pas.', 'Eso no responde la pregunta.']]},
      {m: 'Aquí tienen la cuenta.', fr: 'Voici l\'addition.', ok: '¿Puedo pagar con tarjeta?', no: [['¿Qué desean tomar?', 'C\'est le mesero qui pose cette question.', 'Esa pregunta la hace el mesero.'], ['Buenos días.', 'On se dit bonjour en arrivant, pas en payant.', 'Uno saluda al llegar, no al pagar.']]}
    ]
  }
};
// Le CSS masque les exercices tant que main n'a pas la classe ouvert (posée par espace.js après connexion).
document.querySelector('main').classList.add('ouvert');
(window.LANCEURS || []).forEach(f => f(DEMO));
