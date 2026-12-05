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
      body = '<div class="opts">' + q.o.map(o => `<button class="opt" lang="es" data-v="${o}">${o}</button>`).join('') + '</div>';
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
    if(val === q.a){ score++; feedback('good', '¡Perfecto! ' + q.why); }
    else if(plain(val) === plain(q.a)){ score++; feedback('mid', `Presque parfait : attention à l'accent, on écrit « ${q.a} ». ${q.why}`); }
    else feedback('bad', `Pas tout à fait : c'était « ${q.a} ». ${q.why}`);
  }

  // Le bloc d'exercice suivant sur la page, ou la liste de tous les exercices.
  function nextLink(){
    const all = [...document.querySelectorAll('[data-exo]')];
    const nxt = all[all.indexOf(box) + 1];
    const blk = nxt && nxt.closest('.exblock');
    if(blk && blk.id) return `<a class="btn y" href="#${blk.id}">Exercice suivant : ${blk.querySelector('h2').textContent}</a>`;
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
