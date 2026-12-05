// Données de la situation « En el restaurante » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el cliente', m: 'el mesero'},
  whoHint: "Petit indice : est-ce une phrase pour servir, ou pour commander ?",
  whoHintEs: 'Una pista: ¿es una frase para atender o para pedir?',
  speaker: 'El mesero',
  toWho: 'au mesero',
  toWhoEs: 'al mesero',
  bye: ['¡Gracias, vuelvan pronto!', 'Merci, revenez vite !'],
  byeLead: '¡Buen provecho!',
  quien: [
  ['Una mesa para dos, por favor.', 'c', 'Une table pour deux, s\'il vous plaît.', 'On demande une table pour deux personnes : c\'est quelqu\'un qui arrive au restaurant.', 'Se pide una mesa para dos: es alguien que llega al restaurante.'],
  ['¿Cuántas personas son?', 'm', 'Vous êtes combien ?', '« Son » s\'adresse à un groupe (ustedes) : on compte les arrivants pour les placer.', '«Son» se dirige a un grupo (ustedes): se cuenta a los que llegan para ubicarlos.'],
  ['¿Qué desean tomar?', 'm', 'Que désirez-vous boire ?', '« Desean » (vous désirez, ustedes) : on demande aux clients ce qu\'ils veulent boire.', '«Desean» (ustedes): se les pregunta a los clientes qué quieren tomar.'],
  ['¿Me trae la carta, por favor?', 'c', 'Vous m\'apportez le menu, s\'il vous plaît ?', '« Me trae » (vous m\'apportez) : on demande qu\'on nous apporte le menu.', '«Me trae»: se pide que nos traigan la carta.'],
  ['¿Qué nos recomienda?', 'c', 'Que nous conseillez-vous ?', '« Nos recomienda » (vous nous conseillez) : on demande conseil à celui qui connaît la carte.', '«Nos recomienda»: se le pide consejo a quien conoce la carta.'],
  ['¿Ya saben qué van a pedir?', 'm', 'Vous savez déjà ce que vous allez commander ?', '« Pedir », c\'est commander : qui attend la commande, carnet à la main ?', '«Pedir» es encargar la comida: ¿quién espera el pedido, libreta en mano?'],
  ['Quisiera un jugo de mango.', 'c', 'Je voudrais un jus de mangue.', '« Quisiera » (je voudrais) : quelqu\'un passe sa commande.', '«Quisiera»: alguien está haciendo su pedido.'],
  ['Enseguida se lo traigo.', 'm', 'Je vous l\'apporte tout de suite.', '« Se lo traigo » (je vous l\'apporte) : qui fait les allers-retours avec la cuisine ?', '«Se lo traigo»: ¿quién va y viene de la cocina?'],
  ['¡Buen provecho!', 'm', 'Bon appétit !', '« Bon appétit » : on le souhaite en posant les plats sur la table.', 'Se desea buen provecho al poner los platos en la mesa.'],
  ['¿Dónde está el baño?', 'c', 'Où sont les toilettes ?', 'On cherche les toilettes : celui qui travaille ici sait déjà où elles sont.', 'Se busca el baño: quien trabaja aquí ya sabe dónde está.'],
  ['¿Algo más?', 'm', 'Autre chose ?', '« Autre chose ? » : on vérifie que la commande est complète.', '«¿Algo más?»: se verifica que el pedido esté completo.'],
  ['La cuenta, por favor.', 'c', 'L\'addition, s\'il vous plaît.', 'On demande l\'addition : c\'est celui qui va payer.', 'Se pide la cuenta: es quien va a pagar.']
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
  {m: '¡Buenas noches! ¿Cuántas personas son?', fr: 'Bonsoir ! Vous êtes combien ?', ok: 'Somos dos.', no: [['Son las ocho.', 'C\'est l\'heure : « il est huit heures ».', 'Es la hora: «son las ocho».'], ['Dos euros.', 'C\'est un prix, pas un nombre de personnes.', 'Es un precio, no un número de personas.']]},
  {m: 'Aquí tienen la carta. ¿Qué desean tomar?', fr: 'Voici le menu. Que désirez-vous boire ?', ok: 'Una limonada de coco, por favor.', no: [['La cuenta, por favor.', 'On demande l\'addition à la fin du repas.', 'La cuenta se pide al final de la comida.'], ['Mucho gusto.', 'C\'est « enchanté », pour une présentation.', '«Mucho gusto» es para una presentación.']]},
  {m: '¿Ya saben qué van a pedir?', fr: 'Vous savez déjà ce que vous allez commander ?', ok: 'Sí, para mí el pollo con arroz.', no: [['No, gracias, adiós.', 'Vous partiriez avant de manger !', '¡Se iría antes de comer!'], ['Estamos en el restaurante.', '« Nous sommes au restaurant » : ça ne répond pas.', 'Eso no responde la pregunta.']]},
  {m: '¿Algo más?', fr: 'Autre chose ?', ok: 'No, eso es todo, gracias.', no: [['Sí, soy francés.', '« Oui, je suis français » : hors sujet.', '«Sí, soy francés»: no tiene nada que ver.'], ['Hasta mañana.', 'C\'est « à demain », pour partir.', '«Hasta mañana» es para despedirse.']]},
  {m: '¿Les gustó la comida?', fr: 'Le repas vous a plu ?', ok: '¡Sí, estaba deliciosa!', no: [['Sí, son las nueve.', 'C\'est l\'heure, pas un avis sur le repas.', 'Es la hora, no una opinión sobre la comida.'], ['Sí, está en la mesa.', '« Oui, c\'est sur la table » : ça ne répond pas.', 'Eso no responde la pregunta.']]},
  {m: 'Aquí tienen la cuenta.', fr: 'Voici l\'addition.', ok: '¿Puedo pagar con tarjeta?', no: [['¿Qué desean tomar?', 'C\'est le mesero qui pose cette question.', 'Esa pregunta la hace el mesero.'], ['Buenos días.', 'On se dit bonjour en arrivant, pas en payant.', 'Uno saluda al llegar, no al pagar.']]}
]
};
