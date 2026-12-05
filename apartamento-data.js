// Données de la situation « Buscando apartamento » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el inquilino', m: 'la dueña'},
  whoHint: "Petit indice : est-ce quelqu'un qui cherche un logement, ou quelqu'un qui le loue ?",
  speaker: 'La dueña',
  toWho: 'à la propriétaire',
  bye: ['¡Bienvenido a su nuevo hogar!', 'Bienvenue chez vous !'],
  byeLead: '¡Trato hecho!',
  quien: [
    ['Vi el aviso del apartamento en internet.', 'c', "J'ai vu l'annonce de l'appartement sur internet.", '« Vi el aviso » (j\'ai vu l\'annonce) : c\'est celui qui cherche un logement qui a lu l\'annonce.'],
    ['El arriendo es de un millón doscientos al mes.', 'm', "Le loyer est d'un million deux cent mille par mois.", 'On annonce le loyer : c\'est celui qui loue qui fixe le prix.'],
    ['¿La administración está incluida?', 'c', 'Les charges sont comprises ?', '« La administración » (les charges de l\'immeuble, en Colombie) : on se renseigne sur ce qu\'on devra payer.'],
    ['Necesito un fiador o una póliza de arrendamiento.', 'm', "J'ai besoin d'un garant ou d'une assurance loyers impayés.", '« Necesito un fiador » (j\'ai besoin d\'un garant) : c\'est la propriétaire qui demande une garantie.'],
    ['¿Se pueden tener mascotas?', 'c', 'On peut avoir des animaux ?', 'On demande ce qui est permis avant de s\'engager.'],
    ['El contrato es mínimo por un año.', 'm', "Le bail est d'un an minimum.", 'On fixe les conditions du bail : c\'est celle qui loue.'],
    ['¿Cuándo podría mudarme?', 'c', 'Quand est-ce que je pourrais emménager ?', '« Mudarme » (déménager, emménager) : c\'est celui qui va habiter là qui le demande.'],
    ['Siga, le muestro las habitaciones.', 'm', 'Entrez, je vous montre les chambres.', '« Le muestro » (je vous montre) : on fait visiter son appartement.'],
    ['¿El apartamento viene amoblado?', 'c', "L'appartement est meublé ?", '« Amoblado » (meublé, en Colombie) : on se renseigne sur l\'appartement avant de le louer.'],
    ['Los servicios los paga usted aparte.', 'm', "L'eau, l'électricité et le gaz, c'est vous qui les payez à part.", '« Los paga usted » (c\'est vous qui les payez) : on explique à l\'autre ce qui est à sa charge.'],
    ['Le entrego las llaves el primero del mes.', 'm', 'Je vous remets les clés le premier du mois.', '« Le entrego » (je vous remets) : c\'est la propriétaire qui donne les clés.'],
    ['¿Puedo ver el apartamento este sábado?', 'c', "Je peux visiter l'appartement ce samedi ?", 'On demande une visite : on ne connaît pas encore l\'appartement.']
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
    {m: '¡Hola! ¿Usted es la persona que llamó por el apartamento?', fr: "Bonjour ! C'est vous qui avez appelé pour l'appartement ?", ok: 'Sí, mucho gusto. Vi el aviso en internet.', no: [['Sí, una habitación doble, por favor.', 'C\'est une phrase pour l\'hôtel.'], ['No, solo estoy mirando, gracias.', 'Vous êtes bien venu pour l\'appartement : c\'est vous !']]},
    {m: 'Siga, le muestro. Tiene dos habitaciones, cocina integral y un balcón.', fr: 'Entrez, je vous fais visiter. Il y a deux chambres, une cuisine équipée et un balcon.', ok: '¡Qué bonito! ¿Y cuánto vale el arriendo?', no: [['¿A qué hora sale el vuelo?', 'On n\'est pas à l\'aéroport.'], ['¿Me da una bolsa, por favor?', 'On n\'est pas au marché.']]},
    {m: 'Un millón doscientos mil pesos, más la administración.', fr: 'Un million deux cent mille pesos, plus les charges.', ok: '¿Y cuánto es la administración?', no: [['¿Me lo deja en mil pesos?', 'Mille pesos pour un loyer, c\'est beaucoup trop peu : on peut négocier, mais pas comme ça !'], ['¿Por cuántas noches?', 'On loue au mois, pas à la nuit comme à l\'hôtel.']]},
    {m: 'Ciento cincuenta mil. Para el contrato necesito un fiador con finca raíz.', fr: "Cent cinquante mille. Pour le bail, j'ai besoin d'un garant propriétaire d'un bien.", ok: 'No tengo fiador. ¿Puedo pagar una póliza?', no: [['Sí, soy de Francia.', 'Ça ne répond pas à la question du garant.'], ['Tengo fiebre desde ayer.', 'On n\'est pas chez le médecin.']]},
    {m: 'Sí, claro, con la póliza no hay problema. ¿Cuándo le gustaría mudarse?', fr: "Oui, bien sûr, avec l'assurance il n'y a pas de problème. Quand aimeriez-vous emménager ?", ok: 'El primero del próximo mes, si es posible.', no: [['Hace un mes.', 'C\'est le passé : vous n\'avez pas encore emménagé !'], ['A las ocho de la noche.', 'On vous demande une date, pas une heure.']]},
    {m: 'Perfecto. Entonces firmamos el contrato el viernes y le entrego las llaves.', fr: 'Parfait. Alors on signe le bail vendredi et je vous remets les clés.', ok: '¡Listo! Muchas gracias, nos vemos el viernes.', no: [['¡Buen viaje!', 'Personne ne part en voyage.'], ['¡Que se mejore!', 'C\'est pour quelqu\'un de malade.']]}
  ]
};
