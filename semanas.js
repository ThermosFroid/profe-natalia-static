// « Esta semana » : 53 anecdotes sur la Colombie, une par semaine de l'année (la 53e ne sert que les années de 53 semaines), pour l'accueil de l'espace élève (accueil-espace.js).
// Une semaine va du lundi au dimanche. L'ordre ci-dessous est celui de l'année ; les fêtes sont posées chaque année sur leur vraie semaine
// (ordreSemanas, en bas du fichier), les autres anecdotes gardent leur ordre dans les semaines qui restent.
// titre et q (la petite question) en espagnol dans les deux langues ; o : la bonne réponse en premier (l'ordre change à l'affichage) ;
// texte et why (l'explication) : [français, espagnol]. Le texte peut donner la réponse (la question vérifie qu'on l'a compris) ; le dessin ne la montre
// que si le texte la donne.
// Dessin de la semaine : assets/semanas/01.svg à 53.svg.
export const SEMANAS = [
  // 1
  {titre: 'Carnaval de Negros y Blancos',
    texte: ['À Pasto, tout au sud, l\'année commence par un carnaval. Le 5 janvier, on se peint le visage en noir, et le 6, tout le monde se couvre de blanc. La fête est inscrite au patrimoine de l\'Unesco.',
      'En Pasto, bien al sur, el año empieza con un carnaval. El 5 de enero la gente se pinta la cara de negro, y el 6 todo el mundo termina cubierto de blanco. La fiesta es patrimonio de la Unesco.'],
    q: '¿Qué se lanza la gente el 6 de enero?', o: ['talco', 'arroz', 'café'],
    why: ['On se lance du talc et de la mousse, et personne ne rentre propre.',
      'Se lanza talco y espuma, y nadie vuelve limpio a la casa.']},
  // 2
  {titre: 'El puente',
    texte: ['La Colombie a 19 jours fériés par an, contre 11 en France. Beaucoup sont déplacés au lundi suivant, ce qui donne de longs week-ends toute l\'année. Mais les Colombiens ne sont pas paresseux pour autant, car ils n\'ont que trois semaines de congés payés, contre cinq en France.',
      'Colombia tiene 19 festivos al año, frente a 11 en Francia. Muchos se pasan al lunes siguiente, y por eso hay fines de semana de tres días durante todo el año. Pero los colombianos no son perezosos, pues solo tienen tres semanas de vacaciones pagadas, frente a cinco en Francia.'],
    q: 'En el calendario, ¿qué es un puente?', o: ['un fin de semana largo', 'un día de trabajo', 'una semana de clases'],
    why: ['Un puente, c\'est un week-end prolongé, comme le pont en français.',
      'Un puente es un fin de semana con un día de descanso de más.']},
  // 3
  {titre: 'El tinto',
    texte: ['En Colombie, el tinto n\'a rien à voir avec le vin. C\'est un petit café noir. Dans la rue, on l\'achète au tintero, le vendeur ambulant qui passe avec ses thermos.',
      'En Colombia, el tinto no tiene nada que ver con el vino. Es un café negro pequeño. En la calle se le compra al tintero, el vendedor ambulante que pasa con sus termos.'],
    q: 'Si pides un tinto en Bogotá, ¿qué te traen?', o: ['un café', 'un vino', 'un jugo'],
    why: ['Pour le vin rouge, on dit « un vino tinto », en entier.',
      'Para pedir vino, se dice «un vino tinto», completo.']},
  // 4
  {titre: 'Tierra caliente, tierra fría',
    texte: ['Près de l\'équateur, il n\'y a pas quatre saisons. Pour changer de température, on change d\'altitude. Le même jour, il peut faire chaud à Cali et frais à Bogotá.',
      'Cerca del ecuador no hay cuatro estaciones. Para cambiar de temperatura, se cambia de altura. El mismo día puede hacer calor en Cali y fresco en Bogotá.'],
    q: '¿De qué depende sobre todo la temperatura en Colombia?', o: ['de la altura', 'del mes', 'de la luna'],
    why: ['Plus on monte, plus il fait frais, toute l\'année.',
      'Cuanto más se sube, más fresco hace, todo el año.']},
  // 5
  {titre: 'La arepa',
    texte: ['Au petit déjeuner ou au goûter, chaque région a sa propre arepa. Le Venezuela jure l\'avoir inventée, la Colombie aussi. Une prof colombienne a mené une enquête parfaitement neutre, et elle confirme que l\'arepa est colombienne, bien évidemment !',
      'Al desayuno o a las onces, cada región tiene su arepa. Venezuela jura que la inventó, y Colombia también. Una profe colombiana hizo una investigación totalmente imparcial y confirma que la arepa es colombiana, ¡por supuesto!'],
    q: '¿De qué se hace la arepa?', o: ['de maíz', 'de papa', 'de arroz'],
    why: ['C\'est une galette de maïs, grillée ou frite.',
      'Es una masa de maíz redonda y plana, asada o frita.']},
  // 6
  {titre: '¿Qué más?',
    texte: ['Quand deux Colombiens se croisent, ils se disent « ¿Qué más? ». Ils ne demandent pas « quoi de plus », ils prennent simplement des nouvelles. On peut répondre « Bien, ¿y tú? ».',
      'Cuando dos colombianos se encuentran, se dicen «¿Qué más?». No están pidiendo más cosas, solo quieren saber cómo está la otra persona. Se puede responder «Bien, ¿y tú?».'],
    q: '¿Qué quiere decir «¿Qué más?» cuando saludas a un amigo?', o: ['¿Cómo estás?', '¿Cuánto cuesta?', '¿Qué hora es?'],
    why: ['On entend aussi « ¿Qué más, pues? » à Medellín.',
      'En Medellín también se oye «¿Qué más, pues?».']},
  // 7
  {titre: 'La ñapa',
    texte: ['Vous achetez du pain, et le vendeur en glisse un de plus dans le sac. Ce petit cadeau s\'appelle la ñapa. Les bons clients osent même la demander, avec un sourire.',
      'Compras pan y el vendedor echa uno más en la bolsa. Ese regalito se llama la ñapa. Los buenos clientes hasta se atreven a pedirla, con una sonrisa.'],
    q: '¿Cuánto cuesta la ñapa?', o: ['nada', 'el doble', 'la mitad'],
    why: ['Le mot vient du quechua « yapa », qui veut dire « ajout ».',
      'La palabra viene del quechua «yapa», que quiere decir «añadidura».']},
  // 8
  {titre: 'El Carnaval de Barranquilla',
    texte: ['Les quatre jours qui précèdent le mercredi des Cendres, Barranquilla ne dort plus. Dans les défilés danse el torito, avec son masque de taureau aux couleurs vives et une étoile sur le front. La devise du carnaval est « Quien lo vive es quien lo goza », c\'est-à-dire que seul celui qui le vit en profite vraiment.',
      'Durante los cuatro días antes del Miércoles de Ceniza, Barranquilla no duerme. En los desfiles baila el torito, con su máscara de toro de colores vivos y una estrella en la frente. El lema del carnaval es «Quien lo vive es quien lo goza».'],
    q: 'En el carnaval, la marimonda es…', o: ['un disfraz', 'un plato', 'una calle'],
    why: ['Un déguisement au long nez et aux grandes oreilles, né à Barranquilla.',
      'Un disfraz de nariz larga y orejas grandes, nacido en Barranquilla.']},
  // 9
  {titre: 'La cumbia',
    texte: ['La cumbia est née sur la côte caraïbe, du mélange des musiques indigènes, africaines et espagnoles. On la danse à petits pas glissés, au son des tambours et des flûtes.',
      'La cumbia nació en la costa Caribe, de la mezcla de músicas indígenas, africanas y españolas. Se baila con pasos cortos que se deslizan, al son de los tambores y las flautas.'],
    q: 'En la cumbia tradicional, ¿qué lleva la mujer en la mano?', o: ['velas', 'flores', 'libros'],
    why: ['Un bouquet de bougies allumées, qu\'elle lève en dansant.',
      'Un manojo de velas encendidas, que levanta mientras baila.']},
  // 10
  {titre: 'Gabo',
    texte: ['Gabriel García Márquez est né un 6 mars, en 1927, à Aracataca. En Colombie, on l\'appelle simplement Gabo. Prix Nobel de littérature en 1982, il est le grand maître du réalisme magique, un style où l\'incroyable arrive sans étonner personne. Dans Cien años de soledad, par exemple, des papillons jaunes suivent partout un amoureux, et une jeune femme s\'envole en pliant des draps.',
      'Gabriel García Márquez nació un 6 de marzo, en 1927, en Aracataca. En Colombia le dicen simplemente Gabo. Premio Nobel de Literatura en 1982, es el gran maestro del realismo mágico, un estilo en el que lo increíble sucede sin sorprender a nadie. En Cien años de soledad, por ejemplo, unas mariposas amarillas siguen a un enamorado a todas partes, y una joven sale volando mientras dobla unas sábanas.'],
    q: '¿Cómo se llama el pueblo de Cien años de soledad?', o: ['Macondo', 'Mompox', 'Medellín'],
    why: ['Macondo est inventé, mais il ressemble beaucoup à Aracataca.',
      'Macondo es inventado, pero se parece mucho a Aracataca.']},
  // 11
  {titre: 'La flor nacional',
    texte: ['La Colombie compte plus de 4 000 espèces d\'orchidées. L\'une d\'elles, la Cattleya trianae, a été choisie comme fleur nationale en 1936. Emilio Robledo, qui l\'a proposée, voyait dans son pétale central les couleurs du drapeau.',
      'Colombia tiene más de 4.000 especies de orquídeas. Una de ellas, la Cattleya trianae, fue elegida como flor nacional en 1936. Emilio Robledo, quien la propuso, veía en su pétalo central los colores de la bandera.'],
    q: 'La flor lleva el nombre de José Triana. ¿Quién era?', o: ['un botánico', 'un presidente', 'un cantante'],
    why: ['Un botaniste colombien du XIXe siècle, qui a étudié les plantes de son pays.',
      'Un botánico colombiano del siglo XIX, que estudió las plantas de su país.']},
  // 12
  {titre: 'Los jugos',
    texte: ['Lulo, maracuyá, guanábana, mora… En Colombie, il est tout à fait normal d\'accompagner son repas d\'un jus de fruits frais, même chez soi. Au restaurant, on vous demandera « ¿En agua o en leche? », car le jus se prépare avec de l\'eau ou avec du lait.',
      'Lulo, maracuyá, guanábana, mora… En Colombia es muy normal acompañar la comida con un jugo natural, incluso en la casa. En el restaurante te van a preguntar «¿En agua o en leche?», porque el jugo se prepara con una de las dos.'],
    q: 'El lulo es…', o: ['una fruta', 'un pescado', 'un pan'],
    why: ['Orange dehors, vert dedans, et bien acide.',
      'Naranja por fuera, verde por dentro y bien ácido.']},
  // 13
  {titre: 'Semana Santa en Popayán',
    texte: ['Depuis l\'époque coloniale, Popayán sort ses processions la nuit, pendant la Semaine sainte. De lourdes scènes en bois traversent la ville blanche, portées à l\'épaule.',
      'Desde la época colonial, Popayán saca sus procesiones de noche, durante la Semana Santa. Pesadas escenas de madera recorren la ciudad blanca, cargadas al hombro.'],
    q: '¿Quiénes llevan los pasos en las procesiones?', o: ['los cargueros', 'los meseros', 'los taxistas'],
    why: ['Être carguero est un honneur, souvent transmis en famille.',
      'Ser carguero es un honor, que muchas veces pasa de padres a hijos.']},
  // 14
  {titre: 'Los dulces de Semana Santa',
    texte: ['Sur la côte caraïbe, pendant la Semaine sainte, on prépare de grandes marmites de douceurs à la papaye, à la noix de coco ou à l\'igname. Puis on en porte aux voisins.',
      'En la costa Caribe, en Semana Santa se preparan grandes ollas de dulce de papaya, de coco o de ñame. Después se les lleva un poco a los vecinos.'],
    q: 'El ñame es…', o: ['un tubérculo', 'un queso', 'un pescado'],
    why: ['On mange aussi l\'igname en soupe, avec du fromage frais.',
      'También se come en sopa, con queso costeño, en el famoso mote de queso.']},
  // 15
  {titre: '¿Tú o usted?',
    texte: ['À Bogotá, usted n\'est pas réservé aux inconnus. Des frères, des amis ou des couples se parlent ainsi tous les jours, sans aucune distance.',
      'En Bogotá, «usted» no es solo para desconocidos. Hermanos, amigos o parejas se hablan así todos los días, sin ninguna distancia.'],
    q: 'En Bogotá, ¿con quién se puede usar «usted»?', o: ['también con la familia', 'solo con el jefe', 'solo con desconocidos'],
    why: ['Usted peut être très tendre, tout est dans la voix.',
      '«Usted» puede ser muy cariñoso, todo está en la voz.']},
  // 16
  {titre: '¿Librería o biblioteca?',
    texte: ['En avril, Bogotá accueille sa grande foire du livre. C\'est l\'occasion de ne plus confondre la librería et la biblioteca.',
      'En abril, Bogotá celebra su gran Feria del Libro. Es una buena ocasión para no confundir más la librería y la biblioteca.'],
    q: '¿Qué se hace en una librería?', o: ['se compran libros', 'se prestan libros', 'se escriben libros'],
    why: ['Pour emprunter, on va à la biblioteca.',
      'Para pedir libros prestados, se va a la biblioteca.']},
  // 17
  {titre: 'El vallenato',
    texte: ['Le vallenato se joue avec un accordéon, un petit tambour et une guacharaca que l\'on gratte. C\'est l\'une des musiques les plus écoutées en Colombie, et on l\'entend aussi bien dans le bus que dans les fêtes de famille. Fin avril, la ville de Valledupar choisit son roi de l\'accordéon.',
      'El vallenato se toca con un acordeón, una caja y una guacharaca que se raspa. Es una de las músicas más escuchadas en Colombia, y suena tanto en el bus como en las fiestas familiares. A finales de abril, la ciudad de Valledupar escoge a su rey del acordeón.'],
    q: '¿Qué instrumento es el rey del vallenato?', o: ['el acordeón', 'el piano', 'la trompeta'],
    why: ['Il est arrivé d\'Europe par la mer, et n\'est jamais reparti.',
      'Llegó de Europa por el mar y nunca más se fue.']},
  // 18
  {titre: 'El café',
    texte: ['Dans les montagnes du centre, le café pousse sur des pentes si raides qu\'on le cueille presque toujours à la main. Sur une même branche, des fruits sont déjà rouges et d\'autres encore verts. Il faut donc choisir les bons un par un, et revenir plusieurs fois. Ces paysages sont inscrits au patrimoine mondial de l\'Unesco.',
      'En las montañas del centro, el café crece en laderas tan empinadas que casi siempre se recoge a mano. En una misma rama hay frutos ya rojos y otros todavía verdes. Por eso hay que escoger los buenos uno por uno y volver varias veces. Estos paisajes son Patrimonio Mundial de la Unesco.'],
    q: 'Dentro de cada fruto del café casi siempre hay…', o: ['dos granos', 'un solo grano', 'diez granos'],
    why: ['Ils sont serrés l\'un contre l\'autre, côté plat contre côté plat. Ils deviennent bruns seulement quand on les torréfie.',
      'Están pegados el uno al otro, por el lado plano. Solo toman el color café cuando se tuestan.']},
  // 19
  {titre: 'El Día de la Madre',
    texte: ['Le deuxième dimanche de mai, impossible de trouver une table au restaurant. Certaines mères sont même réveillées par des musiciens, venus chanter sous la fenêtre.',
      'El segundo domingo de mayo es imposible encontrar mesa en un restaurante. A algunas mamás incluso las despiertan unos músicos que cantan bajo la ventana.'],
    q: '¿Qué es una serenata?', o: ['música para alguien', 'un ramo de flores', 'una torta'],
    why: ['On peut commander des mariachis pour l\'occasion.',
      'Para la ocasión, se pueden contratar mariachis.']},
  // 20
  {titre: '¡Qué pena!',
    texte: ['Un Colombien vous bouscule et s\'exclame « ¡Qué pena con usted! ». Il n\'a pas de peine, il est gêné et il s\'excuse.',
      'Un colombiano te empuja sin querer y exclama «¡Qué pena con usted!». No está triste, siente vergüenza y se está disculpando.'],
    q: '¿Qué quiere decir «¡Qué pena con usted!»?', o: ['disculpe', 'felicitaciones', 'buen viaje'],
    why: ['En Espagne, « qué pena » veut plutôt dire « quel dommage ».',
      'En España, «qué pena» quiere decir más bien «qué lástima».']},
  // 21
  {titre: 'Un momentico',
    texte: ['Un cafecito, un ratico, un momentico… En Colombie, on rend les mots plus petits pour les rendre plus gentils. Après un t, la fin devient souvent -ico.',
      'Un cafecito, un ratico, un momentico… En Colombia, las palabras se hacen más pequeñas para sonar más amables. Después de una t, el final suele ser -ico.'],
    q: '¿Cuál es el diminutivo de «gato» más típico en Colombia?', o: ['gatico', 'gatón', 'gatote'],
    why: ['La règle marche avec tous les mots en -to, comme zapato, qui devient zapatico.',
      'La regla funciona con las palabras en -to, como zapato, que se vuelve zapatico.']},
  // 22
  {titre: 'Las esmeraldas',
    texte: ['Les émeraudes colombiennes sont parmi les plus recherchées du monde. À Bogotá, à Cartagena et dans d\'autres villes, des vendeurs en proposent en pleine rue, dans de petits papiers pliés. Attention aux arnaques, car certaines pierres ne sont que du verre. Mieux vaut acheter dans une bijouterie et demander un certificat.',
      'Las esmeraldas colombianas están entre las más buscadas del mundo. En Bogotá, en Cartagena y en otras ciudades, hay vendedores que las ofrecen en plena calle, en papelitos doblados. Ojo con las estafas, porque algunas piedras son simple vidrio. Es mejor comprar en una joyería y pedir un certificado.'],
    q: '¿Cómo se llama la persona que vende esmeraldas?', o: ['esmeraldero', 'panadero', 'zapatero'],
    why: ['Les plus célèbres viennent de Muzo, dans le Boyacá.',
      'Las más famosas vienen de Muzo, en Boyacá.']},
  // 23
  {titre: 'Las ballenas',
    texte: ['Chaque année, à partir de juin, des baleines à bosse venues de l\'Antarctique arrivent dans les eaux chaudes du Pacifique colombien. On les voit parfois depuis la plage.',
      'Cada año, a partir de junio, llegan ballenas jorobadas de la Antártida a las aguas cálidas del Pacífico colombiano. A veces se ven desde la playa.'],
    q: '¿Para qué vienen las ballenas a Colombia?', o: ['para tener sus crías', 'para buscar nieve', 'para ver a los turistas'],
    why: ['Elles repartent vers octobre, avec leurs petits.',
      'Se van hacia octubre, con sus ballenatos.']},
  // 24
  {titre: 'La chiva',
    texte: ['La chiva est la reine des routes de campagne. C\'est un bus en bois, sans portes, peint de toutes les couleurs, avec des sacs, des bananes et parfois des poules sur le toit.',
      'La chiva es la reina de las carreteras del campo. Es un bus de madera, sin puertas, pintado de todos los colores, con bultos, plátanos y a veces gallinas en el techo.'],
    q: 'En esta historia, la chiva es…', o: ['un bus', 'una cabra', 'una canción'],
    why: ['Chiva veut aussi dire « chèvre », et même « scoop » pour un journaliste.',
      '«Chiva» también es un animal, y para un periodista, una noticia exclusiva.']},
  // 25
  {titre: 'La ciclovía',
    texte: ['En Colombie, le vélo est une passion nationale. Les deux principales chaînes de télévision, Caracol et RCN, retransmettent même en direct les grandes courses comme le Tour de France, et quand un Colombien gagne, tout le pays en parle. À Bogotá, plus de cent kilomètres de rues sont fermés aux voitures chaque semaine pour laisser la place aux cyclistes. C\'est ce qu\'on appelle la ciclovía. Elle existe depuis 1974, et on peut aussi y courir ou y promener son chien.',
      'En Colombia, el ciclismo es una pasión nacional. Los dos canales de televisión más importantes, Caracol y RCN, incluso transmiten en vivo las grandes carreras como el Tour de Francia, y cuando gana un colombiano, todo el país habla de eso. En Bogotá, más de cien kilómetros de calles se cierran a los carros cada semana para dejarles el espacio a los ciclistas. Es lo que se llama la ciclovía. Existe desde 1974, y también se puede correr o sacar a pasear al perro.'],
    q: '¿Qué día hay ciclovía en Bogotá?', o: ['el domingo', 'el martes', 'el miércoles'],
    why: ['Et les jours fériés aussi, jusqu\'à 14 h.',
      'Y los festivos también, hasta las 2 de la tarde.']},
  // 26
  {titre: 'Las fiestas de San Pedro',
    texte: ['Fin juin, à Neiva, on danse le sanjuanero. L\'homme poursuit la femme de son chapeau, et elle fait tourner sa jupe brodée. Puis on passe la nuit à préparer l\'asado.',
      'A finales de junio, en Neiva, se baila el sanjuanero. El hombre persigue a la mujer con el sombrero y ella hace girar su falda bordada. Después, la noche se pasa preparando el asado.'],
    q: '¿De qué carne es el asado huilense?', o: ['de cerdo', 'de pollo', 'de pescado'],
    why: ['Du porc mariné longtemps, puis cuit au four à bois.',
      'Carne de cerdo bien adobada, que se cocina lento en horno de leña.']},
  // 27
  {titre: 'El yipao',
    texte: ['Des jeeps Willys arrivées après la guerre grimpent encore aux fermes de café. En Colombie, « jeep » se prononce « yip », et une jeep bien chargée s\'appelle un yipao. Dans le Quindío, elles défilent chargées jusqu\'au ciel, et certaines se dressent même sur leurs roues arrière.',
      'Los jeeps Willys que llegaron después de la guerra todavía suben a las fincas cafeteras. En Colombia, «jeep» se pronuncia «yip», y un jeep bien cargado se llama yipao. En el Quindío desfilan cargados hasta el cielo, y algunos incluso se levantan en las ruedas traseras.'],
    q: 'El Willys es…', o: ['un carro', 'un caballo', 'un árbol'],
    why: ['On le charge de café, de bananes, ou de tous les meubles d\'une maison.',
      'Se carga con café, con plátanos o con todos los muebles de una casa.']},
  // 28
  {titre: 'El ajiaco',
    texte: ['C\'est la soupe de Bogotá, idéale quand il pleut. On y met du poulet, du maïs et trois sortes de pommes de terre, puis on ajoute de la crème, des câpres et de l\'avocat.',
      'Es la sopa de Bogotá, ideal cuando llueve. Lleva pollo, mazorca y tres clases de papa, y se le agrega crema, alcaparras y aguacate.'],
    q: 'El secreto del ajiaco es la guasca. ¿Qué es?', o: ['una hierba', 'una carne', 'una salsa'],
    why: ['Sans guascas, disent les Bogotanais, ce n\'est pas de l\'ajiaco.',
      'Sin guascas, dicen los bogotanos, eso no es ajiaco.']},
  // 29
  {titre: 'El 20 de julio',
    texte: ['L\'indépendance a commencé par une dispute. Le 20 juillet 1810, jour de marché à Bogotá, on demande à un commerçant espagnol, Llorente, de prêter un objet. Il refuse, le ton monte et la foule se soulève. Il faudra encore neuf ans de lutte pour gagner vraiment l\'indépendance, en 1819. Aujourd\'hui, chaque 20 juillet, on fête ce jour avec de grands défilés militaires.',
      'La independencia empezó con una pelea. El 20 de julio de 1810, día de mercado en Bogotá, le piden prestado un objeto a un comerciante español, Llorente. Él se niega, los ánimos se calientan y la gente se levanta. Harán falta nueve años más de lucha para ganar de verdad la independencia, en 1819. Hoy, cada 20 de julio, se celebra ese día con grandes desfiles militares.'],
    q: '¿Qué objeto no quiso prestar Llorente?', o: ['un florero', 'un caballo', 'un sombrero'],
    why: ['Un vase ! La maison où il tenait sa boutique est aujourd\'hui un musée.',
      '¡Un florero! La casa donde tenía su tienda es hoy un museo.']},
  // 30
  {titre: 'La bandera',
    texte: ['On dit souvent que le jaune du drapeau est l\'or du pays, le bleu ses deux océans, et le rouge le sang des héros. Le jour de la fête nationale, on le voit à toutes les fenêtres.',
      'Se suele decir que el amarillo de la bandera es el oro del país, el azul sus dos océanos y el rojo la sangre de los héroes. El día de la fiesta nacional, se ve en todas las ventanas.'],
    q: '¿Qué océanos tiene Colombia?', o: ['el Pacífico y el Atlántico', 'el Pacífico y el Índico', 'el Atlántico y el Ártico'],
    why: ['La mer des Caraïbes fait partie de l\'Atlantique. Sur le drapeau, le jaune prend la moitié de la place.',
      'El mar Caribe hace parte del Atlántico. En la bandera, el amarillo ocupa la mitad del espacio.']},
  // 31
  {titre: 'La Feria de las Flores',
    texte: ['En août, Medellín fête les silleteros, ces paysans qui descendaient de la montagne avec leurs fleurs sur le dos. Aujourd\'hui, ils portent de véritables tableaux.',
      'En agosto, Medellín celebra a los silleteros, esos campesinos que bajaban de la montaña con las flores a la espalda. Hoy cargan verdaderos cuadros.'],
    q: '¿Qué llevan los silleteros en la espalda?', o: ['flores', 'frutas', 'niños'],
    why: ['Certaines silletas pèsent plus de 70 kilos.',
      'Algunas silletas pesan más de 70 kilos.']},
  // 32
  {titre: 'Rolos, paisas y costeños',
    texte: ['En Colombie, chaque région a son surnom. Un rolo vient de Bogotá, un paisa de Medellín et de ses environs, un costeño de la côte caraïbe. Les Colombiens se reconnaissent entre eux dès les premiers mots, rien qu\'à l\'accent.',
      'En Colombia, cada región tiene su apodo. Un rolo es de Bogotá, un paisa es de Medellín y sus alrededores, y un costeño es de la costa Caribe. Los colombianos se reconocen entre ellos desde las primeras palabras, solo por el acento.'],
    q: '¿De dónde es un caleño?', o: ['de Cali', 'de Cartagena', 'de Bogotá'],
    why: ['Les gens de Bogotá s\'appellent aussi « cachacos », surtout sur la côte.',
      'A la gente de Bogotá también le dicen «cachacos», sobre todo en la costa.']},
  // 33
  {titre: 'El mes de las cometas',
    texte: ['En août, le vent se lève et le ciel se remplit. À Villa de Leyva, un festival de cerfs-volants occupe toute la grande place.',
      'En agosto sopla el viento y el cielo se llena. En Villa de Leyva, un festival de cometas ocupa toda la plaza.'],
    q: '¿Qué necesita una cometa para volar?', o: ['viento', 'gasolina', 'lluvia'],
    why: ['Et un peu de patience, surtout avec les enfants.',
      'Y un poco de paciencia, sobre todo con los niños.']},
  // 34
  {titre: 'El sombrero vueltiao',
    texte: ['Noir et blanc, souple, il se plie sans s\'abîmer. Ce chapeau du peuple zenú est devenu un symbole de tout le pays.',
      'Blanco y negro, flexible, se dobla sin dañarse. Este sombrero del pueblo zenú se volvió un símbolo de todo el país.'],
    q: '¿De qué está hecho el sombrero vueltiao?', o: ['de fibras de una planta', 'de cuero', 'de papel'],
    why: ['De la caña flecha, tressée à la main. Plus il a de brins, plus il est fin.',
      'De caña flecha, tejida a mano. Cuantas más fibras tiene, más fino es.']},
  // 35
  {titre: 'Desde septiembre se siente que viene diciembre',
    texte: ['Le 1er septembre, cette phrase est partout en Colombie. Elle veut dire « dès septembre, on sent que décembre arrive ». C\'est une radio, Olímpica Stereo, qui l\'a lancée dans les années 90 pour passer des chansons de Noël avant toutes les autres. Aujourd\'hui, tout le monde la répète en riant, et les réseaux sociaux se remplissent de blagues. Il reste presque quatre mois avant Noël, mais dans les têtes, la fête a déjà commencé.',
      'El 1 de septiembre, esta frase está en todas partes en Colombia. La lanzó una emisora de radio, Olímpica Stereo, en los años noventa, para poner canciones de Navidad antes que todas las demás. Hoy todo el mundo la repite entre risas, y las redes sociales se llenan de memes. Faltan casi cuatro meses para la Navidad, pero en la cabeza de la gente la fiesta ya empezó.'],
    q: '¿Quién inventó esta frase?', o: ['una emisora de radio', 'un presidente', 'una abuela de Cali'],
    why: ['Septiembre, octubre, noviembre, diciembre… En Colombie, les mois en « -bre » ont tous un petit air de fête.',
      'Septiembre, octubre, noviembre, diciembre… En Colombia, los meses que terminan en «-bre» ya huelen a fiesta.']},
  // 36
  {titre: 'El páramo',
    texte: ['Le páramo est un paysage de haute montagne, entre la forêt et les neiges, à plus de 3 000 mètres. Il y fait froid et la brume est presque toujours là. Les plantes captent cette humidité, le sol la garde comme une éponge, puis la laisse couler doucement vers les rivières. Cette eau arrive jusqu\'au robinet d\'environ 17 millions de personnes, soit un Colombien sur trois. La Colombie abrite environ la moitié des páramos du monde, et les protéger, c\'est protéger l\'eau du pays.',
      'El páramo es un paisaje de alta montaña, entre el bosque y la nieve, a más de 3.000 metros. Hace frío y casi siempre hay niebla. Las plantas atrapan esa humedad, el suelo la guarda como una esponja y la deja correr despacio hacia los ríos. Esa agua llega hasta la llave de unos 17 millones de personas, es decir, uno de cada tres colombianos. Colombia tiene cerca de la mitad de los páramos del mundo, y protegerlos es proteger el agua del país.'],
    q: 'En el páramo crece el frailejón. ¿Qué es?', o: ['una planta', 'un pájaro', 'un pez'],
    why: ['Il pousse très lentement, à peine quelques centimètres par an, alors on ne le cueille pas !',
      'Crece muy despacio, apenas unos centímetros al año, ¡así que no se arranca!']},
  // 37
  {titre: 'El Dorado',
    texte: ['Avant d\'être une ville imaginaire, El Dorado était une personne. Selon la légende, le nouveau chef muisca se couvrait de poudre d\'or, puis avançait en radeau sur la lagune de Guatavita pour y jeter de l\'or et des émeraudes. Aujourd\'hui, El Dorado est aussi le nom de l\'aéroport de Bogotá.',
      'Antes de ser una ciudad imaginaria, El Dorado fue una persona. Según la leyenda, el nuevo cacique muisca se cubría de polvo de oro y luego avanzaba en una balsa por la laguna de Guatavita para lanzar oro y esmeraldas al agua. Hoy, El Dorado también es el nombre del aeropuerto de Bogotá.'],
    q: 'Al principio de la leyenda, El Dorado era…', o: ['un hombre', 'un barco', 'una montaña'],
    why: ['Au Musée de l\'or, à Bogotá, un petit radeau en or raconte cette cérémonie.',
      'En el Museo del Oro, en Bogotá, una pequeña balsa de oro cuenta esa ceremonia.']},
  // 38
  {titre: 'Amor y Amistad',
    texte: ['Le troisième samedi de septembre, la Colombie fête l\'amour, mais aussi l\'amitié. En famille, entre amis ou au bureau, on joue à l\'amigo secreto. Chacun tire un nom au sort et le garde pour soi. Pendant plusieurs jours, on laisse des bonbons en cachette à cette personne, qui essaie de deviner d\'où ils viennent. Le jour de la fête, on offre un cadeau et le secret est révélé.',
      'El tercer sábado de septiembre, Colombia celebra el amor, pero también la amistad. En familia, entre amigos o en la oficina, se juega al amigo secreto. Cada uno saca un papelito con un nombre y no se lo cuenta a nadie. Durante varios días, le deja dulces a escondidas a esa persona, que trata de adivinar de dónde vienen. El día de la fiesta, se entrega un regalo y se descubre el secreto.'],
    q: '¿Cómo se dice «dejarle dulces al amigo secreto»?', o: ['endulzarlo', 'salarlo', 'calentarlo'],
    why: ['« Endulzar » veut dire « sucrer ». Ces petites surprises s\'appellent « la endulzada ».',
      '«Endulzar» es poner dulce. Estas pequeñas sorpresas se llaman «la endulzada».']},
  // 39
  {titre: 'La lengua de Palenque',
    texte: ['Près de Carthagène, San Basilio de Palenque a été fondé par des esclaves qui avaient fui. On y parle encore une langue née de l\'espagnol et des langues bantoues.',
      'Cerca de Cartagena, San Basilio de Palenque fue fundado por esclavizados que se habían escapado. Allí todavía se habla una lengua nacida del español y de lenguas bantúes.'],
    q: '¿Cómo se llama esa lengua?', o: ['el palenquero', 'el portugués', 'el quechua'],
    why: ['C\'est le premier village libre d\'Amérique, dit-on souvent.',
      'Se suele decir que es el primer pueblo libre de América.']},
  // 40
  {titre: 'El tejo',
    texte: ['Un sport qui explose, au sens propre. Chacun son tour, on lance un disque de métal, le tejo, vers une caisse d\'argile placée à plus de dix-sept mètres. Au milieu se trouve un anneau, et sur cet anneau, des mechas, de petits papiers remplis de poudre. Si le tejo en fait exploser une, on gagne trois points. S\'il se plante dans l\'anneau, c\'est six points. Si personne n\'y arrive, le tejo le plus proche de l\'anneau rapporte un point. On joue souvent entre amis, une bière à la main.',
      'Un deporte explosivo, de verdad. Por turnos, se lanza un disco de metal, el tejo, hacia una caja de arcilla que está a más de diecisiete metros. En el centro hay un anillo y, sobre ese anillo, las mechas, unos papelitos llenos de pólvora. Si el tejo hace explotar una, se ganan tres puntos. Si se clava dentro del anillo, son seis. Si nadie lo logra, el tejo más cercano al anillo gana un punto. Se juega mucho entre amigos, con una cerveza en la mano.'],
    q: '¿Cuántos puntos se ganan con una mecha y el anillo al mismo tiempo?', o: ['nueve', 'cuatro', 'doce'],
    why: ['Ce coup parfait s\'appelle « la moñona ». L\'anneau, lui, s\'appelle « el bocín ».',
      'Esa jugada perfecta se llama «la moñona». El anillo se llama «el bocín».']},
  // 41
  {titre: 'El chocolate caliente',
    texte: ['Partout en Colombie, on boit du chocolat chaud, au petit déjeuner comme au goûter. On le prépare dans une olleta, un pot en métal à col étroit, et on le fait mousser avec un molinillo, un bâton de bois que l\'on tourne entre les mains. Une blague revient souvent dans les familles, il suffirait qu\'une maman sorte le molinillo du tiroir pour que tout le monde devienne sage. Le chocolat se boit avec du pain ou une arepa, et beaucoup y laissent fondre un morceau de fromage.',
      'En toda Colombia se toma chocolate caliente, al desayuno o a la hora de la merienda. Se prepara en una olleta, una jarra de metal de cuello angosto, y se le saca espuma con un molinillo, un palo de madera que se hace girar entre las manos. Hay un chiste muy conocido en las familias, dicen que basta con que la mamá saque el molinillo del cajón para que todos se porten bien. El chocolate se toma con pan o con arepa, y muchos le echan un trozo de queso para que se derrita.'],
    q: 'En Bogotá, ¿cómo se llama la merienda de la tarde?', o: ['las onces', 'las doces', 'las cuatro'],
    why: ['On dit « tomar onces », même si on goûte plutôt vers quatre ou cinq heures. À Medellín, on dit « el algo ».',
      'Se dice «tomar onces», aunque sea más bien a las cuatro o cinco de la tarde. En Medellín se dice «el algo».']},
  // 42
  {titre: 'El país de las aves',
    texte: ['La Colombie compte presque deux mille espèces d\'oiseaux. Avec le Pérou, c\'est le pays qui en a le plus au monde. Une seule matinée en forêt suffit pour en voir des dizaines.',
      'Colombia tiene casi dos mil especies de aves. Junto con Perú, es el país que más tiene en el mundo. En una sola mañana en el bosque se pueden ver decenas.'],
    q: 'El colibrí es…', o: ['un ave muy pequeña', 'un pez de río', 'una flor'],
    why: ['Il est le seul oiseau capable de voler en arrière.',
      'Es la única ave capaz de volar hacia atrás.']},
  // 43
  {titre: 'Los escarabajos',
    texte: ['C\'est le surnom des cyclistes colombiens, qui grimpent les cols comme personne. Beaucoup ont grandi et s\'entraînent à plus de 2 000 mètres. Nairo Quintana a gagné le Giro en 2014 et la Vuelta en 2016, Rigoberto Urán a fini deuxième du Tour de France en 2017, et Egan Bernal a gagné le Tour en 2019, puis le Giro en 2021. Des chanteurs connus leur rendent même hommage. En 2017, Carlos Vives leur a dédié « El orgullo de mi patria », la fierté de ma patrie.',
      'Así les dicen a los ciclistas colombianos, que suben las montañas como nadie. Muchos crecieron y entrenan a más de 2.000 metros de altura. Nairo Quintana ganó el Giro en 2014 y la Vuelta en 2016, Rigoberto Urán quedó segundo en el Tour de Francia en 2017 y Egan Bernal ganó el Tour en 2019 y el Giro en 2021. Hasta cantantes famosos les rinden homenaje. En 2017, Carlos Vives les dedicó «El orgullo de mi patria».'],
    q: 'Un escarabajo es…', o: ['un insecto', 'un pájaro', 'un pez'],
    why: ['Un scarabée ! Dans les années 1950, on a donné ce surnom à Ramón Hoyos, pour sa façon de pédaler en montagne.',
      'En los años cincuenta, le pusieron ese apodo a Ramón Hoyos por su manera de pedalear en la montaña.']},
  // 44
  {titre: 'Triqui triqui',
    texte: ['Le 31 octobre, les enfants chantent « Triqui triqui Halloween, quiero dulces para mí » dans les magasins. Ce jour s\'appelle aussi el Día de los Niños.',
      'El 31 de octubre, los niños cantan «Triqui triqui Halloween, quiero dulces para mí» en los almacenes. Ese día también se llama el Día de los Niños.'],
    q: '¿Qué piden los niños esa noche?', o: ['dulces', 'libros', 'zapatos'],
    why: ['Et les adultes se déguisent aussi, même au bureau.',
      'Y los adultos también se disfrazan, hasta en la oficina.']},
  // 45
  {titre: 'Las murallas de Cartagena',
    texte: ['Au bord de la mer des Caraïbes, Carthagène était l\'un des grands ports de l\'empire espagnol. L\'or d\'Amérique en partait, et des milliers d\'Africains réduits en esclavage y arrivaient. Pour se défendre des pirates, la ville a mis près de deux siècles à construire ses remparts. Le 11 novembre 1811, elle a déclaré son indépendance, et elle la fête encore chaque année. Derrière les murailles, on se promène entre les maisons colorées et les balcons fleuris. Le soir, on s\'assoit sur les remparts pour voir le soleil tomber dans la mer.',
      'A orillas del mar Caribe, Cartagena era uno de los grandes puertos del Imperio español. De allí salía el oro de América, y allí llegaban miles de africanos esclavizados. Para defenderse de los piratas, la ciudad tardó casi dos siglos en construir sus murallas. El 11 de noviembre de 1811 declaró su independencia, y todavía la celebra cada año. Detrás de las murallas, uno pasea entre casas de colores y balcones llenos de flores. Al atardecer, la gente se sienta en las murallas a ver caer el sol en el mar.'],
    q: '¿Cuál es el apodo de Cartagena?', o: ['la Heroica', 'la Nevada', 'la Perezosa'],
    why: ['En 1815, la ville a résisté plus de trois mois au siège de l\'armée espagnole.',
      'En 1815, la ciudad resistió más de tres meses el sitio del ejército español.']},
  // 46
  {titre: 'Sumercé',
    texte: ['Dans le Boyacá et autour de Bogotá, on vous appellera peut-être « sumercé ». Au marché, par exemple, on vous demande « ¿Sumercé qué va a llevar? ». Le mot s\'emploie comme « usted », avec le même verbe, mais il est bien plus chaleureux. Il dit à la fois le respect et l\'affection, et on l\'entend entre voisins, en famille ou dans les petits commerces.',
      'En Boyacá y cerca de Bogotá, tal vez te digan «sumercé». En el mercado, por ejemplo, te preguntan «¿Sumercé qué va a llevar?». Se usa como «usted», con el mismo verbo, pero es mucho más cálido. Expresa respeto y cariño a la vez, y se oye entre vecinos, en familia o en las tiendas de barrio.'],
    q: '¿De qué expresión viene «sumercé»?', o: ['su merced', 'su mercado', 'su mesa'],
    why: ['« Su merced », « votre grâce », était une formule de politesse de l\'époque coloniale.',
      '«Su merced» era una fórmula de cortesía de la época colonial.']},
  // 47
  {titre: 'La empanada con ají',
    texte: ['En Colombie, l\'empanada se mange debout, au coin de la rue, brûlante et croustillante. Sa pâte est à base de maïs, on la garnit de viande et de pomme de terre, puis on la fait frire. À chaque bouchée, on ajoute une petite cuillère d\'ají. En Argentine, la pâte est à base de blé, l\'empanada cuit le plus souvent au four, et son bord est joliment tressé. Laquelle est la meilleure ? La colombienne, bien sûr ! C\'est votre prof qui vous le dit, en toute objectivité.',
      'En Colombia, la empanada se come de pie, en la esquina, bien caliente y crocante. La masa es de maíz, se rellena con carne y papa, y luego se fríe. A cada mordisco se le pone una cucharadita de ají. En Argentina, la masa es de trigo, la empanada casi siempre se hace al horno y tiene un borde trenzado muy bonito. ¿Cuál es la mejor? ¡La colombiana, por supuesto! Te lo dice tu profe, con toda objetividad.'],
    q: '¿Qué es el ají?', o: ['una salsa picante', 'un postre', 'una bebida'],
    why: ['Avec du piment, de la coriandre et de l\'oignon. Attention à la première cuillère !',
      'Lleva ají picante, cilantro y cebolla. ¡Cuidado con la primera cucharada!']},
  // 48
  {titre: 'Dos apellidos',
    texte: ['En Colombie, on porte deux noms de famille. Traditionnellement, on prend le premier du père, puis le premier de la mère. On ne change pas de nom en se mariant. Autrefois, une femme mariée ajoutait souvent « de » et le nom de son mari, comme María Torres de Vargas. On l\'entend encore, mais c\'est devenu un peu vieillot.',
      'En Colombia se llevan dos apellidos. Tradicionalmente, se toma el primero del papá y luego el primero de la mamá. Y no hay que cambiar de apellido al casarse. Antes, muchas mujeres casadas agregaban «de» y el apellido del esposo, como María Torres de Vargas. Todavía se oye, pero ya suena un poco anticuado.'],
    q: 'Sofía es hija de Luis Rojas Díaz y de Ana Gómez Ruiz. ¿Cómo se llama?', o: ['Sofía Rojas Gómez', 'Sofía Díaz Ruiz', 'Sofía Ana Luis'],
    why: ['Depuis peu, les parents peuvent choisir l\'ordre des deux noms.',
      'Desde hace poco, los papás pueden escoger el orden de los dos apellidos.']},
  // 49
  {titre: 'El Día de las Velitas',
    texte: ['Le soir du 7 décembre, les trottoirs s\'illuminent. Devant chaque maison, on allume des bougies et des lanternes de papier coloré. C\'est au départ une fête catholique, la veille de l\'Immaculée Conception, et ces lumières honorent la Vierge Marie. La tradition remonte à 1854, quand le pape a officialisé cette croyance. Aujourd\'hui, croyants ou non, on se retrouve en famille et entre voisins, et chacun fait un vœu en allumant sa bougie. Pour les Colombiens, Noël commence ce soir-là.',
      'La noche del 7 de diciembre, los andenes se llenan de luz. Frente a cada casa se encienden velas y faroles de papel de colores. En su origen es una fiesta católica, la víspera de la Inmaculada Concepción, y esas luces honran a la Virgen María. La tradición viene de 1854, cuando el papa hizo oficial esa creencia. Hoy, creyentes o no, todos se reúnen en familia y con los vecinos, y cada uno pide un deseo al encender su vela. Para los colombianos, la Navidad empieza esa noche.'],
    q: 'En Colombia, el 8 de diciembre es…', o: ['un día festivo', 'el último día del año', 'el Día de la Madre'],
    why: ['Presque personne ne travaille le lendemain, on peut donc veiller tard autour des bougies.',
      'Al día siguiente casi nadie trabaja, así que uno se puede quedar hasta tarde alrededor de las velas.']},
  // 50
  {titre: 'Los alumbrados',
    texte: ['En décembre, toute la Colombie s\'illumine. Les plus célèbres décorations sont celles de Medellín, une tradition qui remonte à 1967. Des millions de petites lumières et des milliers de figures faites à la main brillent dans la ville, souvent au bord de la rivière. Mais Medellín n\'est pas la seule. Bogotá et Cali ont aussi leurs alumbrados, et dans le Boyacá, le petit village de Corrales attire des visiteurs de loin. Dans beaucoup de quartiers, les voisins décorent leur rue ensemble.',
      'En diciembre, toda Colombia se ilumina. Los alumbrados más famosos son los de Medellín, una tradición que viene de 1967. Millones de lucecitas y miles de figuras hechas a mano brillan en la ciudad, muchas veces a la orilla del río. Pero Medellín no es la única. Bogotá y Cali también tienen sus alumbrados, y en Boyacá, el pueblito de Corrales atrae a visitantes de lejos. En muchos barrios, los vecinos decoran la cuadra juntos.'],
    q: 'En Colombia, ¿qué es un bombillo?', o: ['lo que da luz en una lámpara', 'un dulce de chocolate', 'un bombero joven'],
    why: ['Une ampoule ! En Espagne, on dit plutôt « una bombilla ».',
      'En España se dice más bien «una bombilla».']},
  // 51
  {titre: 'La novena de aguinaldos',
    texte: ['Du 16 au 24 décembre, les familles se retrouvent chaque soir pour prier, chanter des villancicos et manger ensemble. Sur la table, il y a presque toujours de la natilla, une crème épaisse à la cannelle.',
      'Del 16 al 24 de diciembre, las familias se reúnen cada noche para rezar, cantar villancicos y comer juntas. En la mesa casi siempre hay natilla, un postre espeso con canela.'],
    q: '¿Con qué se acompaña la natilla en Navidad?', o: ['con buñuelos', 'con ajiaco', 'con patacones'],
    why: ['Le buñuelo est une boule de pâte au fromage, frite et mangée bien chaude.',
      'El buñuelo es una bola de masa con queso, frita, que se come bien caliente.']},
  // 52
  {titre: 'Doce uvas y una maleta',
    texte: ['Le 31 décembre à minuit, on mange douze raisins, un par vœu. Puis certains sortent en courant faire le tour du pâté de maisons, une valise à la main.',
      'El 31 de diciembre, a medianoche, se comen doce uvas, una por cada deseo. Después, algunos salen corriendo a darle la vuelta a la manzana con una maleta en la mano.'],
    q: '¿Por qué salen con una maleta?', o: ['para viajar en el año nuevo', 'para buscar trabajo', 'para vender ropa'],
    why: ['Et l\'on porte quelque chose de jaune, pour la chance. ¡Feliz año!',
      'Y se lleva puesto algo amarillo, para la buena suerte. ¡Feliz año!']},
  // 53 : seulement les années de 53 semaines (2029, 2035…)
  {titre: '¿Y vos?',
    texte: ['À Medellín et à Cali, on entend souvent « vos » à la place de « tú ». Le verbe change un peu, car on dit « vos sos » au lieu de « tú eres » et « vos tenés » au lieu de « tú tienes ». On l\'emploie entre amis ou en famille, et beaucoup de gens y sont très attachés, car il fait partie de l\'identité de leur région.',
      'En Medellín y en Cali se oye mucho «vos» en lugar de «tú». El verbo cambia un poco, pues se dice «vos sos» en vez de «tú eres» y «vos tenés» en vez de «tú tienes». Se usa entre amigos o en familia, y mucha gente le tiene un gran cariño, porque es parte de la identidad de su región.'],
    q: '¿Cómo se dice «tú quieres» con «vos»?', o: ['vos querés', 'vos quiere', 'vos quiero'],
    why: ['L\'accent tombe sur la fin, comme dans « vos hablás » ou « vos vivís ». Les Argentins parlent ainsi, eux aussi.',
      'El acento va al final, como en «vos hablás» o «vos vivís». Los argentinos también hablan así.']}
];

