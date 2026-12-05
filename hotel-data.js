// Données de la situation « En el hotel » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el huésped', m: 'la recepcionista'},
  whoHint: "Petit indice : est-ce une phrase de client, ou de quelqu'un qui travaille à l'hôtel ?",
  speaker: 'La recepcionista',
  toWho: 'à la réceptionniste',
  bye: ['¡Que disfrute su estadía!', 'Profitez bien de votre séjour !'],
  byeLead: '¡Buena estadía!',
  quien: [
    ['Tengo una reserva a nombre de Martín.', 'c', 'J\'ai une réservation au nom de Martin.', '« Tengo una reserva » (j\'ai une réservation) : on annonce sa réservation en arrivant.'],
    ['¿Me permite su documento, por favor?', 'm', 'Vous me donnez votre pièce d\'identité, s\'il vous plaît ?', '« Su documento » (votre pièce d\'identité) : on demande celle de l\'autre pour l\'enregistrer.'],
    ['¿Cuántas noches se va a quedar?', 'm', 'Combien de nuits allez-vous rester ?', '« Se va a quedar » (vous allez rester, usted) : on demande la durée du séjour.'],
    ['Quisiera una habitación doble.', 'c', 'Je voudrais une chambre double.', '« Quisiera » (je voudrais) : on demande une chambre pour soi.'],
    ['¿El desayuno está incluido?', 'c', 'Le petit-déjeuner est-il compris ?', 'On se renseigne sur ce que comprend le prix.'],
    ['El desayuno es de seis a diez.', 'm', 'Le petit-déjeuner est servi de six à dix heures.', 'On donne les horaires de l\'hôtel : c\'est une information de l\'accueil.'],
    ['Su habitación está en el tercer piso.', 'm', 'Votre chambre est au troisième étage.', '« Su habitación » (votre chambre) : on indique au client où il va dormir.'],
    ['¿Cuál es la clave del wifi?', 'c', 'Quel est le mot de passe du wifi ?', 'On ne connaît pas le mot de passe : on le demande.'],
    ['Aquí tiene la llave de la habitación.', 'm', 'Voici la clé de la chambre.', '« Aquí tiene » (voici) : on remet la clé.'],
    ['La ducha no tiene agua caliente.', 'c', 'La douche n\'a pas d\'eau chaude.', 'On signale un problème dans sa chambre.'],
    ['¿A qué hora tengo que dejar la habitación?', 'c', 'À quelle heure dois-je libérer la chambre ?', '« Tengo que dejar » (je dois libérer) : on parle de sa propre chambre.'],
    ['¿Necesita ayuda con el equipaje?', 'm', 'Avez-vous besoin d\'aide pour les bagages ?', '« ¿Necesita…? » (vous avez besoin, usted) : on propose un service.']
  ],
  orden: [
    {w: ['Tengo', 'una', 'reserva', 'para', 'dos', 'noches'], full: 'Tengo una reserva para dos noches.', fr: 'J\'ai une réservation pour deux nuits.'},
    {w: ['¿El', 'desayuno', 'está', 'incluido?'], full: '¿El desayuno está incluido?', fr: 'Le petit-déjeuner est-il compris ?'},
    {w: ['¿Dónde', 'está', 'el', 'ascensor?'], full: '¿Dónde está el ascensor?', fr: 'Où est l\'ascenseur ?'},
    {w: ['Quisiera', 'una', 'habitación', 'con', 'vista', 'al', 'mar'], full: 'Quisiera una habitación con vista al mar.', fr: 'Je voudrais une chambre avec vue sur la mer.'},
    {w: ['¿Me', 'puede', 'despertar', 'a', 'las', 'siete?'], full: '¿Me puede despertar a las siete?', fr: 'Vous pouvez me réveiller à sept heures ?'},
    {w: ['¿Puedo', 'dejar', 'la', 'maleta', 'aquí?'], full: '¿Puedo dejar la maleta aquí?', fr: 'Je peux laisser la valise ici ?'}
  ],
  dialogo: [
    {m: '¡Buenas tardes! ¿En qué le puedo ayudar?', fr: 'Bonjour ! En quoi puis-je vous aider ?', ok: 'Tengo una reserva a nombre de Dupont.', no: [['Una mesa para dos.', 'C\'est pour le restaurant, pas pour l\'hôtel.'], ['¿A cómo está el kilo?', 'C\'est une question pour le marché.']]},
    {m: 'Perfecto. ¿Me permite su pasaporte, por favor?', fr: 'Parfait. Vous me donnez votre passeport, s\'il vous plaît ?', ok: 'Claro, aquí tiene.', no: [['No, gracias.', 'Le passeport est obligatoire pour l\'enregistrement.'], ['Tengo dos maletas.', 'On vous demande le passeport, pas vos bagages.']]},
    {m: 'Es una habitación doble para tres noches, ¿verdad?', fr: 'C\'est une chambre double pour trois nuits, n\'est-ce pas ?', ok: 'Sí, exacto. ¿El desayuno está incluido?', no: [['Son las tres.', 'C\'est l\'heure, pas une confirmation.'], ['Soy profesor.', 'On ne vous demande pas votre métier.']]},
    {m: 'Sí, el desayuno es de seis a diez en el restaurante.', fr: 'Oui, le petit-déjeuner est servi de six à dix heures au restaurant.', ok: '¿Y cuál es la clave del wifi?', no: [['¡Buen provecho!', 'C\'est « bon appétit » : on ne mange pas encore.'], ['Ventanilla, por favor.', 'C\'est pour choisir une place dans l\'avion.']]},
    {m: 'Está en la tarjeta. Su habitación es la 305, en el tercer piso.', fr: 'Il est sur la carte. Votre chambre est la 305, au troisième étage.', ok: '¿Dónde está el ascensor?', no: [['Hasta mañana.', 'Vous partez sans monter dans votre chambre ?'], ['¿Me lo deja más barato?', 'On ne marchande pas à la réception, c\'est pour le marché.']]},
    {m: 'Al fondo, a la derecha. Aquí tiene su llave.', fr: 'Au fond, à droite. Voici votre clé.', ok: 'Muchas gracias, muy amable.', no: [['De nada.', 'C\'est « de rien » : c\'est plutôt à vous de remercier.'], ['Lo siento.', 'C\'est « désolé » : il n\'y a pas de raison de s\'excuser.']]}
  ]
};
