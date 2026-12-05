// Données de la situation « En el restaurante » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el cliente', m: 'el mesero'},
  whoHint: "Petit indice : est-ce une phrase pour servir, ou pour commander ?",
  speaker: 'El mesero',
  toWho: 'au mesero',
  bye: ['¡Gracias, vuelvan pronto!', 'Merci, revenez vite !'],
  byeLead: '¡Buen provecho!',
  quien: [
  ['Una mesa para dos, por favor.', 'c', 'Une table pour deux, s\'il vous plaît.'],
  ['¿Cuántas personas son?', 'm', 'Vous êtes combien ?'],
  ['¿Qué desean tomar?', 'm', 'Que désirez-vous boire ?'],
  ['¿Me trae la carta, por favor?', 'c', 'Vous m\'apportez le menu, s\'il vous plaît ?'],
  ['¿Qué nos recomienda?', 'c', 'Que nous conseillez-vous ?'],
  ['¿Ya saben qué van a pedir?', 'm', 'Vous savez déjà ce que vous allez commander ?'],
  ['Quisiera un jugo de mango.', 'c', 'Je voudrais un jus de mangue.'],
  ['Enseguida se lo traigo.', 'm', 'Je vous l\'apporte tout de suite.'],
  ['¡Buen provecho!', 'm', 'Bon appétit !'],
  ['¿Dónde está el baño?', 'c', 'Où sont les toilettes ?'],
  ['¿Algo más?', 'm', 'Autre chose ?'],
  ['La cuenta, por favor.', 'c', 'L\'addition, s\'il vous plaît.']
],
  orden: [
  {w: ['Una', 'mesa', 'para', 'dos', 'por', 'favor'], full: 'Una mesa para dos, por favor.', fr: 'Une table pour deux, s\'il vous plaît.', alt: [['Por', 'favor', 'una', 'mesa', 'para', 'dos']]},
  {w: ['Quisiera', 'un', 'jugo', 'de', 'naranja'], full: 'Quisiera un jugo de naranja.', fr: 'Je voudrais un jus d\'orange.'},
  {w: ['¿Qué', 'plato', 'nos', 'recomienda?'], full: '¿Qué plato nos recomienda?', fr: 'Quel plat nous conseillez-vous ?'},
  {w: ['¿Me', 'trae', 'la', 'cuenta', 'por', 'favor?'], full: '¿Me trae la cuenta, por favor?', fr: 'Vous m\'apportez l\'addition, s\'il vous plaît ?'},
  {w: ['¿Puedo', 'pagar', 'con', 'tarjeta?'], full: '¿Puedo pagar con tarjeta?', fr: 'Je peux payer par carte ?'},
  {w: ['Para', 'mí', 'el', 'pollo', 'con', 'arroz'], full: 'Para mí, el pollo con arroz.', fr: 'Pour moi, le poulet avec du riz.'}
],
  dialogo: [
  {m: '¡Buenas noches! ¿Cuántas personas son?', fr: 'Bonsoir ! Vous êtes combien ?', ok: 'Somos dos.', no: [['Son las ocho.', 'C\'est l\'heure : « il est huit heures ».'], ['Dos euros.', 'C\'est un prix, pas un nombre de personnes.']]},
  {m: 'Aquí tienen la carta. ¿Qué desean tomar?', fr: 'Voici le menu. Que désirez-vous boire ?', ok: 'Una limonada de coco, por favor.', no: [['La cuenta, por favor.', 'On demande l\'addition à la fin du repas.'], ['Mucho gusto.', 'C\'est « enchanté », pour une présentation.']]},
  {m: '¿Ya saben qué van a pedir?', fr: 'Vous savez déjà ce que vous allez commander ?', ok: 'Sí, para mí el pollo con arroz.', no: [['No, gracias, adiós.', 'Vous partiriez avant de manger !'], ['Estamos en el restaurante.', '« Nous sommes au restaurant » : ça ne répond pas.']]},
  {m: '¿Algo más?', fr: 'Autre chose ?', ok: 'No, eso es todo, gracias.', no: [['Sí, soy francés.', '« Oui, je suis français » : hors sujet.'], ['Hasta mañana.', 'C\'est « à demain », pour partir.']]},
  {m: '¿Les gustó la comida?', fr: 'Le repas vous a plu ?', ok: '¡Sí, estaba deliciosa!', no: [['Sí, son las nueve.', 'C\'est l\'heure, pas un avis sur le repas.'], ['Sí, está en la mesa.', '« Oui, c\'est sur la table » : ça ne répond pas.']]},
  {m: 'Aquí tienen la cuenta.', fr: 'Voici l\'addition.', ok: '¿Puedo pagar con tarjeta?', no: [['¿Qué desean tomar?', 'C\'est le mesero qui pose cette question.'], ['Buenos días.', 'On se dit bonjour en arrivant, pas en payant.']]}
]
};
