// Données de la situation « En el aeropuerto » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el pasajero', m: 'el agente'},
  whoHint: "Petit indice : est-ce une phrase de voyageur, ou de quelqu'un qui travaille à l'aéroport ?",
  whoHintEs: 'Una pista: ¿es una frase de viajero o de alguien que trabaja en el aeropuerto?',
  speaker: 'El agente',
  toWho: "à l'agent",
  toWhoEs: 'al agente',
  bye: ['¡Buen viaje!', 'Bon voyage !'],
  byeLead: '¡Buen viaje!',
  quien: [
    ['¿Me muestra su pasaporte, por favor?', 'm', 'Vous me montrez votre passeport, s\'il vous plaît ?', '« Su pasaporte » (votre passeport) : on demande le passeport de l\'autre pour le contrôler.', '«Su pasaporte»: se pide el pasaporte del otro para revisarlo.'],
    ['Aquí tiene mi pasaporte.', 'c', 'Voici mon passeport.', '« Mi pasaporte » (mon passeport) : on tend son propre passeport.', '«Mi pasaporte»: uno entrega su propio pasaporte.'],
    ['¿Cuántas maletas lleva?', 'm', 'Combien de valises avez-vous ?', '« Lleva » (vous avez, usted) : on demande combien de bagages l\'autre enregistre.', '«Lleva» (usted): se pregunta cuántas maletas registra el otro.'],
    ['Solo llevo una maleta de mano.', 'c', 'Je n\'ai qu\'un bagage à main.', '« Llevo » (j\'ai, je porte) : on parle de ses propres bagages.', '«Llevo»: se habla del propio equipaje.'],
    ['¿Prefiere ventanilla o pasillo?', 'm', 'Vous préférez hublot ou couloir ?', '« Prefiere » (vous préférez, usted) : on propose un choix de place au voyageur.', '«Prefiere» (usted): se le ofrece al viajero escoger su puesto.'],
    ['Quisiera un asiento de ventanilla.', 'c', 'Je voudrais une place côté hublot.', '« Quisiera » (je voudrais) : on demande une place pour soi.', '«Quisiera»: se pide un puesto para uno mismo.'],
    ['Su vuelo sale por la puerta doce.', 'm', 'Votre vol part de la porte douze.', '« Su vuelo » (votre vol) : on indique sa porte au voyageur.', '«Su vuelo»: se le indica la puerta al viajero.'],
    ['¿A qué hora empieza el embarque?', 'c', 'À quelle heure commence l\'embarquement ?', 'On ne connaît pas l\'heure d\'embarquement : on la demande.', 'No se sabe a qué hora es el embarque: se pregunta.'],
    ['El vuelo tiene una hora de retraso.', 'm', 'Le vol a une heure de retard.', 'On annonce un retard : c\'est une information officielle de la compagnie.', 'Se anuncia un retraso: es información oficial de la aerolínea.'],
    ['¿Dónde está la puerta de embarque?', 'c', 'Où est la porte d\'embarquement ?', 'On cherche son chemin dans l\'aéroport.', 'Alguien busca su camino en el aeropuerto.'],
    ['Ponga sus objetos en la bandeja, por favor.', 'm', 'Mettez vos affaires dans le bac, s\'il vous plaît.', '« Ponga » est une consigne polie (usted) : c\'est ce qu\'on entend au contrôle de sécurité.', '«Ponga» es una instrucción amable (usted): se oye en el control de seguridad.'],
    ['No encuentro mi maleta.', 'c', 'Je ne trouve pas ma valise.', '« Mi maleta » (ma valise) : on a perdu sa propre valise.', '«Mi maleta»: alguien perdió su propia maleta.']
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
    {m: '¡Buenos días! ¿Me muestra su pasaporte, por favor?', fr: 'Bonjour ! Vous me montrez votre passeport, s\'il vous plaît ?', ok: 'Claro, aquí tiene.', no: [['Sí, soy de Lyon.', 'Vous dites d\'où vous venez, mais vous ne donnez pas le passeport.', 'Dice de dónde es, pero no entrega el pasaporte.'], ['¡Buen provecho!', 'C\'est « bon appétit » : on n\'est pas au restaurant.', '«Buen provecho» es para comer: no estamos en un restaurante.']]},
    {m: '¿A dónde viaja hoy?', fr: 'Où voyagez-vous aujourd\'hui ?', ok: 'Viajo a Bogotá.', no: [['Viajo en avión.', 'On vous demande la destination, pas le moyen de transport.', 'Le preguntan el destino, no el medio de transporte.'], ['Hoy es martes.', 'C\'est le jour de la semaine, pas la destination.', 'Es el día de la semana, no el destino.']]},
    {m: '¿Cuántas maletas lleva?', fr: 'Combien de valises avez-vous ?', ok: 'Una maleta y una mochila.', no: [['A las tres.', 'C\'est une heure, pas un nombre de valises.', 'Es una hora, no un número de maletas.'], ['Dos asientos.', '« Deux sièges » : ce ne sont pas des bagages.', '«Dos asientos» no son equipaje.']]},
    {m: '¿Prefiere ventanilla o pasillo?', fr: 'Vous préférez hublot ou couloir ?', ok: 'Ventanilla, por favor.', no: [['La cuenta, por favor.', 'C\'est pour demander l\'addition au restaurant.', 'Eso es para pedir la cuenta en un restaurante.'], ['Sí, gracias.', 'On attend un choix entre les deux, pas un oui.', 'Se espera que escoja entre las dos opciones, no un sí.']]},
    {m: 'Aquí tiene su pasabordo. Puerta doce, embarque a las diez.', fr: 'Voici votre carte d\'embarquement. Porte douze, embarquement à dix heures.', ok: '¿Dónde está la puerta doce?', no: [['¿Cuántas personas son?', 'C\'est ce que demande le mesero au restaurant.', 'Eso lo pregunta el mesero en el restaurante.'], ['Mucho gusto.', 'C\'est « enchanté », pour une présentation.', '«Mucho gusto» es para una presentación.']]},
    {m: 'Siga derecho y gire a la izquierda.', fr: 'Continuez tout droit et tournez à gauche.', ok: 'Muchas gracias, muy amable.', no: [['De nada.', 'C\'est « de rien » : la réponse à un merci, pas un merci.', '«De nada» responde a un gracias, no es un gracias.'], ['Hasta mañana.', 'Vous partez en voyage, pas jusqu\'à demain.', 'Se va de viaje, no hasta mañana.']]}
  ]
};
