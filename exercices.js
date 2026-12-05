// Moteur d'exercices : QCM et texte à trous, sans dépendance.
// Pour ajouter un exercice : une entrée dans EXOS, et un <div class="card ex" data-exo="cle"> dans la page.
{
const EXOS = {
  present: [
    {t:'qcm', q:'Yo <em>___</em> español los martes.', fr:'Je parle espagnol le mardi.', o:['hablo','hablas','habla','hablamos'], a:'hablo', why:'Verbe en -ar : yo → -o.'},
    {t:'qcm', q:'Nosotros <em>___</em> en Bogotá.', fr:'Nous vivons à Bogotá.', o:['vive','vivimos','vivís','viven'], a:'vivimos', why:'Verbe en -ir : nosotros → -imos.'},
    {t:'fill', q:'Ella <em>___</em> (tener) dos hermanos.', fr:'Elle a deux frères.', a:'tiene', why:'Tener diphtongue : e → ie (tengo, tienes, tiene…).'},
    {t:'qcm', q:'¿Tú <em>___</em> café o té?', fr:'Tu bois du café ou du thé ?', o:['bebo','bebe','bebes','beben'], a:'bebes', why:'Verbe en -er : tú → -es.'},
    {t:'fill', q:'Yo no <em>___</em> (saber) la respuesta.', fr:'Je ne connais pas la réponse.', a:'sé', why:'Saber est irrégulier à la 1re personne : yo sé, avec un accent.'},
    {t:'fill', q:'Ellos <em>___</em> (poder) venir mañana.', fr:'Ils peuvent venir demain.', a:'pueden', why:'Poder diphtongue : o → ue (puedo, puedes, pueden…).'}
  ],
  perfecto: [
    {t:'qcm', q:'Esta mañana yo <em>___</em> un café.', fr:"Ce matin, j'ai bu un café.", o:['he tomado','ha tomado','hemos tomado','han tomado'], a:'he tomado', why:'Haber au présent (yo he) + participe passé : -ar → -ado.'},
    {t:'fill', q:'Hoy nosotros <em>___</em> (comer) en casa.', fr:"Aujourd'hui, nous avons mangé à la maison.", a:'hemos comido', why:'Nosotros hemos + participe : -er → -ido.'},
    {t:'qcm', q:'¿Tú <em>___</em> alguna vez a Colombia?', fr:'Es-tu déjà allé en Colombie ?', o:['he ido','has ido','ha ido','han ido'], a:'has ido', why:"Tú has + ido. En espagnol, l'auxiliaire est toujours haber, même pour « aller »."},
    {t:'fill', q:'Ellos todavía no <em>___</em> (hacer) los deberes.', fr:"Ils n'ont pas encore fait les devoirs.", a:'han hecho', why:'Participe irrégulier : hacer → hecho.'},
    {t:'qcm', q:'Mi hermana me <em>___</em> una carta.', fr:"Ma sœur m'a écrit une lettre.", o:['ha escribido','ha escrito','he escrito','ha escribiendo'], a:'ha escrito', why:'Participe irrégulier : escribir → escrito.'},
    {t:'fill', q:'¿Qué <em>___</em> (decir) usted?', fr:"Qu'avez-vous dit ?", a:'ha dicho', why:'Usted se conjugue comme él : ha. Et decir → dicho.'},
    {t:'qcm', q:'Yo nunca <em>___</em> el mar.', fr:"Je n'ai jamais vu la mer.", o:['he visto','he veído','ha visto','he vido'], a:'he visto', why:'Participe irrégulier : ver → visto.'},
    {t:'fill', q:'Vosotros <em>___</em> (abrir) la ventana.', fr:'Vous avez ouvert la fenêtre.', a:'habéis abierto', why:'Vosotros habéis, et abrir → abierto.'}
  ],
  indefinido: [
    {t:'qcm', q:'Ayer yo <em>___</em> con mi madre.', fr:"Hier, j'ai parlé avec ma mère.", o:['hablé','habló','hablo','hablaba'], a:'hablé', why:"Verbe en -ar : yo → -é, avec un accent. Sans accent, « hablo » est le présent."},
    {t:'qcm', q:'Él <em>___</em> a las ocho.', fr:'Il est arrivé à huit heures.', o:['llegué','llegó','llega','llegaste'], a:'llegó', why:'Verbe en -ar : él → -ó, avec un accent.'},
    {t:'fill', q:'Nosotros <em>___</em> (vivir) en Medellín en 2020.', fr:'Nous avons vécu à Medellín en 2020.', a:'vivimos', why:"Avec -ar et -ir, nosotros est identique au présent : c'est « en 2020 » qui indique le passé."},
    {t:'fill', q:'¿Tú <em>___</em> (comer) arepas en Colombia?', fr:'Tu as mangé des arepas en Colombie ?', a:'comiste', why:'Verbes en -er et -ir : tú → -iste.'},
    {t:'qcm', q:'El año pasado ellos <em>___</em> a Cartagena.', fr:"L'année dernière, ils sont allés à Carthagène.", o:['fueron','fuimos','iban','van'], a:'fueron', why:'Ir (et ser) : fui, fuiste, fue, fuimos, fuisteis, fueron.'},
    {t:'fill', q:'Yo <em>___</em> (tener) un problema con el carro.', fr:"J'ai eu un problème avec la voiture.", a:'tuve', why:'Tener → radical tuv- : tuve, tuviste, tuvo… sans accent.'},
    {t:'qcm', q:'Anoche ella <em>___</em> la cena.', fr:'Hier soir, elle a préparé le dîner.', o:['hizo','hació','hice','hacía'], a:'hizo', why:'Hacer → radical hic- ; à la 3e personne, le c devient z : hizo.'},
    {t:'fill', q:'Yo <em>___</em> (estar) en Bogotá la semana pasada.', fr:"J'étais à Bogotá la semaine dernière.", a:'estuve', why:'Estar → radical estuv- : estuve, estuviste, estuvo…'}
  ],
  imperfecto: [
    {t:'qcm', q:'Cuando era niño, yo <em>___</em> al fútbol.', fr:'Quand j\'étais enfant, je jouais au foot.', o:['jugaba','jugué','juego','jugaría'], a:'jugaba', why:'Habitude dans le passé : imparfait. Verbe en -ar → -aba.'},
    {t:'qcm', q:'Mis abuelos <em>___</em> en el campo.', fr:'Mes grands-parents vivaient à la campagne.', o:['vivían','vivieron','viven','vivirán'], a:'vivían', why:'Verbes en -er et -ir : -ía, -ías, -ía, -íamos, -íais, -ían.'},
    {t:'fill', q:'Antes nosotros <em>___</em> (comer) a las siete.', fr:'Avant, nous mangions à sept heures.', a:'comíamos', why:'Nosotros → -íamos, avec un accent sur le í.'},
    {t:'fill', q:'¿Qué hora <em>___</em> (ser)?', fr:'Quelle heure était-il ?', a:'era', why:"Ser est irrégulier à l'imparfait : era, eras, era, éramos, erais, eran."},
    {t:'qcm', q:'Tú siempre <em>___</em> a la playa en verano.', fr:"Tu allais toujours à la plage en été.", o:['ibas','ías','fuiste','iba'], a:'ibas', why:'Ir est irrégulier : iba, ibas, iba, íbamos, ibais, iban.'},
    {t:'fill', q:'Yo <em>___</em> (ver) la tele todos los días.', fr:'Je regardais la télé tous les jours.', a:'veía', why:'Ver garde son e : veía, veías, veía…'},
    {t:'qcm', q:'La casa <em>___</em> grande y bonita.', fr:'La maison était grande et jolie.', o:['era','fue','es','estuvo'], a:'era', why:'Description dans le passé : imparfait.'},
    {t:'fill', q:'Nosotros <em>___</em> (estar) muy cansados.', fr:'Nous étions très fatigués.', a:'estábamos', why:'Verbe en -ar : nosotros → -ábamos, avec un accent.'}
  ],
  futuro: [
    {t:'qcm', q:'Mañana yo <em>___</em> a mi abuela.', fr:"Demain, j'appellerai ma grand-mère.", o:['llamaré','llamaría','llamo','llamé'], a:'llamaré', why:"Futur = infinitif + -é, -ás, -á, -emos, -éis, -án."},
    {t:'qcm', q:'El próximo año ellos <em>___</em> en Colombia.', fr:"L'année prochaine, ils vivront en Colombie.", o:['vivirán','vivieron','viven','vivirían'], a:'vivirán', why:'Ellos → infinitif + -án.'},
    {t:'fill', q:'Nosotros <em>___</em> (viajar) en julio.', fr:'Nous voyagerons en juillet.', a:'viajaremos', why:"Nosotros → infinitif + -emos, sans accent."},
    {t:'fill', q:'¿Tú <em>___</em> (venir) a la fiesta?', fr:'Tu viendras à la fête ?', a:'vendrás', why:'Venir → radical vendr- : vendré, vendrás…'},
    {t:'qcm', q:'Yo no <em>___</em> hacerlo.', fr:'Je ne pourrai pas le faire.', o:['podré','poderé','pudré','podría'], a:'podré', why:'Poder perd son e : podr- → podré.'},
    {t:'fill', q:'Ella <em>___</em> (tener) treinta años en mayo.', fr:'Elle aura trente ans en mai.', a:'tendrá', why:'Tener → radical tendr- : tendré, tendrás, tendrá…'},
    {t:'qcm', q:'¿Qué <em>___</em> vosotros el sábado?', fr:'Que ferez-vous samedi ?', o:['haréis','haceréis','haríais','hicisteis'], a:'haréis', why:'Hacer → radical har- : haré, harás, hará…'},
    {t:'fill', q:'Yo te lo <em>___</em> (decir) mañana.', fr:'Je te le dirai demain.', a:'diré', why:'Decir → radical dir- : diré, dirás, dirá…'}
  ],
  gustar: [
    {t:'qcm', q:'A mí <em>___</em> el café.', fr:"J'aime le café.", o:['me gusta','me gustan','gusto','me gusto'], a:'me gusta', why:'Ce qui plaît est le sujet : « el café », singulier → gusta.'},
    {t:'qcm', q:'A mí <em>___</em> los perros.', fr:"J'aime les chiens.", o:['me gusta','me gustan'], a:'me gustan', why:'« Los perros » est pluriel → gustan.'},
    {t:'qcm', q:'¿A ti <em>___</em> bailar?', fr:'Tu aimes danser ?', o:['te gusta','te gustan','gustas','le gusta'], a:'te gusta', why:'Devant un infinitif, toujours gusta au singulier.'},
    {t:'qcm', q:'A mi madre <em>___</em> las flores.', fr:'Ma mère aime les fleurs.', o:['le gustan','me gustan','la gustan','le gusta'], a:'le gustan', why:'Pour elle ou lui : le. « Las flores » est pluriel → gustan.'},
    {t:'fill', q:'A nosotros <em>___</em> (gustar) la música colombiana.', fr:'Nous aimons la musique colombienne.', a:'nos gusta', why:'Nosotros → nos ; « la música » est singulier → gusta.'},
    {t:'fill', q:'A ellos no <em>___</em> (gustar) las verduras.', fr:"Ils n'aiment pas les légumes.", a:'les gustan', why:'Ellos → les ; « las verduras » est pluriel → gustan.'},
    {t:'qcm', q:'A Juan y a mí <em>___</em> viajar.', fr:'Juan et moi aimons voyager.', o:['nos gusta','les gusta','nos gustan','me gusta'], a:'nos gusta', why:'« Juan y yo » = nosotros → nos. Infinitif → gusta.'},
    {t:'qcm', q:'¿A usted <em>___</em> el pescado?', fr:'Vous aimez le poisson ?', o:['le gusta','te gusta','se gusta','le gustan'], a:'le gusta', why:'Usted se traite comme él / ella : le.'}
  ],
  hayestar: [
    {t:'qcm', q:'En mi barrio <em>___</em> un parque.', fr:'Dans mon quartier, il y a un parc.', o:['hay','está'], a:'hay', why:"On annonce l'existence de quelque chose (un, una, des…) : hay."},
    {t:'qcm', q:'El parque <em>___</em> cerca de mi casa.', fr:'Le parc est près de chez moi.', o:['hay','está'], a:'está', why:'On situe une chose précise (el, la, mi…) : estar.'},
    {t:'qcm', q:'¿Dónde <em>___</em> las llaves?', fr:'Où sont les clés ?', o:['hay','están'], a:'están', why:'Les clés sont connues (las) : estar, au pluriel.'},
    {t:'qcm', q:'<em>___</em> muchos turistas en Cartagena.', fr:'Il y a beaucoup de touristes à Carthagène.', o:['Hay','Están'], a:'Hay', why:'Avec une quantité (muchos, dos, algunos…) : hay, toujours invariable.'},
    {t:'qcm', q:'¿<em>___</em> un banco por aquí?', fr:'Y a-t-il une banque par ici ?', o:['Hay','Está'], a:'Hay', why:'« Un banco », une banque quelconque : hay.'},
    {t:'qcm', q:'Mis padres <em>___</em> en casa.', fr:'Mes parents sont à la maison.', o:['hay','están'], a:'están', why:'On dit où sont des personnes précises : estar.'},
    {t:'qcm', q:'En la nevera no <em>___</em> leche.', fr:"Il n'y a pas de lait dans le frigo.", o:['hay','está'], a:'hay', why:'Nom sans article : hay.'},
    {t:'qcm', q:'La farmacia <em>___</em> en la esquina.', fr:'La pharmacie est au coin de la rue.', o:['hay','está'], a:'está', why:'« La farmacia », un lieu précis : estar.'}
  ],
  porpara: [
    {t:'qcm', q:'Este regalo es <em>___</em> ti.', fr:'Ce cadeau est pour toi.', o:['por','para'], a:'para', why:'Destinataire : para.'},
    {t:'qcm', q:'Gracias <em>___</em> tu ayuda.', fr:'Merci pour ton aide.', o:['por','para'], a:'por', why:'Cause, raison : por. On dit toujours « gracias por ».'},
    {t:'qcm', q:'Estudio español <em>___</em> viajar a Colombia.', fr:"J'étudie l'espagnol pour voyager en Colombie.", o:['por','para'], a:'para', why:'But, objectif (pour + infinitif) : para.'},
    {t:'qcm', q:'Caminamos <em>___</em> el parque.', fr:'Nous nous promenons dans le parc.', o:['por','para'], a:'por', why:'Mouvement à travers un lieu : por.'},
    {t:'qcm', q:'Mañana salgo <em>___</em> Bogotá.', fr:'Demain, je pars pour Bogotá.', o:['por','para'], a:'para', why:'Destination : para.'},
    {t:'qcm', q:'Te llamo <em>___</em> teléfono.', fr:"Je t'appelle par téléphone.", o:['por','para'], a:'por', why:'Moyen : por.'},
    {t:'qcm', q:'Necesito el informe <em>___</em> el lunes.', fr:"J'ai besoin du rapport pour lundi.", o:['por','para'], a:'para', why:'Échéance, date limite : para.'},
    {t:'qcm', q:'Pagué cincuenta mil pesos <em>___</em> los zapatos.', fr:"J'ai payé cinquante mille pesos pour les chaussures.", o:['por','para'], a:'por', why:'Échange, prix : por.'}
  ],
  tonica: [
    {t:'qcm', q:'¿Dónde está el acento en <em>«casa»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['CA-sa','ca-SA'], a:'CA-sa', why:"Le mot finit par une voyelle : l'accent tombe sur l'avant-dernière syllabe."},
    {t:'qcm', q:'¿Dónde está el acento en <em>«hablar»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['HA-blar','ha-BLAR'], a:'ha-BLAR', why:"Le mot finit par une consonne (sauf n ou s) : l'accent tombe sur la dernière syllabe."},
    {t:'qcm', q:'¿Dónde está el acento en <em>«examen»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['E-xa-men','e-XA-men','e-xa-MEN'], a:'e-XA-men', why:"Le mot finit par n : l'accent tombe sur l'avant-dernière syllabe. Attention, un francophone a tendance à appuyer sur la fin."},
    {t:'qcm', q:'¿Dónde está el acento en <em>«café»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['CA-fé','ca-FÉ'], a:'ca-FÉ', why:"L'accent écrit montre toujours la syllabe accentuée."},
    {t:'qcm', q:'¿Dónde está el acento en <em>«reloj»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['RE-loj','re-LOJ'], a:'re-LOJ', why:"Le mot finit par j, une consonne : l'accent tombe sur la dernière syllabe."},
    {t:'qcm', q:'¿Dónde está el acento en <em>«lápiz»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['LÁ-piz','lá-PIZ'], a:'LÁ-piz', why:"Sans accent écrit, on appuierait sur la fin (le mot finit par z). L'accent écrit sur le á change la règle."},
    {t:'qcm', q:'¿Dónde está el acento en <em>«música»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['MÚ-si-ca','mú-SI-ca','mú-si-CA'], a:'MÚ-si-ca', why:"Accent sur l'antépénultième syllabe : dans ce cas, il est toujours écrit."},
    {t:'qcm', q:'¿Dónde está el acento en <em>«ciudad»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['CIU-dad','ciu-DAD'], a:'ciu-DAD', why:"Le mot finit par d, une consonne : l'accent tombe sur la dernière syllabe."}
  ],
  erre: [
    {t:'qcm', q:'Complétez : <em>«pe_o»</em>', fr:'Le chien.', say:'perro', o:['r','rr'], a:'rr', why:"Perro : rr entre deux voyelles se roule fort, plusieurs battements de langue."},
    {t:'qcm', q:'Complétez : <em>«pe_o»</em>', fr:'Mais.', say:'pero', o:['r','rr'], a:'r', why:"Pero : un seul r entre deux voyelles, la langue tape une seule fois, comme un d rapide."},
    {t:'qcm', q:'Complétez : <em>«_osa»</em>', fr:'La rose.', say:'rosa', o:['r','rr'], a:'r', why:"Au début d'un mot, on écrit un seul r, mais il se roule fort comme rr."},
    {t:'qcm', q:'Complétez : <em>«ca_o»</em>', fr:'Cher.', say:'caro', o:['r','rr'], a:'r', why:'Caro : r doux entre deux voyelles.'},
    {t:'qcm', q:'Complétez : <em>«ca_o»</em>', fr:'La voiture (en Colombie).', say:'carro', o:['r','rr'], a:'rr', why:"Carro : rr roulé. Entre caro et carro, seul le r change le sens !"},
    {t:'qcm', q:'Complétez : <em>«tie_a»</em>', fr:'La terre.', say:'tierra', o:['r','rr'], a:'rr', why:'Tierra : rr roulé entre deux voyelles.'},
    {t:'qcm', q:'Complétez : <em>«pe_a»</em>', fr:'La poire.', say:'pera', o:['r','rr'], a:'r', why:'Pera : r doux, un seul battement.'},
    {t:'qcm', q:'Complétez : <em>«En_ique»</em>', fr:'Henri.', say:'Enrique', o:['r','rr'], a:'r', why:"Après n, l ou s, on écrit un seul r, mais il se roule fort."}
  ],
  familia: [
    {t:'qcm', q:'La madre de mi madre es mi <em>___</em>.', fr:'La mère de ma mère est ma grand-mère.', o:['abuela','tía','hermana','prima'], a:'abuela', why:'El abuelo, la abuela : les grands-parents, los abuelos.'},
    {t:'qcm', q:'El hermano de mi padre es mi <em>___</em>.', fr:'Le frère de mon père est mon oncle.', o:['tío','primo','abuelo','sobrino'], a:'tío', why:'El tío, la tía : l\'oncle, la tante.'},
    {t:'qcm', q:'La hija de mi tío es mi <em>___</em>.', fr:'La fille de mon oncle est ma cousine.', o:['prima','sobrina','tía','nieta'], a:'prima', why:'El primo, la prima : le cousin, la cousine.'},
    {t:'qcm', q:'El hijo de mi hermana es mi <em>___</em>.', fr:'Le fils de ma sœur est mon neveu.', o:['sobrino','primo','nieto','tío'], a:'sobrino', why:'El sobrino, la sobrina : le neveu, la nièce.'},
    {t:'fill', q:'El padre de mi padre es mi <em>___</em>.', fr:'Le père de mon père est mon grand-père.', a:'abuelo', why:'El abuelo : le grand-père.'},
    {t:'fill', q:'La hija de mi hijo es mi <em>___</em>.', fr:'La fille de mon fils est ma petite-fille.', a:'nieta', why:'El nieto, la nieta : le petit-fils, la petite-fille.'},
    {t:'qcm', q:'Los padres de mi esposo son mis <em>___</em>.', fr:'Les parents de mon mari sont mes beaux-parents.', o:['suegros','abuelos','tíos','cuñados'], a:'suegros', why:'El suegro, la suegra : le beau-père, la belle-mère.'},
    {t:'qcm', q:'El esposo de mi hermana es mi <em>___</em>.', fr:'Le mari de ma sœur est mon beau-frère.', o:['cuñado','suegro','primo','sobrino'], a:'cuñado', why:'El cuñado, la cuñada : le beau-frère, la belle-sœur.'}
  ],
  serestar: [
    {t:'qcm', q:'Mi madre <em>___</em> colombiana.', fr:'Ma mère est colombienne.', o:['es','está'], a:'es', why:'Origine et nationalité : ser.'},
    {t:'qcm', q:'Hoy <em>___</em> muy cansado.', fr:"Aujourd'hui je suis très fatigué.", o:['soy','estoy'], a:'estoy', why:'État passager : estar.'},
    {t:'qcm', q:'Cartagena <em>___</em> en la costa.', fr:'Carthagène est sur la côte.', o:['es','está'], a:'está', why:"Localisation d'un lieu ou d'un objet : estar."},
    {t:'qcm', q:'La clase <em>___</em> a las seis.', fr:'Le cours est à six heures.', o:['es','está'], a:'es', why:"L'heure et le moment d'un événement : ser."},
    {t:'qcm', q:'Nosotros <em>___</em> profesores.', fr:'Nous sommes professeurs.', o:['somos','estamos'], a:'somos', why:'Profession : ser.'},
    {t:'qcm', q:'La sopa <em>___</em> fría.', fr:'La soupe est froide.', o:['es','está'], a:'está', why:"Ici c'est un état (elle a refroidi) : estar."}
  ],
  silabas: [
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«sol»</em>?', fr:'Combien de syllabes dans « sol » ?', o:['1','2','3','4'], a:'1', why:'sol : une seule syllabe.'},
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«mesa»</em>?', fr:'Combien de syllabes dans « mesa » ?', o:['1','2','3','4'], a:'2', why:'me-sa : deux syllabes.'},
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«ventana»</em>?', fr:'Combien de syllabes dans « ventana » ?', o:['1','2','3','4'], a:'3', why:'ven-ta-na : trois syllabes.'},
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«mariposa»</em>?', fr:'Combien de syllabes dans « mariposa » ?', o:['2','3','4','5'], a:'4', why:'ma-ri-po-sa : quatre syllabes.'},
    {t:'fill', q:'Separa <em>«libro»</em> en sílabas.', fr:'Écrivez les syllabes séparées par des tirets.', a:'li-bro', why:'li-bro : la consonne + r reste groupée (br).'},
    {t:'fill', q:'Separa <em>«naranja»</em> en sílabas.', fr:'Écrivez les syllabes séparées par des tirets.', a:'na-ran-ja', why:'na-ran-ja : une voyelle au cœur de chaque syllabe.'}
  ],
  // ——— Niveau avancé (B1 à C1) : conjugacion-avanzada.html ———
  subjpres: [
    {t:'qcm', q:'Quiero que tú <em>___</em> conmigo.', fr:'Je veux que tu viennes avec moi.', o:['vienes','vengas','vendrás','venías'], a:'vengas', why:'Querer que + subjonctif. Venir → yo vengo → que tú vengas.'},
    {t:'fill', q:'Ojalá que mañana no <em>___</em> (llover).', fr:"Pourvu qu'il ne pleuve pas demain.", a:'llueva', why:'Ojalá est toujours suivi du subjonctif. Llover diphtongue : llueva.'},
    {t:'fill', q:'Es importante que ustedes <em>___</em> (llegar) a tiempo.', fr:"Il est important que vous arriviez à l'heure.", a:'lleguen', why:'Verbe en -ar → terminaisons en -e. Le g devient gu devant e : lleguen.'},
    {t:'qcm', q:'Te llamo cuando <em>___</em> a la casa.', fr:"Je t'appelle quand j'arrive à la maison.", o:['llego','llegaré','llegue','llegué'], a:'llegue', why:'Cuando + action à venir → subjonctif : « cuando llegue », et non le futur comme en français.'},
    {t:'fill', q:'No creo que él <em>___</em> (tener) razón.', fr:"Je ne crois pas qu'il ait raison.", a:'tenga', why:'No creo que + subjonctif. Tener → yo tengo → que él tenga.'},
    {t:'fill', q:'Espero que ustedes <em>___</em> (ser) muy felices.', fr:'J\'espère que vous serez très heureux.', a:'sean', why:'Esperar que + subjonctif. Ser est irrégulier : sea, seas, sea, seamos, sean.'},
    {t:'qcm', q:'Busco un apartamento que <em>___</em> cerca del centro.', fr:'Je cherche un appartement qui soit près du centre.', o:['está','estaba','esté','estará'], a:'esté', why:"On cherche un appartement qu'on ne connaît pas encore : subjonctif. Estar → esté, avec un accent."},
    {t:'fill', q:'Mi mamá me pide que <em>___</em> (hacer) la tarea.', fr:'Ma mère me demande de faire mes devoirs.', a:'haga', why:'Pedir que + subjonctif. Hacer → yo hago → que yo haga. « La tarea » : les devoirs, en Colombie.'}
  ],
  subjimp: [
    {t:'qcm', q:'Si yo <em>___</em> rico, viajaría por toda Colombia.', fr:'Si j\'étais riche, je voyagerais dans toute la Colombie.', o:['soy','era','sería','fuera'], a:'fuera', why:'Si + hypothèse irréelle → subjonctif imparfait (fuera), puis conditionnel (viajaría).'},
    {t:'fill', q:'Me pidió que le <em>___</em> (ayudar).', fr:"Il m'a demandé de l'aider.", a:'ayudara', alt:['ayudase'], why:'Pedir au passé → subjonctif imparfait : ayudara. La forme ayudase existe aussi, plus rare en Colombie.'},
    {t:'fill', q:'Quería que nosotros <em>___</em> (venir) temprano.', fr:'Il voulait que nous venions tôt.', a:'viniéramos', alt:['viniésemos'], why:'On part du passé simple (vinieron → vinie-) et on ajoute -ramos. Accent avec nosotros : viniéramos.'},
    {t:'qcm', q:'Ojalá <em>___</em> tiempo para verte.', fr:'Si seulement j\'avais le temps de te voir.', o:['tengo','tuviera','tenga','tendría'], a:'tuviera', why:'Ojalá + subjonctif imparfait : un souhait peu probable. Tener → tuvieron → tuviera.'},
    {t:'fill', q:'Me sorprendió que ellos no <em>___</em> (decir) nada.', fr:"Ça m'a surpris qu'ils ne disent rien.", a:'dijeran', alt:['dijesen'], why:'Decir → dijeron → dijeran, sans i après le j.'},
    {t:'qcm', q:'Habla como si lo <em>___</em> todo.', fr:"Il parle comme s'il savait tout.", o:['sabe','sabía','supiera','sabría'], a:'supiera', why:'Como si est toujours suivi du subjonctif imparfait. Saber → supieron → supiera.'},
    {t:'fill', q:'Era necesario que tú <em>___</em> (ir) al médico.', fr:'Il fallait que tu ailles chez le médecin.', a:'fueras', alt:['fueses'], why:'Ir et ser ont la même forme : fuera, fueras, fuera… (de fueron).'},
    {t:'fill', q:'Te lo expliqué para que lo <em>___</em> (entender).', fr:'Je te l\'ai expliqué pour que tu le comprennes.', a:'entendieras', alt:['entendieses'], why:'Para que + subjonctif ; au passé, subjonctif imparfait. Entender → entendieron → entendieras.'}
  ],
  condicional: [
    {t:'qcm', q:'¿<em>___</em> pasarme la sal, por favor?', fr:'Pourriez-vous me passer le sel, s\'il vous plaît ?', o:['Podré','Podría','Pudo','Pueda'], a:'Podría', why:'Le conditionnel rend une demande plus polie. Poder → radical podr- : podría.'},
    {t:'fill', q:'Yo en tu lugar no <em>___</em> (decir) nada.', fr:'À ta place, je ne dirais rien.', a:'diría', why:'Decir → radical dir- : diría, dirías… avec un accent sur le í.'},
    {t:'fill', q:'Nos <em>___</em> (gustar) conocer Cartagena.', fr:'Nous aimerions connaître Carthagène.', a:'gustaría', why:'Gustar au conditionnel : me gustaría, nos gustaría…'},
    {t:'qcm', q:'Si tuviera tiempo, <em>___</em> a bailar salsa.', fr:"Si j'avais le temps, j'apprendrais à danser la salsa.", o:['aprendo','aprendería','aprendiera','aprenderé'], a:'aprendería', why:'Si + subjonctif imparfait, puis conditionnel dans la principale.'},
    {t:'fill', q:'¿Qué <em>___</em> (hacer) tú con un millón de pesos?', fr:'Que ferais-tu avec un million de pesos ?', a:'harías', why:'Hacer → radical har- : haría, harías…'},
    {t:'fill', q:'Ellos me dijeron que <em>___</em> (venir) el sábado.', fr:"Ils m'ont dit qu'ils viendraient samedi.", a:'vendrían', why:'Le futur dans le passé se dit au conditionnel. Venir → vendr- : vendrían.'},
    {t:'qcm', q:'Ustedes <em>___</em> salir más temprano.', fr:'Vous devriez partir plus tôt.', o:['debería','deberían','deberíamos','deberé'], a:'deberían', why:'Deber au conditionnel donne un conseil. Ustedes se conjugue comme ellos : deberían.'},
    {t:'fill', q:'Yo no <em>___</em> (saber) qué decirte.', fr:'Je ne saurais pas quoi te dire.', a:'sabría', why:'Saber → radical sabr- : sabría.'}
  ],
  compuestos: [
    {t:'qcm', q:'Cuando llegué, el tren ya <em>___</em>.', fr:"Quand je suis arrivé, le train était déjà parti.", o:['salió','ha salido','había salido','habría salido'], a:'había salido', why:"Plus-que-parfait : une action antérieure à une autre action passée. Haber à l'imparfait + participe."},
    {t:'fill', q:'Para el lunes, ya <em>___</em> (terminar, yo) el informe.', fr:"D'ici lundi, j'aurai déjà fini le rapport.", a:'habré terminado', why:'Futur antérieur : habré, habrás, habrá… + participe.'},
    {t:'fill', q:'Si me hubieras llamado, te <em>___</em> (ayudar, yo).', fr:"Si tu m'avais appelé, je t'aurais aidé.", a:'habría ayudado', alt:['hubiera ayudado','hubiese ayudado'], why:'Conditionnel passé : habría + participe. On entend aussi « hubiera ayudado », très courant en Colombie.'},
    {t:'qcm', q:'Si <em>___</em> antes, habríamos llegado a tiempo.', fr:"Si nous étions partis plus tôt, nous serions arrivés à l'heure.", o:['habíamos salido','hubiéramos salido','habríamos salido','saliéramos'], a:'hubiéramos salido', why:'Irréel du passé : si + subjonctif plus-que-parfait (hubiera + participe). Jamais de conditionnel après si.'},
    {t:'fill', q:'No sabía que ustedes ya <em>___</em> (ver) la película.', fr:'Je ne savais pas que vous aviez déjà vu le film.', a:'habían visto', why:'Plus-que-parfait : habían + participe irrégulier visto.'},
    {t:'qcm', q:'¿Dónde estará Juan? <em>___</em> el bus.', fr:'Où peut bien être Juan ? Il aura raté le bus.', o:['Había perdido','Habrá perdido','Haya perdido','Hubo perdido'], a:'Habrá perdido', why:'Le futur antérieur sert aussi à faire une supposition sur le passé : il a sans doute raté le bus.'},
    {t:'fill', q:'Ojalá <em>___</em> (estudiar, yo) más en el colegio.', fr:"Si seulement j'avais étudié davantage à l'école.", a:'hubiera estudiado', alt:['hubiese estudiado'], why:'Ojalá + subjonctif plus-que-parfait : un regret sur le passé.'},
    {t:'fill', q:'Le dije que ya <em>___</em> (hacer, yo) las compras.', fr:"Je lui ai dit que j'avais déjà fait les courses.", a:'había hecho', why:'Au discours rapporté, le passé composé devient plus-que-parfait. Hacer → hecho.'}
  ],

  // ——— Niveau avancé : gramatica-avanzada.html ———
  indsubj: [
    {t:'qcm', q:'Creo que ella <em>___</em> razón.', fr:"Je crois qu'elle a raison.", o:['tiene','tenga'], a:'tiene', why:'Creer que, à la forme affirmative → indicatif.'},
    {t:'qcm', q:'No creo que ella <em>___</em> razón.', fr:"Je ne crois pas qu'elle ait raison.", o:['tiene','tenga'], a:'tenga', why:'No creer que → subjonctif : le doute appelle le subjonctif.'},
    {t:'qcm', q:'Aunque <em>___</em>, vamos a salir.', fr:"Même s'il pleut, nous allons sortir.", o:['llueve','llueva'], a:'llueva', why:"Aunque + subjonctif : « même si », on ne sait pas encore s'il pleuvra."},
    {t:'qcm', q:'Aunque <em>___</em>, salimos a caminar.', fr:'Il pleuvait, et pourtant nous sommes sortis marcher.', o:['llovía','lloviera'], a:'llovía', why:'Aunque + indicatif : la pluie est un fait réel, et on est sorti malgré tout.'},
    {t:'qcm', q:'Es obvio que el español <em>___</em> útil.', fr:"Il est évident que l'espagnol est utile.", o:['es','sea'], a:'es', why:'Es obvio, es verdad, es cierto que → indicatif : on affirme une certitude.'},
    {t:'qcm', q:'Es posible que <em>___</em> tarde.', fr:"Il est possible que j'arrive en retard.", o:['llego','llegue'], a:'llegue', why:'Es posible, es probable que → subjonctif.'},
    {t:'qcm', q:'Cuando <em>___</em> pequeña, vivía en Cali.', fr:'Quand j\'étais petite, je vivais à Cali.', o:['era','fuera'], a:'era', why:'Cuando + passé réel → indicatif. Le subjonctif ne sert qu\'avec une action à venir.'},
    {t:'qcm', q:'Tengo una amiga que <em>___</em> chino.', fr:'J\'ai une amie qui parle chinois.', o:['habla','hable'], a:'habla', why:'Cette amie existe : indicatif. Comparez : « busco a alguien que hable chino » (une personne encore inconnue → subjonctif).'},
    {t:'qcm', q:'Llámame en cuanto <em>___</em> la noticia.', fr:'Appelle-moi dès que tu as la nouvelle.', o:['sabes','sepas'], a:'sepas', why:'En cuanto + action à venir → subjonctif. Saber → sepa, sepas…'},
    {t:'qcm', q:'Me alegra que <em>___</em> aquí.', fr:'Je suis content que tu sois là.', o:['estás','estés'], a:'estés', why:'Les sentiments (me alegra, me molesta, me sorprende que…) → subjonctif.'}
  ],
  si: [
    {t:'qcm', q:'Si <em>___</em> tiempo mañana, te llamo.', fr:"Si j'ai le temps demain, je t'appelle.", o:['tenga','tengo','tuviera','tendré'], a:'tengo', why:'Condition possible : si + présent de l\'indicatif. Jamais de futur ni de subjonctif présent après si.'},
    {t:'fill', q:'Si <em>___</em> (poder, yo), viviría en Medellín.', fr:'Si je pouvais, je vivrais à Medellín.', a:'pudiera', alt:['pudiese'], why:'Hypothèse irréelle au présent : si + subjonctif imparfait. Poder → pudieron → pudiera.'},
    {t:'qcm', q:'Si hubieras estudiado, <em>___</em> el examen.', fr:"Si tu avais étudié, tu aurais réussi l'examen.", o:['habías pasado','pasarías','habrías pasado','pasaste'], a:'habrías pasado', why:'Irréel du passé : si + hubiera + participe, puis habría + participe.'},
    {t:'fill', q:'Si <em>___</em> (llover), no salimos.', fr:"S'il pleut, nous ne sortons pas.", a:'llueve', why:'Condition réelle : si + présent. Llover diphtongue : llueve.'},
    {t:'qcm', q:'Si yo <em>___</em> tú, aceptaría el trabajo.', fr:"Si j'étais toi, j'accepterais le travail.", o:['era','sería','fuera','soy'], a:'fuera', why:'« Si yo fuera tú » : la formule pour donner un conseil. Jamais « si sería ».'},
    {t:'fill', q:'Si me <em>___</em> (decir, tú) la verdad, no me habría enojado.', fr:"Si tu m'avais dit la vérité, je ne me serais pas fâché.", a:'hubieras dicho', alt:['hubieses dicho'], why:'Irréel du passé : hubieras + participe irrégulier dicho.'},
    {t:'qcm', q:'Si <em>___</em> a Bogotá, ponte una chaqueta: hace frío.', fr:'Si tu vas à Bogotá, mets une veste : il fait froid.', o:['vayas','fueras','vas','irás'], a:'vas', why:'Si + présent, puis un impératif : un conseil pour une situation possible.'},
    {t:'fill', q:'Si <em>___</em> (saber, yo) bailar, iría contigo a la rumba.', fr:"Si je savais danser, j'irais avec toi en soirée.", a:'supiera', alt:['supiese'], why:'Saber → supieron → supiera. « La rumba » : la fête, la soirée, en Colombie.'}
  ],
  conectores: [
    {t:'qcm', q:'Estudió mucho; <em>___</em>, no pasó el examen.', fr:"Il a beaucoup étudié ; pourtant, il n'a pas réussi l'examen.", o:['por lo tanto','sin embargo','es decir','además'], a:'sin embargo', why:'Sin embargo (cependant, pourtant) marque une opposition.'},
    {t:'qcm', q:'Llovió toda la noche; <em>___</em>, cancelaron el partido.', fr:'Il a plu toute la nuit ; par conséquent, le match a été annulé.', o:['en cambio','aun así','por lo tanto','mientras'], a:'por lo tanto', why:'Por lo tanto (donc, par conséquent) introduit une conséquence.'},
    {t:'qcm', q:'Te presto el carro <em>___</em> lo cuides.', fr:'Je te prête la voiture à condition que tu en prennes soin.', o:['porque','con tal de que','ya que','así que'], a:'con tal de que', why:'Con tal de que (à condition que) est toujours suivi du subjonctif.'},
    {t:'qcm', q:'<em>___</em> no tengo tiempo, no voy a ir.', fr:"Comme je n'ai pas le temps, je ne vais pas y aller.", o:['Porque','Aunque','Como','Sino'], a:'Como', why:'En début de phrase, la cause se dit « como », pas « porque ».'},
    {t:'qcm', q:'No es colombiano, <em>___</em> venezolano.', fr:"Il n'est pas colombien, mais vénézuélien.", o:['pero','sino','sin embargo','en cambio'], a:'sino', why:'Après une négation, pour corriger : sino (« mais plutôt »).'},
    {t:'qcm', q:'A mí me encanta el café; mi hermana, <em>___</em>, prefiere el té.', fr:"Moi, j'adore le café ; ma sœur, en revanche, préfère le thé.", o:['por eso','o sea','en cambio','incluso'], a:'en cambio', why:'En cambio (en revanche) oppose deux personnes ou deux choses.'},
    {t:'qcm', q:'Hace frío; <em>___</em>, voy a salir a correr.', fr:'Il fait froid ; malgré tout, je vais aller courir.', o:['así que','aun así','puesto que','o sea'], a:'aun así', why:'Aun así (malgré tout, quand même) : on le fait malgré l\'obstacle.'},
    {t:'qcm', q:'Habla español, inglés e <em>___</em> un poco de japonés.', fr:'Il parle espagnol, anglais et même un peu de japonais.', o:['sino','en cambio','incluso','por lo tanto'], a:'incluso', why:'Incluso (même) ajoute un élément surprenant. Et « y » devient « e » devant un mot qui commence par i.'}
  ],
  indirecto: [
    {t:'fill', q:'Ana: «Estoy cansada.» → Ana dijo que <em>___</em> (estar) cansada.', say:'Ana dijo que estaba cansada.', fr:"Ana a dit qu'elle était fatiguée.", a:'estaba', why:'Au discours rapporté au passé, le présent devient imparfait.'},
    {t:'fill', q:'Luis: «Iré mañana.» → Luis dijo que <em>___</em> (ir) al día siguiente.', say:'Luis dijo que iría al día siguiente.', fr:"Luis a dit qu'il irait le lendemain.", a:'iría', why:'Le futur devient conditionnel. Et « mañana » devient « al día siguiente ».'},
    {t:'fill', q:'Mi mamá: «Llama a tu abuela.» → Mi mamá me pidió que <em>___</em> (llamar) a mi abuela.', say:'Mi mamá me pidió que llamara a mi abuela.', fr:"Ma mère m'a demandé d'appeler ma grand-mère.", a:'llamara', alt:['llamase'], why:'Un ordre rapporté au passé → subjonctif imparfait.'},
    {t:'fill', q:'Pedro: «He perdido las llaves.» → Pedro dijo que <em>___</em> (perder) las llaves.', say:'Pedro dijo que había perdido las llaves.', fr:"Pedro a dit qu'il avait perdu les clés.", a:'había perdido', why:'Le passé composé devient plus-que-parfait.'},
    {t:'qcm', q:'El profe: «¿Entienden?» → El profe preguntó <em>___</em> entendíamos.', say:'El profe preguntó si entendíamos.', fr:'Le prof a demandé si nous comprenions.', o:['que','si','qué','cuál'], a:'si', why:'Une question fermée (réponse oui ou non) se rapporte avec « si ».'},
    {t:'fill', q:'Carlos: «¿Dónde vives?» → Carlos me preguntó dónde <em>___</em> (vivir).', say:'Carlos me preguntó dónde vivía.', fr:"Carlos m'a demandé où je vivais.", a:'vivía', why:'Le mot interrogatif reste (dónde, avec son accent) et le présent devient imparfait.'},
    {t:'fill', q:'Sofía: «Viví en Cali.» → Sofía contó que <em>___</em> (vivir) en Cali.', say:'Sofía contó que había vivido en Cali.', fr:"Sofía a raconté qu'elle avait vécu à Cali.", a:'había vivido', alt:['vivió'], why:'Le passé simple devient plus-que-parfait. À l\'oral, on le garde souvent : « contó que vivió en Cali ».'},
    {t:'fill', q:'Juana: «No vengan tarde.» → Juana nos dijo que no <em>___</em> (venir) tarde.', say:'Juana nos dijo que no viniéramos tarde.', fr:'Juana nous a dit de ne pas venir tard.', a:'viniéramos', alt:['viniésemos'], why:'Un ordre rapporté au passé → subjonctif imparfait : viniéramos.'}
  ],

  // ——— Expressions : expresiones.html (options en français : ol:'fr') ———
  modismos: [
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«estar en las nubes»</em>?', fr:'Mot à mot : être dans les nuages.', o:['être très heureux','être distrait, dans la lune','voyager en avion','avoir la tête dure'], a:'être distrait, dans la lune', why:'Estar en las nubes : ne pas faire attention, rêvasser.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«costar un ojo de la cara»</em>?', fr:"Mot à mot : coûter un œil du visage.", o:['faire très mal','être très beau','coûter les yeux de la tête','ne rien valoir'], a:'coûter les yeux de la tête', why:'Costar un ojo de la cara : coûter très cher. Le français dit presque pareil !'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«tomarle el pelo a alguien»</em>?', fr:'Mot à mot : prendre les cheveux à quelqu\'un.', o:["faire marcher quelqu'un","couper les cheveux de quelqu'un","se disputer avec quelqu'un","voler quelqu'un"], a:"faire marcher quelqu'un", why:'Tomar el pelo : faire croire une chose fausse pour rire. « ¿Me estás tomando el pelo? » : tu te moques de moi ?'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«no tener pelos en la lengua»</em>?', fr:'Mot à mot : ne pas avoir de poils sur la langue.', o:['ne pas savoir parler','être timide','mentir souvent','dire franchement ce qu\'on pense'], a:"dire franchement ce qu'on pense", why:'No tener pelos en la lengua : parler sans détour. En français : ne pas avoir la langue dans sa poche.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«ser pan comido»</em>?', fr:'Mot à mot : être du pain mangé.', o:['être très facile','avoir déjà mangé','être pauvre','être terminé'], a:'être très facile', why:'Ser pan comido : c\'est du gâteau, c\'est très facile.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«meter la pata»</em>?', fr:'Mot à mot : mettre la patte.', o:['se mêler de tout','faire une gaffe','marcher vite','se blesser au pied'], a:'faire une gaffe', why:'Meter la pata : faire une bêtise, une gaffe.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«echar una mano»</em>?', fr:'Mot à mot : jeter une main.', o:['frapper quelqu\'un','dire au revoir','donner un coup de main','abandonner'], a:'donner un coup de main', why:'Echar una mano : aider. « ¿Me echas una mano? » : tu me donnes un coup de main ?'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«ponerse las pilas»</em>?', fr:'Mot à mot : se mettre les piles.', o:["s'énerver",'être fatigué','se faire beau','se secouer, se mettre au travail'], a:'se secouer, se mettre au travail', why:'Ponerse las pilas : se motiver, s\'y mettre sérieusement. Très courant en Colombie.'}
  ],
  colombia: [
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¡Qué pena con usted!»</em>?', fr:'Une phrase entendue partout en Colombie.', o:['Quelle tristesse pour vous !','Excusez-moi, je suis désolé.','Vous me faites de la peine.','Quelle honte !'], a:'Excusez-moi, je suis désolé.', why:'« Qué pena » sert à s\'excuser poliment, pas à parler de tristesse.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¿Me regala un tinto?»</em>?', fr:'Au comptoir, le matin.', o:['Vous me servez un petit café noir ?',"Vous m'offrez un verre de vin rouge ?","Vous me donnez de l'encre ?",'Vous me faites un cadeau ?'], a:'Vous me servez un petit café noir ?', why:'En Colombie, « un tinto » est un petit café noir, et « me regala » est une façon polie de commander, même quand on paie.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¿Qué más, parce?»</em>?', fr:'Entre amis, surtout à Medellín.', o:["Quoi d'autre, mon père ?",'Ça va, mon pote ?','Et ensuite, mon frère ?',"Tu veux quoi d'autre ?"], a:'Ça va, mon pote ?', why:'« ¿Qué más? » veut dire « ça va ? ». Parce (de parcero) : mon pote.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¡Qué chévere!»</em>?', fr:'Une réaction très colombienne.', o:["C'est cher !",'Quel dommage !','Super, trop bien !','Quelle chaleur !'], a:'Super, trop bien !', why:'Chévere : génial, sympa. Très utilisé en Colombie et au Venezuela.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«Tengo un guayabo terrible»</em>?', fr:'Le lendemain d\'une rumba.', o:["J'ai très faim.","J'ai une sacrée gueule de bois.","J'ai un mal de dents terrible.","J'ai une énorme goyave."], a:"J'ai une sacrée gueule de bois.", why:'El guayabo : la gueule de bois. Ailleurs, on dit « la resaca » ou « la cruda ».'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«No dé papaya»</em>?', fr:'Un conseil que tout Colombien vous donnera.', o:['Ne mangez pas de papaye.','Ne soyez pas gourmand.','Ne tentez pas le diable, ne vous exposez pas.','Ne dites rien.'], a:'Ne tentez pas le diable, ne vous exposez pas.', why:'Dar papaya : se mettre en situation de se faire avoir, par exemple en laissant son téléphone à la vue de tous.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«Ese plan está bacano»</em>?', fr:'« Un plan » : une sortie, une activité.', o:['Cette sortie est risquée.','Cette sortie est trop chère.','Cette sortie est ennuyeuse.','Cette sortie est géniale.'], a:'Cette sortie est géniale.', why:'Bacano : très bien, génial. Et « un plan », c\'est ce qu\'on prévoit de faire.'},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¿Vamos? —¡De una!»</em>?', fr:'Une réponse enthousiaste.', o:['Allons-y, tout de suite !','Une seule fois !','Une seule personne !','Plus tard !'], a:'Allons-y, tout de suite !', why:'« De una » : tout de suite, sans hésiter.'}
  ],
  falsos: [
    {t:'qcm', ol:'fr', q:'<em>Mi hermana está embarazada.</em>', fr:'Que veut dire « embarazada » ?', o:['embarrassée','enceinte','mariée','fatiguée'], a:'enceinte', why:'Embarazada : enceinte. Pour « embarrassé », on dit « avergonzado », ou « apenado » en Colombie.'},
    {t:'qcm', ol:'fr', q:'<em>La película fue un éxito.</em>', fr:'Que veut dire « éxito » ?', o:['une sortie','un échec','un succès','une excitation'], a:'un succès', why:'Éxito : succès. La sortie se dit « la salida ».'},
    {t:'qcm', ol:'fr', q:'<em>Estoy constipado.</em>', fr:'Que veut dire « constipado » ?', o:['enrhumé','constipé','fatigué','énervé'], a:'enrhumé', why:'Constipado : enrhumé. En Colombie, on dit plutôt « tengo gripa ».'},
    {t:'qcm', ol:'fr', q:'<em>La calle es muy ancha.</em>', fr:'Que veut dire « ancha » ?', o:['longue','étroite','large','sale'], a:'large', why:'Ancho : large. Et « largo » veut dire long : un faux ami classique.'},
    {t:'qcm', ol:'fr', q:'<em>Me molesta el ruido.</em>', fr:'Que veut dire « me molesta » ?', o:['me dérange','me rend malade','me fait peur','me plaît'], a:'me dérange', why:'Molestar : déranger, gêner. Rien à voir avec « molester » (brutaliser).'},
    {t:'qcm', ol:'fr', q:'<em>Compré un carro nuevo.</em>', fr:'Que veut dire « carro » en Colombie ?', o:['un chariot','une voiture','un carreau','un char'], a:'une voiture', why:'En Colombie, « el carro » est la voiture. En Espagne, on dit « el coche ».'},
    {t:'qcm', ol:'fr', q:'<em>¡Qué rico este jugo!</em>', fr:'Que veut dire « rico » ici ?', o:['riche','cher','sucré','délicieux'], a:'délicieux', why:'Pour la nourriture, « rico » veut dire délicieux. Pour une personne, c\'est bien « riche ».'},
    {t:'qcm', ol:'fr', q:'<em>Voy a salir con mis amigos.</em>', fr:'Que veut dire « salir » ?', o:['salir, tacher','sortir','partir en voyage','sauter'], a:'sortir', why:'Salir : sortir. Pour « salir » au sens de tacher, on dit « ensuciar ».'}
  ]

};

const ACC = ['á','é','í','ó','ú','ñ','ü'];
// Les réponses peuvent contenir plusieurs mots (« he tomado ») : on réduit les espaces sans les supprimer.
const clean = s => s.trim().toLowerCase().replace(/\s+/g,' ').replace(/ ?- ?/g,'-');
const plain = s => clean(s.normalize('NFD').replace(/[̀-ͯ]/g,''));

// Ce qu'on lit à voix haute après la réponse : la phrase complétée (sans l'infinitif entre parenthèses),
// ou seulement le mot entre « » pour les exercices de syllabes.
const spoken = q => {
  if(q.say) return q.say;
  const m = q.q.match(/«(.+?)»/);
  if(m) return m[1].replace(/<[^>]+>/g, '');
  return q.q.replace(/<em>_+<\/em>/, q.a).replace(/\s*\([^)]*\)/g, '').replace(/<[^>]+>/g, '');
};

function mount(box, Q){
  let i = 0, score = 0, answered = false;

  function render(){
    answered = false;
    if(i >= Q.length) return end();
    const q = Q[i];
    const pct = Math.round(i / Q.length * 100);
    let body;
    if(q.t === 'qcm'){
      // ol : langue des options (espagnol par défaut, français pour les questions de sens).
      body = '<div class="opts">' + q.o.map(o => `<button class="opt" lang="${q.ol || 'es'}" data-v="${o}">${o}</button>`).join('') + '</div>';
    } else {
      body = `<form class="fill"><input lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Votre réponse" placeholder="Votre réponse"><button class="btn b" type="submit">Valider</button></form>
      <div class="acc" aria-label="Accents">${ACC.map(c => `<button type="button" data-c="${c}" aria-label="Insérer ${c}">${c}</button>`).join('')}</div>`;
    }
    box.innerHTML = `
      <div class="ex-head"><span>Question ${i+1} / ${Q.length}</span><span class="bar"><i style="width:${pct}%"></i></span><span>${score} pt</span></div>
      <p class="q" lang="es">${q.q}</p>
      <p class="hint">${q.fr}</p>
      ${body}
      <div class="fb"></div>
      <button class="btn y next" style="display:none;align-self:flex-start">Question suivante</button>`;
    if(q.t === 'qcm'){
      box.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => checkQcm(b)));
    } else {
      const inp = box.querySelector('input');
      box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); checkFill(inp.value); });
      box.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
        const s = inp.selectionStart ?? inp.value.length, e2 = inp.selectionEnd ?? s;
        inp.value = inp.value.slice(0,s) + b.dataset.c + inp.value.slice(e2);
        inp.focus(); inp.setSelectionRange(s+1, s+1);
      }));
    }
    box.querySelector('.next').addEventListener('click', () => { i++; render(); });
  }

  function feedback(kind, msg){
    const fb = box.querySelector('.fb');
    fb.className = 'fb show ' + kind;
    fb.textContent = msg;
    if(window.voz) fb.append(voz.btn(spoken(Q[i]), 'Écouter la phrase'));
    answered = true;
    const n = box.querySelector('.next');
    n.style.display = 'inline-flex';
    if(i === Q.length - 1) n.textContent = 'Voir mon résultat';
    n.focus();
  }

  function checkQcm(btn){
    if(answered) return;
    const q = Q[i];
    box.querySelectorAll('.opt').forEach(b => {
      b.disabled = true;
      if(b.dataset.v === q.a) b.classList.add('good');
    });
    if(btn.dataset.v === q.a){ score++; feedback('good', '¡Muy bien! ' + q.why); }
    else { btn.classList.add('bad'); feedback('bad', `Pas tout à fait : c'était « ${q.a} ». ${q.why}`); }
  }

  function checkFill(v){
    if(answered) return;
    const q = Q[i], val = clean(v);
    if(!val) return;
    box.querySelectorAll('form input, form button, .acc button').forEach(el => el.disabled = true);
    // alt : autres réponses justes (par exemple « ayudase » à côté de « ayudara »).
    const ok = [q.a, ...(q.alt || [])];
    if(ok.includes(val)){ score++; feedback('good', '¡Perfecto! ' + q.why); }
    else if(ok.some(a => plain(val) === plain(a))){ score++; feedback('mid', `Presque parfait : attention à l'accent, on écrit « ${ok.find(a => plain(val) === plain(a))} ». ${q.why}`); }
    else feedback('bad', `Pas tout à fait : c'était « ${q.a} ». ${q.why}`);
  }

  // Le bloc d'exercice suivant sur la page, puis la page indiquée par <body data-suite>,
  // ou la liste de tous les exercices.
  function nextLink(){
    const all = [...document.querySelectorAll('[data-exo]')];
    const nxt = all[all.indexOf(box) + 1];
    const blk = nxt && nxt.closest('.exblock');
    if(blk && blk.id) return `<a class="btn y" href="#${blk.id}">Exercice suivant : ${blk.querySelector('h2').textContent}</a>`;
    const b = document.body.dataset;
    if(b.suite) return `<a class="btn y" href="${b.suite}">Pour continuer : ${b.suiteTitre || 'exercices suivants'}</a>`;
    return '<a class="btn y" href="exercices.html">Autres exercices</a>';
  }

  function end(){
    const n = Q.length;
    const msg = score === n ? '¡Excelente! Tout est juste.' : score >= n - 2 ? '¡Muy bien! Encore un petit effort.' : 'Un bon début : ça se travaille vite en cours.';
    box.innerHTML = `<div class="end">
      <span class="score">${score}/${n}</span>
      <p class="q" style="font-size:24px">${msg}</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">
        <button class="btn b again">Recommencer</button>
        ${nextLink()}
        <a class="btn o" href="contact.html#reserver">Réserver un cours</a>
      </div></div>`;
    box.querySelector('.again').addEventListener('click', () => { i = 0; score = 0; render(); });
  }

  render();
}

document.querySelectorAll('[data-exo]').forEach(el => {
  const Q = EXOS[el.dataset.exo];
  if(Q) mount(el, Q);
});
}
