// Données de la situation « En el mercado » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el cliente', m: 'el vendedor'},
  whoHint: "Petit indice : est-ce une phrase pour vendre, ou pour acheter ?",
  speaker: 'El vendedor',
  toWho: 'au vendeur',
  bye: ['¡Que le vaya bien, vuelva pronto!', 'Bonne journée, revenez vite !'],
  byeLead: '¡Buena compra!',
  quien: [
    ['¿A cómo está el kilo de mango?', 'c', 'Combien coûte le kilo de mangues ?'],
    ['¡A la orden! ¿Qué le provoca?', 'm', 'À votre service ! Qu\'est-ce qui vous ferait plaisir ?'],
    ['Écheme una libra de fresas, por favor.', 'c', 'Mettez-moi une livre de fraises, s\'il vous plaît.'],
    ['¿Qué más le doy?', 'm', 'Je vous donne quoi d\'autre ?'],
    ['Están a cinco mil pesos la libra.', 'm', 'C\'est cinq mille pesos la livre.'],
    ['¿Me lo deja más barato?', 'c', 'Vous me le faites moins cher ?'],
    ['Le hago una rebajita.', 'm', 'Je vous fais une petite réduction.'],
    ['¿Están maduros los aguacates?', 'c', 'Les avocats sont mûrs ?'],
    ['Pruebe, está bien dulce.', 'm', 'Goûtez, c\'est bien sucré.'],
    ['¿Me da una bolsa, por favor?', 'c', 'Vous me donnez un sac, s\'il vous plaît ?'],
    ['Son doce mil pesos en total.', 'm', 'Ça fait douze mille pesos en tout.'],
    ['Aquí tiene, quédese con las vueltas.', 'c', 'Tenez, gardez la monnaie.']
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
    {m: '¡Buenos días, a la orden! ¿Qué le provoca?', fr: 'Bonjour, à votre service ! Qu\'est-ce qui vous ferait plaisir ?', ok: '¿A cómo están los mangos?', no: [['Una mesa para dos.', 'On n\'est pas au restaurant.'], ['Muy bien, ¿y usted?', 'On vous demande ce que vous voulez, pas comment vous allez.']]},
    {m: 'A tres mil pesos el kilo. Están bien dulces.', fr: 'Trois mille pesos le kilo. Elles sont bien sucrées.', ok: 'Écheme dos kilos, por favor.', no: [['Son las tres.', 'C\'est l\'heure, pas une quantité.'], ['Ventanilla, por favor.', 'C\'est pour choisir une place dans l\'avion.']]},
    {m: '¿Qué más le doy?', fr: 'Je vous donne quoi d\'autre ?', ok: 'Una piña y una libra de fresas.', no: [['Hasta luego.', 'Vous partez sans répondre !'], ['Me llamo Ana.', 'On ne vous demande pas votre nom.']]},
    {m: 'Listo. Son quince mil pesos.', fr: 'C\'est bon. Ça fait quinze mille pesos.', ok: '¿Me deja todo en doce mil?', no: [['Tengo quince años.', 'C\'est un âge, pas une réponse au prix.'], ['¿Dónde está el baño?', 'Hors sujet : on parle du prix.']]},
    {m: 'Bueno, le hago la rebajita: trece mil.', fr: 'Bon, je vous fais la petite réduction : treize mille.', ok: 'Listo, aquí tiene veinte mil.', no: [['No encuentro mi maleta.', 'On est au marché, pas à l\'aéroport.'], ['Mucho gusto.', 'C\'est « enchanté », pour une présentation.']]},
    {m: 'Tome, siete mil de vueltas. ¿Le doy una bolsa?', fr: 'Tenez, sept mille de monnaie. Je vous donne un sac ?', ok: 'Sí, por favor. ¡Muchas gracias!', no: [['De nada.', 'C\'est « de rien » : c\'est plutôt à vous de remercier.'], ['Sí, soy de Francia.', 'Ça ne répond pas à la question du sac.']]}
  ]
};
