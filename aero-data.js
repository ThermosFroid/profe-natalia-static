// Données de la situation « En el aeropuerto » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el pasajero', m: 'el agente'},
  whoHint: "Petit indice : est-ce une phrase de voyageur, ou de quelqu'un qui travaille à l'aéroport ?",
  speaker: 'El agente',
  toWho: "à l'agent",
  bye: ['¡Buen viaje!', 'Bon voyage !'],
  byeLead: '¡Buen viaje!',
  quien: [
    ['¿Me muestra su pasaporte, por favor?', 'm', 'Vous me montrez votre passeport, s\'il vous plaît ?', '« Su pasaporte » (votre passeport) : on demande le passeport de l\'autre pour le contrôler.'],
    ['Aquí tiene mi pasaporte.', 'c', 'Voici mon passeport.', '« Mi pasaporte » (mon passeport) : on tend son propre passeport.'],
    ['¿Cuántas maletas lleva?', 'm', 'Combien de valises avez-vous ?', '« Lleva » (vous avez, usted) : on demande combien de bagages l\'autre enregistre.'],
    ['Solo llevo una maleta de mano.', 'c', 'Je n\'ai qu\'un bagage à main.', '« Llevo » (j\'ai, je porte) : on parle de ses propres bagages.'],
    ['¿Prefiere ventanilla o pasillo?', 'm', 'Vous préférez hublot ou couloir ?', '« Prefiere » (vous préférez, usted) : on propose un choix de place au voyageur.'],
    ['Quisiera un asiento de ventanilla.', 'c', 'Je voudrais une place côté hublot.', '« Quisiera » (je voudrais) : on demande une place pour soi.'],
    ['Su vuelo sale por la puerta doce.', 'm', 'Votre vol part de la porte douze.', '« Su vuelo » (votre vol) : on indique sa porte au voyageur.'],
    ['¿A qué hora empieza el embarque?', 'c', 'À quelle heure commence l\'embarquement ?', 'On ne connaît pas l\'heure d\'embarquement : on la demande.'],
    ['El vuelo tiene una hora de retraso.', 'm', 'Le vol a une heure de retard.', 'On annonce un retard : c\'est une information officielle de la compagnie.'],
    ['¿Dónde está la puerta de embarque?', 'c', 'Où est la porte d\'embarquement ?', 'On cherche son chemin dans l\'aéroport.'],
    ['Ponga sus objetos en la bandeja, por favor.', 'm', 'Mettez vos affaires dans le bac, s\'il vous plaît.', '« Ponga » est une consigne polie (usted) : c\'est ce qu\'on entend au contrôle de sécurité.'],
    ['No encuentro mi maleta.', 'c', 'Je ne trouve pas ma valise.', '« Mi maleta » (ma valise) : on a perdu sa propre valise.']
  ],
  orden: [
    {w: ['Aquí', 'tiene', 'mi', 'pasaporte'], full: 'Aquí tiene mi pasaporte.', fr: 'Voici mon passeport.'},
    {w: ['Quisiera', 'un', 'asiento', 'de', 'ventanilla'], full: 'Quisiera un asiento de ventanilla.', fr: 'Je voudrais une place côté hublot.'},
    {w: ['¿A', 'qué', 'hora', 'sale', 'el', 'vuelo?'], full: '¿A qué hora sale el vuelo?', fr: 'À quelle heure part le vol ?'},
    {w: ['¿Dónde', 'está', 'la', 'puerta', 'doce?'], full: '¿Dónde está la puerta doce?', fr: 'Où est la porte douze ?'},
    {w: ['Solo', 'llevo', 'una', 'maleta', 'de', 'mano'], full: 'Solo llevo una maleta de mano.', fr: 'Je n\'ai qu\'un bagage à main.'},
    {w: ['Mi', 'vuelo', 'tiene', 'retraso'], full: 'Mi vuelo tiene retraso.', fr: 'Mon vol a du retard.'}
  ],
  dialogo: [
    {m: '¡Buenos días! ¿Me muestra su pasaporte, por favor?', fr: 'Bonjour ! Vous me montrez votre passeport, s\'il vous plaît ?', ok: 'Claro, aquí tiene.', no: [['Sí, soy de Lyon.', 'Vous dites d\'où vous venez, mais vous ne donnez pas le passeport.'], ['¡Buen provecho!', 'C\'est « bon appétit » : on n\'est pas au restaurant.']]},
    {m: '¿A dónde viaja hoy?', fr: 'Où voyagez-vous aujourd\'hui ?', ok: 'Viajo a Bogotá.', no: [['Viajo en avión.', 'On vous demande la destination, pas le moyen de transport.'], ['Hoy es martes.', 'C\'est le jour de la semaine, pas la destination.']]},
    {m: '¿Cuántas maletas lleva?', fr: 'Combien de valises avez-vous ?', ok: 'Una maleta y una mochila.', no: [['A las tres.', 'C\'est une heure, pas un nombre de valises.'], ['Dos asientos.', '« Deux sièges » : ce ne sont pas des bagages.']]},
    {m: '¿Prefiere ventanilla o pasillo?', fr: 'Vous préférez hublot ou couloir ?', ok: 'Ventanilla, por favor.', no: [['La cuenta, por favor.', 'C\'est pour demander l\'addition au restaurant.'], ['Sí, gracias.', 'On attend un choix entre les deux, pas un oui.']]},
    {m: 'Aquí tiene su pasabordo. Puerta doce, embarque a las diez.', fr: 'Voici votre carte d\'embarquement. Porte douze, embarquement à dix heures.', ok: '¿Dónde está la puerta doce?', no: [['¿Cuántas personas son?', 'C\'est ce que demande le mesero au restaurant.'], ['Mucho gusto.', 'C\'est « enchanté », pour une présentation.']]},
    {m: 'Siga derecho y gire a la izquierda.', fr: 'Continuez tout droit et tournez à gauche.', ok: 'Muchas gracias, muy amable.', no: [['De nada.', 'C\'est « de rien » : la réponse à un merci, pas un merci.'], ['Hasta mañana.', 'Vous partez en voyage, pas jusqu\'à demain.']]}
  ]
};