// --- La semaine de chaque anecdote ---
const JOUR = 24 * 3600e3;
const jour = (a, m, j) => Date.UTC(a, m - 1, j);
// Le n-ième jour de la semaine d'un mois (0 : dimanche, 6 : samedi)
const nieme = (a, m, n, j) => jour(a, m, 1 + (j - new Date(jour(a, m, 1)).getUTCDay() + 7) % 7 + 7 * (n - 1));
// Dimanche de Pâques (calcul grégorien de Meeus)
function paques(a){
  const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((8 * c + 13) / 25);
  const h = (19 * b + c - e - g + 15) % 30, i = Math.floor(d / 4), k = d % 4, l = (32 + 2 * f + 2 * i - h - k) % 7, m = Math.floor((b + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return jour(a, Math.floor(n / 31), n % 31 + 1);
}
// Numéro de l'anecdote et son jour dans l'année. En cas de rencontre, la première de la liste garde sa semaine, l'autre prend la plus proche
const FETES = [
  [52, a => jour(a, 12, 31)], [51, a => jour(a, 12, 22)], [49, a => jour(a, 12, 7)], [45, a => jour(a, 11, 11)], [44, a => jour(a, 10, 31)],
  [38, a => nieme(a, 9, 3, 6)], [29, a => jour(a, 7, 20)], [19, a => nieme(a, 5, 2, 0)], [10, a => jour(a, 3, 6)], [1, a => jour(a, 1, 6)],
  [13, a => paques(a) - 2 * JOUR], [14, a => paques(a) - 9 * JOUR], [8, a => paques(a) - 50 * JOUR],
  [17, a => jour(a, 4, 29)], [16, a => jour(a, 4, 22)], [26, a => jour(a, 6, 29)], [31, a => jour(a, 8, 5)], [33, a => jour(a, 8, 17)], [35, a => jour(a, 9, 1)], [50, a => jour(a, 12, 14)]
];
// Semaines de l'année a : celles dont le lundi est dans l'année (52, ou 53 certaines années). Renvoie le premier lundi et le numéro de l'anecdote de chaque semaine
export function ordreSemanas(a){
  const lundi = nieme(a, 1, 1, 1), n = Math.floor((jour(a, 12, 31) - lundi) / (7 * JOUR)) + 1, ordre = Array(n).fill(0);
  for(const [num, quand] of FETES){
    const s = Math.floor((quand(a) - lundi) / (7 * JOUR));
    for(let d = 0; d < n; d++){
      const libre = [s + d, s - d].find(x => ordre[x] === 0);
      if(libre !== undefined){ ordre[libre] = num; break; }
    }
  }
  const reste = SEMANAS.slice(0, 52).map((_, i) => i + 1).filter(x => !ordre.includes(x));
  // Une 53e semaine : l'anecdote en plus, en novembre
  if(n === 53) reste.splice(-3, 0, 53);
  return {lundi, ordre: ordre.map(x => x || reste.shift())};
}
