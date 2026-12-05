// Données de la situation « Buscando apartamento » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el inquilino', m: 'la dueña'},
  whoHint: "Petit indice : est-ce quelqu'un qui cherche un logement, ou quelqu'un qui le loue ?",
  whoHintEs: 'Una pista: ¿es alguien que busca vivienda o alguien que la arrienda?',
  speaker: 'La dueña',
  toWho: 'à la propriétaire',
  toWhoEs: 'a la dueña',
  bye: ['¡Bienvenido a su nuevo hogar!', 'Bienvenue chez vous !'],
  byeLead: '¡Trato hecho!',
  quien: [
    ['Vi el aviso del apartamento en internet.', 'c', "J'ai vu l'annonce de l'appartement sur internet.", '« Vi el aviso » (j\'ai vu l\'annonce) : c\'est celui qui cherche un logement qui a lu l\'annonce.', 'Vio el aviso: es alguien que busca apartamento en internet.'],
    ['El arriendo es de un millón doscientos al mes.', 'm', "Le loyer est d'un million deux cent mille par mois.", 'On annonce le loyer : c\'est celui qui loue qui fixe le prix.', 'Se anuncia el precio: quien arrienda es quien lo fija.'],
    ['¿La administración está incluida?', 'c', 'Les charges sont comprises ?', '« La administración » (les charges de l\'immeuble, en Colombie) : on se renseigne sur ce qu\'on devra payer.', '«La administración»: los gastos del edificio. Se pregunta lo que habrá que pagar.'],
    ['Necesito un fiador o una póliza de arrendamiento.', 'm', "J'ai besoin d'un garant ou d'une assurance loyers impayés.", '« Necesito un fiador » (j\'ai besoin d\'un garant) : c\'est la propriétaire qui demande une garantie.', 'Se pide una garantía: un fiador o un seguro de arriendo.'],
    ['¿Se pueden tener mascotas?', 'c', 'On peut avoir des animaux ?', 'On demande ce qui est permis avant de s\'engager.', 'Se pregunta qué está permitido antes de comprometerse.'],
    ['El contrato es mínimo por un año.', 'm', "Le bail est d'un an minimum.", 'On fixe les conditions du bail : c\'est celle qui loue.', 'Se ponen las condiciones del contrato: es quien arrienda.'],
    ['¿Cuándo podría mudarme?', 'c', 'Quand est-ce que je pourrais emménager ?', '« Mudarme » (déménager, emménager) : c\'est celui qui va habiter là qui le demande.', '«Mudarme»: lo pregunta quien va a vivir ahí.'],
    ['Siga, le muestro las habitaciones.', 'm', 'Entrez, je vous montre les chambres.', '« Le muestro » (je vous montre) : on fait visiter son appartement.', '«Le muestro»: alguien enseña su apartamento.'],
    ['¿El apartamento viene amoblado?', 'c', "L'appartement est meublé ?", '« Amoblado » (meublé, en Colombie) : on se renseigne sur l\'appartement avant de le louer.', 'Se pregunta cómo es el apartamento antes de arrendarlo.'],
    ['Los servicios los paga usted aparte.', 'm', "L'eau, l'électricité et le gaz, c'est vous qui les payez à part.", '« Los paga usted » (c\'est vous qui les payez) : on explique à l\'autre ce qui est à sa charge.', '«Los paga usted»: se le explica al otro lo que tendrá que pagar.'],
    ['Le entrego las llaves el primero del mes.', 'm', 'Je vous remets les clés le premier du mois.', '« Le entrego » (je vous remets) : c\'est la propriétaire qui donne les clés.', '«Le entrego»: es la dueña quien da las llaves.'],
    ['¿Puedo ver el apartamento este sábado?', 'c', "Je peux visiter l'appartement ce samedi ?", 'On demande une visite : on ne connaît pas encore l\'appartement.', 'Se pide una cita para visitar el apartamento.']
  ],
  orden: [
    {w: ['Busco', 'un', 'apartamento', 'de', 'dos', 'habitaciones'], full: 'Busco un apartamento de dos habitaciones.', fr: 'Je cherche un appartement avec deux chambres.'},
    {w: ['¿Cuánto', 'vale', 'el', 'arriendo?'], full: '¿Cuánto vale el arriendo?', fr: 'Combien coûte le loyer ?'},
    {w: ['¿El', 'edificio', 'tiene', 'ascensor?'], full: '¿El edificio tiene ascensor?', fr: "L'immeuble a un ascenseur ?"},
    {w: ['Me', 'gustaría', 'verlo', 'antes', 'de', 'firmar'], full: 'Me gustaría verlo antes de firmar.', fr: "J'aimerais le voir avant de signer."},
    {w: ['Prefiero', 'un', 'apartamento', 'que', 'tenga', 'balcón'], full: 'Prefiero un apartamento que tenga balcón.', fr: 'Je préfère un appartement qui ait un balcon.'},
    {w: ['El', 'barrio', 'es', 'muy', 'tranquilo', 'y', 'seguro'], full: 'El barrio es muy tranquilo y seguro.', fr: 'Le quartier est très calme et sûr.'}
  ],
  dialogo: [
    {m: '¡Hola! ¿Usted es la persona que llamó por el apartamento?', fr: "Bonjour ! C'est vous qui avez appelé pour l'appartement ?", ok: 'Sí, mucho gusto. Vi el aviso en internet.', no: [['Sí, una habitación doble, por favor.', 'C\'est une phrase pour l\'hôtel.', 'Esa es una frase para el hotel.'], ['No, solo estoy mirando, gracias.', 'Vous êtes bien venu pour l\'appartement : c\'est vous !', '¡Sí vino por el apartamento: es usted!']]},
    {m: 'Siga, le muestro. Tiene dos habitaciones, cocina integral y un balcón.', fr: 'Entrez, je vous fais visiter. Il y a deux chambres, une cuisine équipée et un balcon.', ok: '¡Qué bonito! ¿Y cuánto vale el arriendo?', no: [['¿A qué hora sale el vuelo?', 'On n\'est pas à l\'aéroport.', 'No estamos en el aeropuerto.'], ['¿Me da una bolsa, por favor?', 'On n\'est pas au marché.', 'No estamos en el mercado.']]},
    {m: 'Un millón doscientos mil pesos, más la administración.', fr: 'Un million deux cent mille pesos, plus les charges.', ok: '¿Y cuánto es la administración?', no: [['¿Me lo deja en mil pesos?', 'Mille pesos pour un loyer, c\'est beaucoup trop peu : on peut négocier, mais pas comme ça !', '¿Mil pesos de arriendo? Se puede negociar, ¡pero no así!'], ['¿Por cuántas noches?', 'On loue au mois, pas à la nuit comme à l\'hôtel.', 'Se arrienda por meses, no por noches como en un hotel.']]},
    {m: 'Ciento cincuenta mil. Para el contrato necesito un fiador con finca raíz.', fr: "Cent cinquante mille. Pour le bail, j'ai besoin d'un garant propriétaire d'un bien.", ok: 'No tengo fiador. ¿Puedo pagar una póliza?', no: [['Sí, soy de Francia.', 'Ça ne répond pas à la question du garant.', 'Eso no responde la pregunta del fiador.'], ['Tengo fiebre desde ayer.', 'On n\'est pas chez le médecin.', 'No estamos en el médico.']]},
    {m: 'Sí, claro, con la póliza no hay problema. ¿Cuándo le gustaría mudarse?', fr: "Oui, bien sûr, avec l'assurance il n'y a pas de problème. Quand aimeriez-vous emménager ?", ok: 'El primero del próximo mes, si es posible.', no: [['Hace un mes.', 'C\'est le passé : vous n\'avez pas encore emménagé !', 'Eso es pasado: ¡todavía no se ha mudado!'], ['A las ocho de la noche.', 'On vous demande une date, pas une heure.', 'Le preguntan una fecha, no una hora.']]},
    {m: 'Perfecto. Entonces firmamos el contrato el viernes y le entrego las llaves.', fr: 'Parfait. Alors on signe le bail vendredi et je vous remets les clés.', ok: '¡Listo! Muchas gracias, nos vemos el viernes.', no: [['¡Buen viaje!', 'Personne ne part en voyage.', 'Nadie se va de viaje.'], ['¡Que se mejore!', 'C\'est pour quelqu\'un de malade.', 'Eso se le dice a alguien enfermo.']]}
  ]
};
