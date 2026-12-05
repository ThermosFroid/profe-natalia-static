// Données de la situation « En el mercado » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el cliente', m: 'el vendedor'},
  whoHint: "Petit indice : est-ce une phrase pour vendre, ou pour acheter ?",
  whoHintEs: 'Una pista: ¿es una frase para vender o para comprar?',
  speaker: 'El vendedor',
  toWho: 'au vendeur',
  toWhoEs: 'al vendedor',
  bye: ['¡Que le vaya bien, vuelva pronto!', 'Bonne journée, revenez vite !'],
  byeLead: '¡Buena compra!',
  quien: [
    ['¿A cómo está el kilo de mango?', 'c', 'Combien coûte le kilo de mangues ?', '« ¿A cómo está…? » demande un prix : qui ne le connaît pas encore ?', '«¿A cómo está…?» pregunta un precio: ¿quién no lo sabe todavía?'],
    ['¡A la orden! ¿Qué le provoca?', 'm', 'À votre service ! Qu\'est-ce qui vous ferait plaisir ?', '« ¡A la orden! » (à votre service) : la phrase typique pour accueillir quelqu\'un à son étal.', '«¡A la orden!»: la frase típica para recibir a alguien en su puesto.'],
    ['Écheme una libra de fresas, por favor.', 'c', 'Mettez-moi une livre de fraises, s\'il vous plaît.', '« Écheme » (mettez-moi) : on demande qu\'on nous serve des fraises.', '«Écheme»: se pide que nos sirvan fresas.'],
    ['¿Qué más le doy?', 'm', 'Je vous donne quoi d\'autre ?', '« Le doy » (je vous donne) : celui qui sert propose autre chose.', '«Le doy»: quien atiende ofrece algo más.'],
    ['Están a cinco mil pesos la libra.', 'm', 'C\'est cinq mille pesos la livre.', 'On annonce le prix : c\'est celui qui le fixe.', 'Se anuncia el precio: lo dice quien lo fija.'],
    ['¿Me lo deja más barato?', 'c', 'Vous me le faites moins cher ?', 'On demande un prix plus bas : c\'est celui qui paie qui marchande.', 'Se pide un precio más bajo: regatea quien paga.'],
    ['Le hago una rebajita.', 'm', 'Je vous fais une petite réduction.', '« Le hago una rebajita » (je vous fais une petite réduction) : seul celui qui fixe le prix peut la faire.', '«Le hago una rebajita»: solo quien fija el precio puede hacerla.'],
    ['¿Están maduros los aguacates?', 'c', 'Les avocats sont mûrs ?', 'On se renseigne sur les fruits avant de les acheter.', 'Se pregunta por la fruta antes de comprarla.'],
    ['Pruebe, está bien dulce.', 'm', 'Goûtez, c\'est bien sucré.', '« Pruebe » (goûtez, usted) : on fait goûter pour donner envie d\'acheter.', '«Pruebe» (usted): se da a probar para que den ganas de comprar.'],
    ['¿Me da una bolsa, por favor?', 'c', 'Vous me donnez un sac, s\'il vous plaît ?', '« Me da » (vous me donnez) : on demande un sac pour emporter ses achats.', '«Me da»: se pide una bolsa para llevar las compras.'],
    ['Son doce mil pesos en total.', 'm', 'Ça fait douze mille pesos en tout.', 'On fait le total : c\'est celui qui encaisse.', 'Se hace la cuenta: es quien cobra.'],
    ['Aquí tiene, quédese con las vueltas.', 'c', 'Tenez, gardez la monnaie.', '« Quédese con las vueltas » (gardez la monnaie) : c\'est celui qui paie qui le dit.', '«Quédese con las vueltas»: lo dice quien paga.']
  ],
  orden: [
    {w: ['Quisiera', 'un', 'kilo', 'de', 'tomates'], full: 'Quisiera un kilo de tomates.', fr: 'Je voudrais un kilo de tomates.'},
    {w: ['¿Cuánto', 'cuesta', 'la', 'piña?'], full: '¿Cuánto cuesta la piña?', fr: 'Combien coûte l\'ananas ?'},
    {w: ['¿Me', 'lo', 'deja', 'más', 'barato?'], full: '¿Me lo deja más barato?', fr: 'Vous me le faites moins cher ?'},
    {w: ['Écheme', 'dos', 'aguacates', 'maduros'], full: 'Écheme dos aguacates maduros.', fr: 'Mettez-moi deux avocats mûrs.'},
    {w: ['Me', 'llevo', 'tres', 'mangos'], full: 'Me llevo tres mangos.', fr: 'Je prends trois mangues.'},
    {w: ['¿Tiene', 'cambio', 'de', 'cincuenta', 'mil?'], full: '¿Tiene cambio de cincuenta mil?', fr: 'Vous avez la monnaie sur cinquante mille ?'}
  ],
  dialogo: [
    {m: '¡Buenos días, a la orden! ¿Qué le provoca?', fr: 'Bonjour, à votre service ! Qu\'est-ce qui vous ferait plaisir ?', ok: '¿A cómo están los mangos?', no: [['Una mesa para dos.', 'On n\'est pas au restaurant.', 'No estamos en un restaurante.'], ['Muy bien, ¿y usted?', 'On vous demande ce que vous voulez, pas comment vous allez.', 'Le preguntan qué quiere, no cómo está.']]},
    {m: 'A tres mil pesos el kilo. Están bien dulces.', fr: 'Trois mille pesos le kilo. Elles sont bien sucrées.', ok: 'Écheme dos kilos, por favor.', no: [['Son las tres.', 'C\'est l\'heure, pas une quantité.', 'Es la hora, no una cantidad.'], ['Ventanilla, por favor.', 'C\'est pour choisir une place dans l\'avion.', 'Eso es para escoger un puesto en el avión.']]},
    {m: '¿Qué más le doy?', fr: 'Je vous donne quoi d\'autre ?', ok: 'Una piña y una libra de fresas.', no: [['Hasta luego.', 'Vous partez sans répondre !', '¡Se va sin responder!'], ['Me llamo Ana.', 'On ne vous demande pas votre nom.', 'No le preguntan su nombre.']]},
    {m: 'Listo. Son quince mil pesos.', fr: 'C\'est bon. Ça fait quinze mille pesos.', ok: '¿Me deja todo en doce mil?', no: [['Tengo quince años.', 'C\'est un âge, pas une réponse au prix.', 'Es una edad, no una respuesta sobre el precio.'], ['¿Dónde está el baño?', 'Hors sujet : on parle du prix.', 'No tiene nada que ver: se habla del precio.']]},
    {m: 'Bueno, le hago la rebajita: trece mil.', fr: 'Bon, je vous fais la petite réduction : treize mille.', ok: 'Listo, aquí tiene veinte mil.', no: [['No encuentro mi maleta.', 'On est au marché, pas à l\'aéroport.', 'Estamos en el mercado, no en el aeropuerto.'], ['Mucho gusto.', 'C\'est « enchanté », pour une présentation.', '«Mucho gusto» es para una presentación.']]},
    {m: 'Tome, siete mil de vueltas. ¿Le doy una bolsa?', fr: 'Tenez, sept mille de monnaie. Je vous donne un sac ?', ok: 'Sí, por favor. ¡Muchas gracias!', no: [['De nada.', 'C\'est « de rien » : c\'est plutôt à vous de remercier.', '«De nada» responde a un gracias: más bien le toca a usted agradecer.'], ['Sí, soy de Francia.', 'Ça ne répond pas à la question du sac.', 'Eso no responde la pregunta de la bolsa.']]}
  ]
};
