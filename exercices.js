// Moteur d'exercices : QCM et texte à trous, sans dépendance.
// Pour ajouter un exercice : une entrée dans EXOS, et un <div class="card ex" data-exo="cle"> dans la page.
// Version espagnole du site (pages de es/) : chaque question peut porter un objet es:{…} qui remplace
// ses champs (why, et fr quand ce n'est pas une traduction, o et a pour les questions de sens).
// Sans es.fr, l'indice reste la traduction française.
{
const ES = document.documentElement.lang === 'es';
const T = (fr, es) => ES ? es : fr;
const EXOS = {
  present: [
    {t:'qcm', q:'Yo <em>___</em> español los martes.', fr:'Je parle espagnol le mardi.', o:['hablo','hablas','habla','hablamos'], a:'hablo', why:'Verbe en -ar : yo → -o.', es:{why:'Verbo en -ar: yo → -o.'}},
    {t:'qcm', q:'Nosotros <em>___</em> en Bogotá.', fr:'Nous vivons à Bogotá.', o:['vive','vivimos','vivís','viven'], a:'vivimos', why:'Verbe en -ir : nosotros → -imos.', es:{why:'Verbo en -ir: nosotros → -imos.'}},
    {t:'fill', q:'Ella <em>___</em> (tener) dos hermanos.', fr:'Elle a deux frères.', a:'tiene', why:'Tener diphtongue : e → ie (tengo, tienes, tiene…).', es:{why:'Tener diptonga: e → ie (tengo, tienes, tiene…).'}},
    {t:'qcm', q:'¿Tú <em>___</em> café o té?', fr:'Tu bois du café ou du thé ?', o:['bebo','bebe','bebes','beben'], a:'bebes', why:'Verbe en -er : tú → -es.', es:{why:'Verbo en -er: tú → -es.'}},
    {t:'fill', q:'Yo no <em>___</em> (saber) la respuesta.', fr:'Je ne connais pas la réponse.', a:'sé', why:'Saber est irrégulier à la 1re personne : yo sé, avec un accent.', es:{why:'Saber es irregular en primera persona: yo sé, con tilde.'}},
    {t:'fill', q:'Ellos <em>___</em> (poder) venir mañana.', fr:'Ils peuvent venir demain.', a:'pueden', why:'Poder diphtongue : o → ue (puedo, puedes, pueden…).', es:{why:'Poder diptonga: o → ue (puedo, puedes, pueden…).'}}
  ],
  perfecto: [
    {t:'qcm', q:'Esta mañana yo <em>___</em> un café.', fr:"Ce matin, j'ai bu un café.", o:['he tomado','ha tomado','hemos tomado','han tomado'], a:'he tomado', why:'Haber au présent (yo he) + participe passé : -ar → -ado.', es:{why:'Haber en presente (yo he) + participio: -ar → -ado.'}},
    {t:'fill', q:'Hoy nosotros <em>___</em> (comer) en casa.', fr:"Aujourd'hui, nous avons mangé à la maison.", a:'hemos comido', why:'Nosotros hemos + participe : -er → -ido.', es:{why:'Nosotros hemos + participio: -er → -ido.'}},
    {t:'qcm', q:'¿Tú <em>___</em> alguna vez a Colombia?', fr:'Es-tu déjà allé en Colombie ?', o:['he ido','has ido','ha ido','han ido'], a:'has ido', why:"Tú has + ido. En espagnol, l'auxiliaire est toujours haber, même pour « aller ».", es:{why:'Tú has + ido. En español, el auxiliar siempre es haber, también con «ir».'}},
    {t:'fill', q:'Ellos todavía no <em>___</em> (hacer) los deberes.', fr:"Ils n'ont pas encore fait les devoirs.", a:'han hecho', why:'Participe irrégulier : hacer → hecho.', es:{why:'Participio irregular: hacer → hecho.'}},
    {t:'qcm', q:'Mi hermana me <em>___</em> una carta.', fr:"Ma sœur m'a écrit une lettre.", o:['ha escribido','ha escrito','he escrito','ha escribiendo'], a:'ha escrito', why:'Participe irrégulier : escribir → escrito.', es:{why:'Participio irregular: escribir → escrito.'}},
    {t:'fill', q:'¿Qué <em>___</em> (decir) usted?', fr:"Qu'avez-vous dit ?", a:'ha dicho', why:'Usted se conjugue comme él : ha. Et decir → dicho.', es:{why:'Usted se conjuga como él: ha. Y decir → dicho.'}},
    {t:'qcm', q:'Yo nunca <em>___</em> el mar.', fr:"Je n'ai jamais vu la mer.", o:['he visto','he veído','ha visto','he vido'], a:'he visto', why:'Participe irrégulier : ver → visto.', es:{why:'Participio irregular: ver → visto.'}},
    {t:'fill', q:'Vosotros <em>___</em> (abrir) la ventana.', fr:'Vous avez ouvert la fenêtre.', a:'habéis abierto', why:'Vosotros habéis, et abrir → abierto.', es:{why:'Vosotros habéis, y abrir → abierto.'}}
  ],
  indefinido: [
    {t:'qcm', q:'Ayer yo <em>___</em> con mi madre.', fr:"Hier, j'ai parlé avec ma mère.", o:['hablé','habló','hablo','hablaba'], a:'hablé', why:"Verbe en -ar : yo → -é, avec un accent. Sans accent, « hablo » est le présent.", es:{why:'Verbo en -ar: yo → -é, con tilde. Sin tilde, «hablo» es presente.'}},
    {t:'qcm', q:'Él <em>___</em> a las ocho.', fr:'Il est arrivé à huit heures.', o:['llegué','llegó','llega','llegaste'], a:'llegó', why:'Verbe en -ar : él → -ó, avec un accent.', es:{why:'Verbo en -ar: él → -ó, con tilde.'}},
    {t:'fill', q:'Nosotros <em>___</em> (vivir) en Medellín en 2020.', fr:'Nous avons vécu à Medellín en 2020.', a:'vivimos', why:"Avec -ar et -ir, nosotros est identique au présent : c'est « en 2020 » qui indique le passé.", es:{why:'Con -ar y -ir, nosotros es igual que en presente: «en 2020» indica que es pasado.'}},
    {t:'fill', q:'¿Tú <em>___</em> (comer) arepas en Colombia?', fr:'Tu as mangé des arepas en Colombie ?', a:'comiste', why:'Verbes en -er et -ir : tú → -iste.', es:{why:'Verbos en -er e -ir: tú → -iste.'}},
    {t:'qcm', q:'El año pasado ellos <em>___</em> a Cartagena.', fr:"L'année dernière, ils sont allés à Carthagène.", o:['fueron','fuimos','iban','van'], a:'fueron', why:'Ir (et ser) : fui, fuiste, fue, fuimos, fuisteis, fueron.', es:{why:'Ir (y ser): fui, fuiste, fue, fuimos, fuisteis, fueron.'}},
    {t:'fill', q:'Yo <em>___</em> (tener) un problema con el carro.', fr:"J'ai eu un problème avec la voiture.", a:'tuve', why:'Tener → radical tuv- : tuve, tuviste, tuvo… sans accent.', es:{why:'Tener → raíz tuv-: tuve, tuviste, tuvo… sin tilde.'}},
    {t:'qcm', q:'Anoche ella <em>___</em> la cena.', fr:'Hier soir, elle a préparé le dîner.', o:['hizo','hació','hice','hacía'], a:'hizo', why:'Hacer → radical hic- ; à la 3e personne, le c devient z : hizo.', es:{why:'Hacer → raíz hic-; en tercera persona, la c se vuelve z: hizo.'}},
    {t:'fill', q:'Yo <em>___</em> (estar) en Bogotá la semana pasada.', fr:"J'étais à Bogotá la semaine dernière.", a:'estuve', why:'Estar → radical estuv- : estuve, estuviste, estuvo…', es:{why:'Estar → raíz estuv-: estuve, estuviste, estuvo…'}}
  ],
  imperfecto: [
    {t:'qcm', q:'Cuando era niño, yo <em>___</em> al fútbol.', fr:'Quand j\'étais enfant, je jouais au foot.', o:['jugaba','jugué','juego','jugaría'], a:'jugaba', why:'Habitude dans le passé : imparfait. Verbe en -ar → -aba.', es:{why:'Costumbre en el pasado: imperfecto. Verbo en -ar → -aba.'}},
    {t:'qcm', q:'Mis abuelos <em>___</em> en el campo.', fr:'Mes grands-parents vivaient à la campagne.', o:['vivían','vivieron','viven','vivirán'], a:'vivían', why:'Verbes en -er et -ir : -ía, -ías, -ía, -íamos, -íais, -ían.', es:{why:'Verbos en -er e -ir: -ía, -ías, -ía, -íamos, -íais, -ían.'}},
    {t:'fill', q:'Antes nosotros <em>___</em> (comer) a las siete.', fr:'Avant, nous mangions à sept heures.', a:'comíamos', why:'Nosotros → -íamos, avec un accent sur le í.', es:{why:'Nosotros → -íamos, con tilde en la í.'}},
    {t:'fill', q:'¿Qué hora <em>___</em> (ser)?', fr:'Quelle heure était-il ?', a:'era', why:"Ser est irrégulier à l'imparfait : era, eras, era, éramos, erais, eran.", es:{why:'Ser es irregular en imperfecto: era, eras, era, éramos, erais, eran.'}},
    {t:'qcm', q:'Tú siempre <em>___</em> a la playa en verano.', fr:"Tu allais toujours à la plage en été.", o:['ibas','ías','fuiste','iba'], a:'ibas', why:'Ir est irrégulier : iba, ibas, iba, íbamos, ibais, iban.', es:{why:'Ir es irregular: iba, ibas, iba, íbamos, ibais, iban.'}},
    {t:'fill', q:'Yo <em>___</em> (ver) la tele todos los días.', fr:'Je regardais la télé tous les jours.', a:'veía', why:'Ver garde son e : veía, veías, veía…', es:{why:'Ver conserva la e: veía, veías, veía…'}},
    {t:'qcm', q:'La casa <em>___</em> grande y bonita.', fr:'La maison était grande et jolie.', o:['era','fue','es','estuvo'], a:'era', why:'Description dans le passé : imparfait.', es:{why:'Descripción en el pasado: imperfecto.'}},
    {t:'fill', q:'Nosotros <em>___</em> (estar) muy cansados.', fr:'Nous étions très fatigués.', a:'estábamos', why:'Verbe en -ar : nosotros → -ábamos, avec un accent.', es:{why:'Verbo en -ar: nosotros → -ábamos, con tilde.'}}
  ],
  futuro: [
    {t:'qcm', q:'Mañana yo <em>___</em> a mi abuela.', fr:"Demain, j'appellerai ma grand-mère.", o:['llamaré','llamaría','llamo','llamé'], a:'llamaré', why:"Futur = infinitif + -é, -ás, -á, -emos, -éis, -án.", es:{why:'Futuro = infinitivo + -é, -ás, -á, -emos, -éis, -án.'}},
    {t:'qcm', q:'El próximo año ellos <em>___</em> en Colombia.', fr:"L'année prochaine, ils vivront en Colombie.", o:['vivirán','vivieron','viven','vivirían'], a:'vivirán', why:'Ellos → infinitif + -án.', es:{why:'Ellos → infinitivo + -án.'}},
    {t:'fill', q:'Nosotros <em>___</em> (viajar) en julio.', fr:'Nous voyagerons en juillet.', a:'viajaremos', why:"Nosotros → infinitif + -emos, sans accent.", es:{why:'Nosotros → infinitivo + -emos, sin tilde.'}},
    {t:'fill', q:'¿Tú <em>___</em> (venir) a la fiesta?', fr:'Tu viendras à la fête ?', a:'vendrás', why:'Venir → radical vendr- : vendré, vendrás…', es:{why:'Venir → raíz vendr-: vendré, vendrás…'}},
    {t:'qcm', q:'Yo no <em>___</em> hacerlo.', fr:'Je ne pourrai pas le faire.', o:['podré','poderé','pudré','podría'], a:'podré', why:'Poder perd son e : podr- → podré.', es:{why:'Poder pierde la e: podr- → podré.'}},
    {t:'fill', q:'Ella <em>___</em> (tener) treinta años en mayo.', fr:'Elle aura trente ans en mai.', a:'tendrá', why:'Tener → radical tendr- : tendré, tendrás, tendrá…', es:{why:'Tener → raíz tendr-: tendré, tendrás, tendrá…'}},
    {t:'qcm', q:'¿Qué <em>___</em> vosotros el sábado?', fr:'Que ferez-vous samedi ?', o:['haréis','haceréis','haríais','hicisteis'], a:'haréis', why:'Hacer → radical har- : haré, harás, hará…', es:{why:'Hacer → raíz har-: haré, harás, hará…'}},
    {t:'fill', q:'Yo te lo <em>___</em> (decir) mañana.', fr:'Je te le dirai demain.', a:'diré', why:'Decir → radical dir- : diré, dirás, dirá…', es:{why:'Decir → raíz dir-: diré, dirás, dirá…'}}
  ],
  gustar: [
    {t:'qcm', q:'A mí <em>___</em> el café.', fr:"J'aime le café.", o:['me gusta','me gustan','gusto','me gusto'], a:'me gusta', why:'Ce qui plaît est le sujet : « el café », singulier → gusta.', es:{why:'Lo que gusta es el sujeto: «el café», singular → gusta.'}},
    {t:'qcm', q:'A mí <em>___</em> los perros.', fr:"J'aime les chiens.", o:['me gusta','me gustan'], a:'me gustan', why:'« Los perros » est pluriel → gustan.', es:{why:'«Los perros» es plural → gustan.'}},
    {t:'qcm', q:'¿A ti <em>___</em> bailar?', fr:'Tu aimes danser ?', o:['te gusta','te gustan','gustas','le gusta'], a:'te gusta', why:'Devant un infinitif, toujours gusta au singulier.', es:{why:'Delante de un infinitivo, siempre gusta en singular.'}},
    {t:'qcm', q:'A mi madre <em>___</em> las flores.', fr:'Ma mère aime les fleurs.', o:['le gustan','me gustan','la gustan','le gusta'], a:'le gustan', why:'Pour elle ou lui : le. « Las flores » est pluriel → gustan.', es:{why:'Para ella o él: le. «Las flores» es plural → gustan.'}},
    {t:'fill', q:'A nosotros <em>___</em> (gustar) la música colombiana.', fr:'Nous aimons la musique colombienne.', a:'nos gusta', why:'Nosotros → nos ; « la música » est singulier → gusta.', es:{why:'Nosotros → nos; «la música» es singular → gusta.'}},
    {t:'fill', q:'A ellos no <em>___</em> (gustar) las verduras.', fr:"Ils n'aiment pas les légumes.", a:'les gustan', why:'Ellos → les ; « las verduras » est pluriel → gustan.', es:{why:'Ellos → les; «las verduras» es plural → gustan.'}},
    {t:'qcm', q:'A Juan y a mí <em>___</em> viajar.', fr:'Juan et moi aimons voyager.', o:['nos gusta','les gusta','nos gustan','me gusta'], a:'nos gusta', why:'« Juan y yo » = nosotros → nos. Infinitif → gusta.', es:{why:'«Juan y yo» = nosotros → nos. Infinitivo → gusta.'}},
    {t:'qcm', q:'¿A usted <em>___</em> el pescado?', fr:'Vous aimez le poisson ?', o:['le gusta','te gusta','se gusta','le gustan'], a:'le gusta', why:'Usted se traite comme él / ella : le.', es:{why:'Usted funciona como él / ella: le.'}}
  ],
  hayestar: [
    {t:'qcm', q:'En mi barrio <em>___</em> un parque.', fr:'Dans mon quartier, il y a un parc.', o:['hay','está'], a:'hay', why:"On annonce l'existence de quelque chose (un, una, des…) : hay.", es:{why:'Se anuncia que algo existe (un, una, unos…): hay.'}},
    {t:'qcm', q:'El parque <em>___</em> cerca de mi casa.', fr:'Le parc est près de chez moi.', o:['hay','está'], a:'está', why:'On situe une chose précise (el, la, mi…) : estar.', es:{why:'Se ubica una cosa concreta (el, la, mi…): estar.'}},
    {t:'qcm', q:'¿Dónde <em>___</em> las llaves?', fr:'Où sont les clés ?', o:['hay','están'], a:'están', why:'Les clés sont connues (las) : estar, au pluriel.', es:{why:'Las llaves son conocidas (las): estar, en plural.'}},
    {t:'qcm', q:'<em>___</em> muchos turistas en Cartagena.', fr:'Il y a beaucoup de touristes à Carthagène.', o:['Hay','Están'], a:'Hay', why:'Avec une quantité (muchos, dos, algunos…) : hay, toujours invariable.', es:{why:'Con una cantidad (muchos, dos, algunos…): hay, que nunca cambia.'}},
    {t:'qcm', q:'¿<em>___</em> un banco por aquí?', fr:'Y a-t-il une banque par ici ?', o:['Hay','Está'], a:'Hay', why:'« Un banco », une banque quelconque : hay.', es:{why:'«Un banco», uno cualquiera: hay.'}},
    {t:'qcm', q:'Mis padres <em>___</em> en casa.', fr:'Mes parents sont à la maison.', o:['hay','están'], a:'están', why:'On dit où sont des personnes précises : estar.', es:{why:'Se dice dónde están personas concretas: estar.'}},
    {t:'qcm', q:'En la nevera no <em>___</em> leche.', fr:"Il n'y a pas de lait dans le frigo.", o:['hay','está'], a:'hay', why:'Nom sans article : hay.', es:{why:'Sustantivo sin artículo: hay.'}},
    {t:'qcm', q:'La farmacia <em>___</em> en la esquina.', fr:'La pharmacie est au coin de la rue.', o:['hay','está'], a:'está', why:'« La farmacia », un lieu précis : estar.', es:{why:'«La farmacia», un lugar concreto: estar.'}}
  ],
  porpara: [
    {t:'qcm', q:'Este regalo es <em>___</em> ti.', fr:'Ce cadeau est pour toi.', o:['por','para'], a:'para', why:'Destinataire : para.', es:{why:'Destinatario: para.'}},
    {t:'qcm', q:'Gracias <em>___</em> tu ayuda.', fr:'Merci pour ton aide.', o:['por','para'], a:'por', why:'Cause, raison : por. On dit toujours « gracias por ».', es:{why:'Causa, motivo: por. Siempre se dice «gracias por».'}},
    {t:'qcm', q:'Estudio español <em>___</em> viajar a Colombia.', fr:"J'étudie l'espagnol pour voyager en Colombie.", o:['por','para'], a:'para', why:'But, objectif (pour + infinitif) : para.', es:{why:'Finalidad, objetivo (para + infinitivo): para.'}},
    {t:'qcm', q:'Caminamos <em>___</em> el parque.', fr:'Nous nous promenons dans le parc.', o:['por','para'], a:'por', why:'Mouvement à travers un lieu : por.', es:{why:'Movimiento a través de un lugar: por.'}},
    {t:'qcm', q:'Mañana salgo <em>___</em> Bogotá.', fr:'Demain, je pars pour Bogotá.', o:['por','para'], a:'para', why:'Destination : para.', es:{why:'Destino: para.'}},
    {t:'qcm', q:'Te llamo <em>___</em> teléfono.', fr:"Je t'appelle par téléphone.", o:['por','para'], a:'por', why:'Moyen : por.', es:{why:'Medio: por.'}},
    {t:'qcm', q:'Necesito el informe <em>___</em> el lunes.', fr:"J'ai besoin du rapport pour lundi.", o:['por','para'], a:'para', why:'Échéance, date limite : para.', es:{why:'Plazo, fecha límite: para.'}},
    {t:'qcm', q:'Pagué cincuenta mil pesos <em>___</em> los zapatos.', fr:"J'ai payé cinquante mille pesos pour les chaussures.", o:['por','para'], a:'por', why:'Échange, prix : por.', es:{why:'Intercambio, precio: por.'}}
  ],
  tonica: [
    {t:'qcm', q:'¿Dónde está el acento en <em>«casa»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['CA-sa','ca-SA'], a:'CA-sa', why:"Le mot finit par une voyelle : l'accent tombe sur l'avant-dernière syllabe.", es:{fr:'¿Qué sílaba suena más fuerte?', why:'La palabra termina en vocal: el acento cae en la penúltima sílaba.'}},
    {t:'qcm', q:'¿Dónde está el acento en <em>«hablar»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['HA-blar','ha-BLAR'], a:'ha-BLAR', why:"Le mot finit par une consonne (sauf n ou s) : l'accent tombe sur la dernière syllabe.", es:{fr:'¿Qué sílaba suena más fuerte?', why:'La palabra termina en consonante (menos n o s): el acento cae en la última sílaba.'}},
    {t:'qcm', q:'¿Dónde está el acento en <em>«examen»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['E-xa-men','e-XA-men','e-xa-MEN'], a:'e-XA-men', why:"Le mot finit par n : l'accent tombe sur l'avant-dernière syllabe. Attention, un francophone a tendance à appuyer sur la fin.", es:{fr:'¿Qué sílaba suena más fuerte?', why:'La palabra termina en n: el acento cae en la penúltima sílaba. Ojo: un francófono tiende a cargar la voz al final.'}},
    {t:'qcm', q:'¿Dónde está el acento en <em>«café»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['CA-fé','ca-FÉ'], a:'ca-FÉ', why:"L'accent écrit montre toujours la syllabe accentuée.", es:{fr:'¿Qué sílaba suena más fuerte?', why:'La tilde siempre marca la sílaba acentuada.'}},
    {t:'qcm', q:'¿Dónde está el acento en <em>«reloj»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['RE-loj','re-LOJ'], a:'re-LOJ', why:"Le mot finit par j, une consonne : l'accent tombe sur la dernière syllabe.", es:{fr:'¿Qué sílaba suena más fuerte?', why:'La palabra termina en j, una consonante: el acento cae en la última sílaba.'}},
    {t:'qcm', q:'¿Dónde está el acento en <em>«lápiz»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['LÁ-piz','lá-PIZ'], a:'LÁ-piz', why:"Sans accent écrit, on appuierait sur la fin (le mot finit par z). L'accent écrit sur le á change la règle.", es:{fr:'¿Qué sílaba suena más fuerte?', why:'Sin tilde, la fuerza iría al final (la palabra termina en z). La tilde sobre la á cambia la regla.'}},
    {t:'qcm', q:'¿Dónde está el acento en <em>«música»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['MÚ-si-ca','mú-SI-ca','mú-si-CA'], a:'MÚ-si-ca', why:"Accent sur l'antépénultième syllabe : dans ce cas, il est toujours écrit.", es:{fr:'¿Qué sílaba suena más fuerte?', why:'Acento en la antepenúltima sílaba (palabra esdrújula): en ese caso, siempre lleva tilde.'}},
    {t:'qcm', q:'¿Dónde está el acento en <em>«ciudad»</em>?', fr:'Quelle syllabe se prononce plus fort ?', o:['CIU-dad','ciu-DAD'], a:'ciu-DAD', why:"Le mot finit par d, une consonne : l'accent tombe sur la dernière syllabe.", es:{fr:'¿Qué sílaba suena más fuerte?', why:'La palabra termina en d, una consonante: el acento cae en la última sílaba.'}}
  ],
  erre: [
    {t:'qcm', q:'Complétez : <em>«pe_o»</em>', fr:'Le chien.', say:'perro', o:['r','rr'], a:'rr', why:"Perro : rr entre deux voyelles se roule fort, plusieurs battements de langue.", es:{why:'Perro: la rr entre dos vocales suena fuerte, con varias vibraciones de la lengua.'}},
    {t:'qcm', q:'Complétez : <em>«pe_o»</em>', fr:'Mais.', say:'pero', o:['r','rr'], a:'r', why:"Pero : un seul r entre deux voyelles, la langue tape une seule fois, comme un d rapide.", es:{why:'Pero: una sola r entre vocales, la lengua toca una sola vez, como una d rápida.'}},
    {t:'qcm', q:'Complétez : <em>«_osa»</em>', fr:'La rose.', say:'rosa', o:['r','rr'], a:'r', why:"Au début d'un mot, on écrit un seul r, mais il se roule fort comme rr.", es:{why:'Al principio de una palabra se escribe una sola r, pero suena fuerte como rr.'}},
    {t:'qcm', q:'Complétez : <em>«ca_o»</em>', fr:'Cher.', say:'caro', o:['r','rr'], a:'r', why:'Caro : r doux entre deux voyelles.', es:{why:'Caro: r suave entre dos vocales.'}},
    {t:'qcm', q:'Complétez : <em>«ca_o»</em>', fr:'La voiture (en Colombie).', say:'carro', o:['r','rr'], a:'rr', why:"Carro : rr roulé. Entre caro et carro, seul le r change le sens !", es:{why:'Carro: rr fuerte. ¡Entre caro y carro, solo la r cambia el sentido!'}},
    {t:'qcm', q:'Complétez : <em>«tie_a»</em>', fr:'La terre.', say:'tierra', o:['r','rr'], a:'rr', why:'Tierra : rr roulé entre deux voyelles.', es:{why:'Tierra: rr fuerte entre dos vocales.'}},
    {t:'qcm', q:'Complétez : <em>«pe_a»</em>', fr:'La poire.', say:'pera', o:['r','rr'], a:'r', why:'Pera : r doux, un seul battement.', es:{why:'Pera: r suave, una sola vibración.'}},
    {t:'qcm', q:'Complétez : <em>«En_ique»</em>', fr:'Henri.', say:'Enrique', o:['r','rr'], a:'r', why:"Après n, l ou s, on écrit un seul r, mais il se roule fort.", es:{why:'Después de n, l o s se escribe una sola r, pero suena fuerte.'}}
  ],
  familia: [
    {t:'qcm', q:'La madre de mi madre es mi <em>___</em>.', fr:'La mère de ma mère est ma grand-mère.', o:['abuela','tía','hermana','prima'], a:'abuela', why:'El abuelo, la abuela : les grands-parents, los abuelos.', es:{why:'El abuelo, la abuela: los abuelos.'}},
    {t:'qcm', q:'El hermano de mi padre es mi <em>___</em>.', fr:'Le frère de mon père est mon oncle.', o:['tío','primo','abuelo','sobrino'], a:'tío', why:'El tío, la tía : l\'oncle, la tante.', es:{why:'El tío, la tía: los hermanos de tus padres.'}},
    {t:'qcm', q:'La hija de mi tío es mi <em>___</em>.', fr:'La fille de mon oncle est ma cousine.', o:['prima','sobrina','tía','nieta'], a:'prima', why:'El primo, la prima : le cousin, la cousine.', es:{why:'El primo, la prima: los hijos de tus tíos.'}},
    {t:'qcm', q:'El hijo de mi hermana es mi <em>___</em>.', fr:'Le fils de ma sœur est mon neveu.', o:['sobrino','primo','nieto','tío'], a:'sobrino', why:'El sobrino, la sobrina : le neveu, la nièce.', es:{why:'El sobrino, la sobrina: los hijos de tus hermanos.'}},
    {t:'fill', q:'El padre de mi padre es mi <em>___</em>.', fr:'Le père de mon père est mon grand-père.', a:'abuelo', why:'El abuelo : le grand-père.', es:{why:'El abuelo: el padre de tu padre o de tu madre.'}},
    {t:'fill', q:'La hija de mi hijo es mi <em>___</em>.', fr:'La fille de mon fils est ma petite-fille.', a:'nieta', why:'El nieto, la nieta : le petit-fils, la petite-fille.', es:{why:'El nieto, la nieta: los hijos de tus hijos.'}},
    {t:'qcm', q:'Los padres de mi esposo son mis <em>___</em>.', fr:'Les parents de mon mari sont mes beaux-parents.', o:['suegros','abuelos','tíos','cuñados'], a:'suegros', why:'El suegro, la suegra : le beau-père, la belle-mère.', es:{why:'El suegro, la suegra: los padres de tu pareja.'}},
    {t:'qcm', q:'El esposo de mi hermana es mi <em>___</em>.', fr:'Le mari de ma sœur est mon beau-frère.', o:['cuñado','suegro','primo','sobrino'], a:'cuñado', why:'El cuñado, la cuñada : le beau-frère, la belle-sœur.', es:{why:'El cuñado, la cuñada: el esposo de tu hermana, la hermana de tu esposo…'}}
  ],
  serestar: [
    {t:'qcm', q:'Mi madre <em>___</em> colombiana.', fr:'Ma mère est colombienne.', o:['es','está'], a:'es', why:'Origine et nationalité : ser.', es:{why:'Origen y nacionalidad: ser.'}},
    {t:'qcm', q:'Hoy <em>___</em> muy cansado.', fr:"Aujourd'hui je suis très fatigué.", o:['soy','estoy'], a:'estoy', why:'État passager : estar.', es:{why:'Estado pasajero: estar.'}},
    {t:'qcm', q:'Cartagena <em>___</em> en la costa.', fr:'Carthagène est sur la côte.', o:['es','está'], a:'está', why:"Localisation d'un lieu ou d'un objet : estar.", es:{why:'Ubicación de un lugar o de un objeto: estar.'}},
    {t:'qcm', q:'La clase <em>___</em> a las seis.', fr:'Le cours est à six heures.', o:['es','está'], a:'es', why:"L'heure et le moment d'un événement : ser.", es:{why:'La hora y el momento de un evento: ser.'}},
    {t:'qcm', q:'Nosotros <em>___</em> profesores.', fr:'Nous sommes professeurs.', o:['somos','estamos'], a:'somos', why:'Profession : ser.', es:{why:'Profesión: ser.'}},
    {t:'qcm', q:'La sopa <em>___</em> fría.', fr:'La soupe est froide.', o:['es','está'], a:'está', why:"Ici c'est un état (elle a refroidi) : estar.", es:{why:'Aquí es un estado (se enfrió): estar.'}}
  ],
  silabas: [
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«sol»</em>?', fr:'Combien de syllabes dans « sol » ?', o:['1','2','3','4'], a:'1', why:'sol : une seule syllabe.', es:{fr:'Cuenta los golpes de voz.', why:'sol: una sola sílaba.'}},
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«mesa»</em>?', fr:'Combien de syllabes dans « mesa » ?', o:['1','2','3','4'], a:'2', why:'me-sa : deux syllabes.', es:{fr:'Cuenta los golpes de voz.', why:'me-sa: dos sílabas.'}},
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«ventana»</em>?', fr:'Combien de syllabes dans « ventana » ?', o:['1','2','3','4'], a:'3', why:'ven-ta-na : trois syllabes.', es:{fr:'Cuenta los golpes de voz.', why:'ven-ta-na: tres sílabas.'}},
    {t:'qcm', q:'¿Cuántas sílabas tiene <em>«mariposa»</em>?', fr:'Combien de syllabes dans « mariposa » ?', o:['2','3','4','5'], a:'4', why:'ma-ri-po-sa : quatre syllabes.', es:{fr:'Cuenta los golpes de voz.', why:'ma-ri-po-sa: cuatro sílabas.'}},
    {t:'fill', q:'Separa <em>«libro»</em> en sílabas.', fr:'Écrivez les syllabes séparées par des tirets.', a:'li-bro', why:'li-bro : la consonne + r reste groupée (br).', es:{fr:'Escribe las sílabas separadas por guiones.', why:'li-bro: la consonante + r van juntas (br).'}},
    {t:'fill', q:'Separa <em>«naranja»</em> en sílabas.', fr:'Écrivez les syllabes séparées par des tirets.', a:'na-ran-ja', why:'na-ran-ja : une voyelle au cœur de chaque syllabe.', es:{fr:'Escribe las sílabas separadas por guiones.', why:'na-ran-ja: una vocal en el centro de cada sílaba.'}}
  ],
  // ——— Niveau avancé (B1 à C1) : conjugacion-avanzada.html ———
  subjpres: [
    {t:'qcm', q:'Quiero que tú <em>___</em> conmigo.', fr:'Je veux que tu viennes avec moi.', o:['vienes','vengas','vendrás','venías'], a:'vengas', why:'Querer que + subjonctif. Venir → yo vengo → que tú vengas.', es:{why:'Querer que + subjuntivo. Venir → yo vengo → que tú vengas.'}},
    {t:'fill', q:'Ojalá que mañana no <em>___</em> (llover).', fr:"Pourvu qu'il ne pleuve pas demain.", a:'llueva', why:'Ojalá est toujours suivi du subjonctif. Llover diphtongue : llueva.', es:{why:'Ojalá siempre va con subjuntivo. Llover diptonga: llueva.'}},
    {t:'fill', q:'Es importante que ustedes <em>___</em> (llegar) a tiempo.', fr:"Il est important que vous arriviez à l'heure.", a:'lleguen', why:'Verbe en -ar → terminaisons en -e. Le g devient gu devant e : lleguen.', es:{why:'Verbo en -ar → terminaciones en -e. La g se vuelve gu delante de e: lleguen.'}},
    {t:'qcm', q:'Te llamo cuando <em>___</em> a la casa.', fr:"Je t'appelle quand j'arrive à la maison.", o:['llego','llegaré','llegue','llegué'], a:'llegue', why:'Cuando + action à venir → subjonctif : « cuando llegue », et non le futur comme en français.', es:{why:'Cuando + acción futura → subjuntivo: «cuando llegue», y no el futuro como en francés.'}},
    {t:'fill', q:'No creo que él <em>___</em> (tener) razón.', fr:"Je ne crois pas qu'il ait raison.", a:'tenga', why:'No creo que + subjonctif. Tener → yo tengo → que él tenga.', es:{why:'No creo que + subjuntivo. Tener → yo tengo → que él tenga.'}},
    {t:'fill', q:'Espero que ustedes <em>___</em> (ser) muy felices.', fr:'J\'espère que vous serez très heureux.', a:'sean', why:'Esperar que + subjonctif. Ser est irrégulier : sea, seas, sea, seamos, sean.', es:{why:'Esperar que + subjuntivo. Ser es irregular: sea, seas, sea, seamos, sean.'}},
    {t:'qcm', q:'Busco un apartamento que <em>___</em> cerca del centro.', fr:'Je cherche un appartement qui soit près du centre.', o:['está','estaba','esté','estará'], a:'esté', why:"On cherche un appartement qu'on ne connaît pas encore : subjonctif. Estar → esté, avec un accent.", es:{why:'Buscamos un apartamento que todavía no conocemos: subjuntivo. Estar → esté, con tilde.'}},
    {t:'fill', q:'Mi mamá me pide que <em>___</em> (hacer) la tarea.', fr:'Ma mère me demande de faire mes devoirs.', a:'haga', why:'Pedir que + subjonctif. Hacer → yo hago → que yo haga. « La tarea » : les devoirs, en Colombie.', es:{why:'Pedir que + subjuntivo. Hacer → yo hago → que yo haga. «La tarea»: los deberes, en Colombia.'}}
  ],
  subjimp: [
    {t:'qcm', q:'Si yo <em>___</em> rico, viajaría por toda Colombia.', fr:'Si j\'étais riche, je voyagerais dans toute la Colombie.', o:['soy','era','sería','fuera'], a:'fuera', why:'Si + hypothèse irréelle → subjonctif imparfait (fuera), puis conditionnel (viajaría).', es:{why:'Si + hipótesis irreal → imperfecto de subjuntivo (fuera), luego condicional (viajaría).'}},
    {t:'fill', q:'Me pidió que le <em>___</em> (ayudar).', fr:"Il m'a demandé de l'aider.", a:'ayudara', alt:['ayudase'], why:'Pedir au passé → subjonctif imparfait : ayudara. La forme ayudase existe aussi, plus rare en Colombie.', es:{why:'Pedir en pasado → imperfecto de subjuntivo: ayudara. La forma ayudase también existe, menos usada en Colombia.'}},
    {t:'fill', q:'Quería que nosotros <em>___</em> (venir) temprano.', fr:'Il voulait que nous venions tôt.', a:'viniéramos', alt:['viniésemos'], why:'On part du passé simple (vinieron → vinie-) et on ajoute -ramos. Accent avec nosotros : viniéramos.', es:{why:'Se parte del pretérito (vinieron → vinie-) y se agrega -ramos. Con nosotros lleva tilde: viniéramos.'}},
    {t:'qcm', q:'Ojalá <em>___</em> tiempo para verte.', fr:'Si seulement j\'avais le temps de te voir.', o:['tengo','tuviera','tenga','tendría'], a:'tuviera', why:'Ojalá + subjonctif imparfait : un souhait peu probable. Tener → tuvieron → tuviera.', es:{why:'Ojalá + imperfecto de subjuntivo: un deseo poco probable. Tener → tuvieron → tuviera.'}},
    {t:'fill', q:'Me sorprendió que ellos no <em>___</em> (decir) nada.', fr:"Ça m'a surpris qu'ils ne disent rien.", a:'dijeran', alt:['dijesen'], why:'Decir → dijeron → dijeran, sans i après le j.', es:{why:'Decir → dijeron → dijeran, sin i después de la j.'}},
    {t:'qcm', q:'Habla como si lo <em>___</em> todo.', fr:"Il parle comme s'il savait tout.", o:['sabe','sabía','supiera','sabría'], a:'supiera', why:'Como si est toujours suivi du subjonctif imparfait. Saber → supieron → supiera.', es:{why:'Como si siempre va con imperfecto de subjuntivo. Saber → supieron → supiera.'}},
    {t:'fill', q:'Era necesario que tú <em>___</em> (ir) al médico.', fr:'Il fallait que tu ailles chez le médecin.', a:'fueras', alt:['fueses'], why:'Ir et ser ont la même forme : fuera, fueras, fuera… (de fueron).', es:{why:'Ir y ser tienen la misma forma: fuera, fueras, fuera… (de fueron).'}},
    {t:'fill', q:'Te lo expliqué para que lo <em>___</em> (entender).', fr:'Je te l\'ai expliqué pour que tu le comprennes.', a:'entendieras', alt:['entendieses'], why:'Para que + subjonctif ; au passé, subjonctif imparfait. Entender → entendieron → entendieras.', es:{why:'Para que + subjuntivo; en pasado, imperfecto de subjuntivo. Entender → entendieron → entendieras.'}}
  ],
  condicional: [
    {t:'qcm', q:'¿<em>___</em> pasarme la sal, por favor?', fr:'Pourriez-vous me passer le sel, s\'il vous plaît ?', o:['Podré','Podría','Pudo','Pueda'], a:'Podría', why:'Le conditionnel rend une demande plus polie. Poder → radical podr- : podría.', es:{why:'El condicional hace más amable un pedido. Poder → raíz podr-: podría.'}},
    {t:'fill', q:'Yo en tu lugar no <em>___</em> (decir) nada.', fr:'À ta place, je ne dirais rien.', a:'diría', why:'Decir → radical dir- : diría, dirías… avec un accent sur le í.', es:{why:'Decir → raíz dir-: diría, dirías… con tilde en la í.'}},
    {t:'fill', q:'Nos <em>___</em> (gustar) conocer Cartagena.', fr:'Nous aimerions connaître Carthagène.', a:'gustaría', why:'Gustar au conditionnel : me gustaría, nos gustaría…', es:{why:'Gustar en condicional: me gustaría, nos gustaría…'}},
    {t:'qcm', q:'Si tuviera tiempo, <em>___</em> a bailar salsa.', fr:"Si j'avais le temps, j'apprendrais à danser la salsa.", o:['aprendo','aprendería','aprendiera','aprenderé'], a:'aprendería', why:'Si + subjonctif imparfait, puis conditionnel dans la principale.', es:{why:'Si + imperfecto de subjuntivo, y luego condicional en la oración principal.'}},
    {t:'fill', q:'¿Qué <em>___</em> (hacer) tú con un millón de pesos?', fr:'Que ferais-tu avec un million de pesos ?', a:'harías', why:'Hacer → radical har- : haría, harías…', es:{why:'Hacer → raíz har-: haría, harías…'}},
    {t:'fill', q:'Ellos me dijeron que <em>___</em> (venir) el sábado.', fr:"Ils m'ont dit qu'ils viendraient samedi.", a:'vendrían', why:'Le futur dans le passé se dit au conditionnel. Venir → vendr- : vendrían.', es:{why:'El futuro visto desde el pasado se dice en condicional. Venir → vendr-: vendrían.'}},
    {t:'qcm', q:'Ustedes <em>___</em> salir más temprano.', fr:'Vous devriez partir plus tôt.', o:['debería','deberían','deberíamos','deberé'], a:'deberían', why:'Deber au conditionnel donne un conseil. Ustedes se conjugue comme ellos : deberían.', es:{why:'Deber en condicional sirve para aconsejar. Ustedes se conjuga como ellos: deberían.'}},
    {t:'fill', q:'Yo no <em>___</em> (saber) qué decirte.', fr:'Je ne saurais pas quoi te dire.', a:'sabría', why:'Saber → radical sabr- : sabría.', es:{why:'Saber → raíz sabr-: sabría.'}}
  ],
  compuestos: [
    {t:'qcm', q:'Cuando llegué, el tren ya <em>___</em>.', fr:"Quand je suis arrivé, le train était déjà parti.", o:['salió','ha salido','había salido','habría salido'], a:'había salido', why:"Plus-que-parfait : une action antérieure à une autre action passée. Haber à l'imparfait + participe.", es:{why:'Pluscuamperfecto: una acción anterior a otra acción pasada. Haber en imperfecto + participio.'}},
    {t:'fill', q:'Para el lunes, ya <em>___</em> (terminar, yo) el informe.', fr:"D'ici lundi, j'aurai déjà fini le rapport.", a:'habré terminado', why:'Futur antérieur : habré, habrás, habrá… + participe.', es:{why:'Futuro perfecto: habré, habrás, habrá… + participio.'}},
    {t:'fill', q:'Si me hubieras llamado, te <em>___</em> (ayudar, yo).', fr:"Si tu m'avais appelé, je t'aurais aidé.", a:'habría ayudado', alt:['hubiera ayudado','hubiese ayudado'], why:'Conditionnel passé : habría + participe. On entend aussi « hubiera ayudado », très courant en Colombie.', es:{why:'Condicional compuesto: habría + participio. También se oye «hubiera ayudado», muy común en Colombia.'}},
    {t:'qcm', q:'Si <em>___</em> antes, habríamos llegado a tiempo.', fr:"Si nous étions partis plus tôt, nous serions arrivés à l'heure.", o:['habíamos salido','hubiéramos salido','habríamos salido','saliéramos'], a:'hubiéramos salido', why:'Irréel du passé : si + subjonctif plus-que-parfait (hubiera + participe). Jamais de conditionnel après si.', es:{why:'Irreal del pasado: si + pluscuamperfecto de subjuntivo (hubiera + participio). Nunca condicional después de si.'}},
    {t:'fill', q:'No sabía que ustedes ya <em>___</em> (ver) la película.', fr:'Je ne savais pas que vous aviez déjà vu le film.', a:'habían visto', why:'Plus-que-parfait : habían + participe irrégulier visto.', es:{why:'Pluscuamperfecto: habían + participio irregular visto.'}},
    {t:'qcm', q:'¿Dónde estará Juan? <em>___</em> el bus.', fr:'Où peut bien être Juan ? Il aura raté le bus.', o:['Había perdido','Habrá perdido','Haya perdido','Hubo perdido'], a:'Habrá perdido', why:'Le futur antérieur sert aussi à faire une supposition sur le passé : il a sans doute raté le bus.', es:{why:'El futuro perfecto también sirve para suponer algo del pasado: seguramente perdió el bus.'}},
    {t:'fill', q:'Ojalá <em>___</em> (estudiar, yo) más en el colegio.', fr:"Si seulement j'avais étudié davantage à l'école.", a:'hubiera estudiado', alt:['hubiese estudiado'], why:'Ojalá + subjonctif plus-que-parfait : un regret sur le passé.', es:{why:'Ojalá + pluscuamperfecto de subjuntivo: un lamento sobre el pasado.'}},
    {t:'fill', q:'Le dije que ya <em>___</em> (hacer, yo) las compras.', fr:"Je lui ai dit que j'avais déjà fait les courses.", a:'había hecho', why:'Au discours rapporté, le passé composé devient plus-que-parfait. Hacer → hecho.', es:{why:'En estilo indirecto, el pretérito perfecto pasa a pluscuamperfecto. Hacer → hecho.'}}
  ],

  // ——— Niveau avancé : gramatica-avanzada.html ———
  indsubj: [
    {t:'qcm', q:'Creo que ella <em>___</em> razón.', fr:"Je crois qu'elle a raison.", o:['tiene','tenga'], a:'tiene', why:'Creer que, à la forme affirmative → indicatif.', es:{why:'Creer que, en forma afirmativa → indicativo.'}},
    {t:'qcm', q:'No creo que ella <em>___</em> razón.', fr:"Je ne crois pas qu'elle ait raison.", o:['tiene','tenga'], a:'tenga', why:'No creer que → subjonctif : le doute appelle le subjonctif.', es:{why:'No creer que → subjuntivo: la duda pide subjuntivo.'}},
    {t:'qcm', q:'Aunque <em>___</em>, vamos a salir.', fr:"Même s'il pleut, nous allons sortir.", o:['llueve','llueva'], a:'llueva', why:"Aunque + subjonctif : « même si », on ne sait pas encore s'il pleuvra.", es:{why:'Aunque + subjuntivo: todavía no sabemos si va a llover.'}},
    {t:'qcm', q:'Aunque <em>___</em>, salimos a caminar.', fr:'Il pleuvait, et pourtant nous sommes sortis marcher.', o:['llovía','lloviera'], a:'llovía', why:'Aunque + indicatif : la pluie est un fait réel, et on est sorti malgré tout.', es:{why:'Aunque + indicativo: la lluvia es un hecho real, y aun así salimos.'}},
    {t:'qcm', q:'Es obvio que el español <em>___</em> útil.', fr:"Il est évident que l'espagnol est utile.", o:['es','sea'], a:'es', why:'Es obvio, es verdad, es cierto que → indicatif : on affirme une certitude.', es:{why:'Es obvio, es verdad, es cierto que → indicativo: se afirma una certeza.'}},
    {t:'qcm', q:'Es posible que <em>___</em> tarde.', fr:"Il est possible que j'arrive en retard.", o:['llego','llegue'], a:'llegue', why:'Es posible, es probable que → subjonctif.', es:{why:'Es posible, es probable que → subjuntivo.'}},
    {t:'qcm', q:'Cuando <em>___</em> pequeña, vivía en Cali.', fr:'Quand j\'étais petite, je vivais à Cali.', o:['era','fuera'], a:'era', why:'Cuando + passé réel → indicatif. Le subjonctif ne sert qu\'avec une action à venir.', es:{why:'Cuando + pasado real → indicativo. El subjuntivo solo se usa con una acción futura.'}},
    {t:'qcm', q:'Tengo una amiga que <em>___</em> chino.', fr:'J\'ai une amie qui parle chinois.', o:['habla','hable'], a:'habla', why:'Cette amie existe : indicatif. Comparez : « busco a alguien que hable chino » (une personne encore inconnue → subjonctif).', es:{why:'Esa amiga existe: indicativo. Compara: «busco a alguien que hable chino» (una persona aún desconocida → subjuntivo).'}},
    {t:'qcm', q:'Llámame en cuanto <em>___</em> la noticia.', fr:'Appelle-moi dès que tu as la nouvelle.', o:['sabes','sepas'], a:'sepas', why:'En cuanto + action à venir → subjonctif. Saber → sepa, sepas…', es:{why:'En cuanto + acción futura → subjuntivo. Saber → sepa, sepas…'}},
    {t:'qcm', q:'Me alegra que <em>___</em> aquí.', fr:'Je suis content que tu sois là.', o:['estás','estés'], a:'estés', why:'Les sentiments (me alegra, me molesta, me sorprende que…) → subjonctif.', es:{why:'Los sentimientos (me alegra, me molesta, me sorprende que…) → subjuntivo.'}}
  ],
  si: [
    {t:'qcm', q:'Si <em>___</em> tiempo mañana, te llamo.', fr:"Si j'ai le temps demain, je t'appelle.", o:['tenga','tengo','tuviera','tendré'], a:'tengo', why:'Condition possible : si + présent de l\'indicatif. Jamais de futur ni de subjonctif présent après si.', es:{why:'Condición posible: si + presente de indicativo. Nunca futuro ni presente de subjuntivo después de si.'}},
    {t:'fill', q:'Si <em>___</em> (poder, yo), viviría en Medellín.', fr:'Si je pouvais, je vivrais à Medellín.', a:'pudiera', alt:['pudiese'], why:'Hypothèse irréelle au présent : si + subjonctif imparfait. Poder → pudieron → pudiera.', es:{why:'Hipótesis irreal en el presente: si + imperfecto de subjuntivo. Poder → pudieron → pudiera.'}},
    {t:'qcm', q:'Si hubieras estudiado, <em>___</em> el examen.', fr:"Si tu avais étudié, tu aurais réussi l'examen.", o:['habías pasado','pasarías','habrías pasado','pasaste'], a:'habrías pasado', why:'Irréel du passé : si + hubiera + participe, puis habría + participe.', es:{why:'Irreal del pasado: si + hubiera + participio, luego habría + participio.'}},
    {t:'fill', q:'Si <em>___</em> (llover), no salimos.', fr:"S'il pleut, nous ne sortons pas.", a:'llueve', why:'Condition réelle : si + présent. Llover diphtongue : llueve.', es:{why:'Condición real: si + presente. Llover diptonga: llueve.'}},
    {t:'qcm', q:'Si yo <em>___</em> tú, aceptaría el trabajo.', fr:"Si j'étais toi, j'accepterais le travail.", o:['era','sería','fuera','soy'], a:'fuera', why:'« Si yo fuera tú » : la formule pour donner un conseil. Jamais « si sería ».', es:{why:'«Si yo fuera tú»: la fórmula para dar un consejo. Nunca «si sería».'}},
    {t:'fill', q:'Si me <em>___</em> (decir, tú) la verdad, no me habría enojado.', fr:"Si tu m'avais dit la vérité, je ne me serais pas fâché.", a:'hubieras dicho', alt:['hubieses dicho'], why:'Irréel du passé : hubieras + participe irrégulier dicho.', es:{why:'Irreal del pasado: hubieras + participio irregular dicho.'}},
    {t:'qcm', q:'Si <em>___</em> a Bogotá, ponte una chaqueta: hace frío.', fr:'Si tu vas à Bogotá, mets une veste : il fait froid.', o:['vayas','fueras','vas','irás'], a:'vas', why:'Si + présent, puis un impératif : un conseil pour une situation possible.', es:{why:'Si + presente, y luego un imperativo: un consejo para una situación posible.'}},
    {t:'fill', q:'Si <em>___</em> (saber, yo) bailar, iría contigo a la rumba.', fr:"Si je savais danser, j'irais avec toi en soirée.", a:'supiera', alt:['supiese'], why:'Saber → supieron → supiera. « La rumba » : la fête, la soirée, en Colombie.', es:{why:'Saber → supieron → supiera. «La rumba»: la fiesta, en Colombia.'}}
  ],
  conectores: [
    {t:'qcm', q:'Estudió mucho; <em>___</em>, no pasó el examen.', fr:"Il a beaucoup étudié ; pourtant, il n'a pas réussi l'examen.", o:['por lo tanto','sin embargo','es decir','además'], a:'sin embargo', why:'Sin embargo (cependant, pourtant) marque une opposition.', es:{why:'Sin embargo marca una oposición.'}},
    {t:'qcm', q:'Llovió toda la noche; <em>___</em>, cancelaron el partido.', fr:'Il a plu toute la nuit ; par conséquent, le match a été annulé.', o:['en cambio','aun así','por lo tanto','mientras'], a:'por lo tanto', why:'Por lo tanto (donc, par conséquent) introduit une conséquence.', es:{why:'Por lo tanto introduce una consecuencia.'}},
    {t:'qcm', q:'Te presto el carro <em>___</em> lo cuides.', fr:'Je te prête la voiture à condition que tu en prennes soin.', o:['porque','con tal de que','ya que','así que'], a:'con tal de que', why:'Con tal de que (à condition que) est toujours suivi du subjonctif.', es:{why:'Con tal de que (a condición de que) siempre va con subjuntivo.'}},
    {t:'qcm', q:'<em>___</em> no tengo tiempo, no voy a ir.', fr:"Comme je n'ai pas le temps, je ne vais pas y aller.", o:['Porque','Aunque','Como','Sino'], a:'Como', why:'En début de phrase, la cause se dit « como », pas « porque ».', es:{why:'Al principio de la frase, la causa se dice con «como», no con «porque».'}},
    {t:'qcm', q:'No es colombiano, <em>___</em> venezolano.', fr:"Il n'est pas colombien, mais vénézuélien.", o:['pero','sino','sin embargo','en cambio'], a:'sino', why:'Après une négation, pour corriger : sino (« mais plutôt »).', es:{why:'Después de una negación, para corregir: sino.'}},
    {t:'qcm', q:'A mí me encanta el café; mi hermana, <em>___</em>, prefiere el té.', fr:"Moi, j'adore le café ; ma sœur, en revanche, préfère le thé.", o:['por eso','o sea','en cambio','incluso'], a:'en cambio', why:'En cambio (en revanche) oppose deux personnes ou deux choses.', es:{why:'En cambio opone dos personas o dos cosas.'}},
    {t:'qcm', q:'Hace frío; <em>___</em>, voy a salir a correr.', fr:'Il fait froid ; malgré tout, je vais aller courir.', o:['así que','aun así','puesto que','o sea'], a:'aun así', why:'Aun así (malgré tout, quand même) : on le fait malgré l\'obstacle.', es:{why:'Aun así: lo hacemos a pesar del obstáculo.'}},
    {t:'qcm', q:'Habla español, inglés e <em>___</em> un poco de japonés.', fr:'Il parle espagnol, anglais et même un peu de japonais.', o:['sino','en cambio','incluso','por lo tanto'], a:'incluso', why:'Incluso (même) ajoute un élément surprenant. Et « y » devient « e » devant un mot qui commence par i.', es:{why:'Incluso agrega un elemento sorprendente. Y «y» se vuelve «e» delante de una palabra que empieza por i.'}}
  ],
  indirecto: [
    {t:'fill', q:'Ana: «Estoy cansada.» → Ana dijo que <em>___</em> (estar) cansada.', say:'Ana dijo que estaba cansada.', fr:"Ana a dit qu'elle était fatiguée.", a:'estaba', why:'Au discours rapporté au passé, le présent devient imparfait.', es:{why:'En estilo indirecto en pasado, el presente pasa a imperfecto.'}},
    {t:'fill', q:'Luis: «Iré mañana.» → Luis dijo que <em>___</em> (ir) al día siguiente.', say:'Luis dijo que iría al día siguiente.', fr:"Luis a dit qu'il irait le lendemain.", a:'iría', why:'Le futur devient conditionnel. Et « mañana » devient « al día siguiente ».', es:{why:'El futuro pasa a condicional. Y «mañana» se vuelve «al día siguiente».'}},
    {t:'fill', q:'Mi mamá: «Llama a tu abuela.» → Mi mamá me pidió que <em>___</em> (llamar) a mi abuela.', say:'Mi mamá me pidió que llamara a mi abuela.', fr:"Ma mère m'a demandé d'appeler ma grand-mère.", a:'llamara', alt:['llamase'], why:'Un ordre rapporté au passé → subjonctif imparfait.', es:{why:'Una orden contada en pasado → imperfecto de subjuntivo.'}},
    {t:'fill', q:'Pedro: «He perdido las llaves.» → Pedro dijo que <em>___</em> (perder) las llaves.', say:'Pedro dijo que había perdido las llaves.', fr:"Pedro a dit qu'il avait perdu les clés.", a:'había perdido', why:'Le passé composé devient plus-que-parfait.', es:{why:'El pretérito perfecto pasa a pluscuamperfecto.'}},
    {t:'qcm', q:'El profe: «¿Entienden?» → El profe preguntó <em>___</em> entendíamos.', say:'El profe preguntó si entendíamos.', fr:'Le prof a demandé si nous comprenions.', o:['que','si','qué','cuál'], a:'si', why:'Une question fermée (réponse oui ou non) se rapporte avec « si ».', es:{why:'Una pregunta cerrada (respuesta sí o no) se cuenta con «si».'}},
    {t:'fill', q:'Carlos: «¿Dónde vives?» → Carlos me preguntó dónde <em>___</em> (vivir).', say:'Carlos me preguntó dónde vivía.', fr:"Carlos m'a demandé où je vivais.", a:'vivía', why:'Le mot interrogatif reste (dónde, avec son accent) et le présent devient imparfait.', es:{why:'La palabra interrogativa se mantiene (dónde, con tilde) y el presente pasa a imperfecto.'}},
    {t:'fill', q:'Sofía: «Viví en Cali.» → Sofía contó que <em>___</em> (vivir) en Cali.', say:'Sofía contó que había vivido en Cali.', fr:"Sofía a raconté qu'elle avait vécu à Cali.", a:'había vivido', alt:['vivió'], why:'Le passé simple devient plus-que-parfait. À l\'oral, on le garde souvent : « contó que vivió en Cali ».', es:{why:'El pretérito indefinido pasa a pluscuamperfecto. Hablando, muchas veces se conserva: «contó que vivió en Cali».'}},
    {t:'fill', q:'Juana: «No vengan tarde.» → Juana nos dijo que no <em>___</em> (venir) tarde.', say:'Juana nos dijo que no viniéramos tarde.', fr:'Juana nous a dit de ne pas venir tard.', a:'viniéramos', alt:['viniésemos'], why:'Un ordre rapporté au passé → subjonctif imparfait : viniéramos.', es:{why:'Una orden contada en pasado → imperfecto de subjuntivo: viniéramos.'}}
  ],

  // ——— Expressions : expresiones.html (options en français : ol:'fr') ———
  modismos: [
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«estar en las nubes»</em>?', fr:'Mot à mot : être dans les nuages.', o:['être très heureux','être distrait, dans la lune','voyager en avion','avoir la tête dure'], a:'être distrait, dans la lune', why:'Estar en las nubes : ne pas faire attention, rêvasser.', es:{ol:'es', fr:'Alguien que no presta atención…', o:['estar muy feliz','estar distraído','viajar en avión','ser terco'], a:'estar distraído', why:'Estar en las nubes: no prestar atención, soñar despierto.'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«costar un ojo de la cara»</em>?', fr:"Mot à mot : coûter un œil du visage.", o:['faire très mal','être très beau','coûter les yeux de la tête','ne rien valoir'], a:'coûter les yeux de la tête', why:'Costar un ojo de la cara : coûter très cher. Le français dit presque pareil !', es:{ol:'es', fr:'Hablando de un precio…', o:['doler mucho','ser muy bonito','ser carísimo','no valer nada'], a:'ser carísimo', why:'Costar un ojo de la cara: costar muchísimo. ¡En francés se dice casi igual: «coûter les yeux de la tête»!'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«tomarle el pelo a alguien»</em>?', fr:'Mot à mot : prendre les cheveux à quelqu\'un.', o:["faire marcher quelqu'un","couper les cheveux de quelqu'un","se disputer avec quelqu'un","voler quelqu'un"], a:"faire marcher quelqu'un", why:'Tomar el pelo : faire croire une chose fausse pour rire. « ¿Me estás tomando el pelo? » : tu te moques de moi ?', es:{ol:'es', fr:'Una broma…', o:['burlarse de alguien','cortarle el pelo a alguien','pelear con alguien','robarle a alguien'], a:'burlarse de alguien', why:'Tomar el pelo: hacer creer algo falso para reírse. «¿Me estás tomando el pelo?»'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«no tener pelos en la lengua»</em>?', fr:'Mot à mot : ne pas avoir de poils sur la langue.', o:['ne pas savoir parler','être timide','mentir souvent','dire franchement ce qu\'on pense'], a:"dire franchement ce qu'on pense", why:'No tener pelos en la lengua : parler sans détour. En français : ne pas avoir la langue dans sa poche.', es:{ol:'es', fr:'Una persona muy directa…', o:['no saber hablar','ser tímido','mentir a menudo','decir lo que piensa sin rodeos'], a:'decir lo que piensa sin rodeos', why:'No tener pelos en la lengua: hablar con franqueza. En francés: «ne pas avoir la langue dans sa poche».'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«ser pan comido»</em>?', fr:'Mot à mot : être du pain mangé.', o:['être très facile','avoir déjà mangé','être pauvre','être terminé'], a:'être très facile', why:'Ser pan comido : c\'est du gâteau, c\'est très facile.', es:{ol:'es', fr:'Un examen, una tarea…', o:['ser muy fácil','haber comido ya','ser pobre','estar terminado'], a:'ser muy fácil', why:'Ser pan comido: ser facilísimo.'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«meter la pata»</em>?', fr:'Mot à mot : mettre la patte.', o:['se mêler de tout','faire une gaffe','marcher vite','se blesser au pied'], a:'faire une gaffe', why:'Meter la pata : faire une bêtise, une gaffe.', es:{ol:'es', fr:'Un error…', o:['meterse en todo','equivocarse, cometer una imprudencia','caminar rápido','lastimarse el pie'], a:'equivocarse, cometer una imprudencia', why:'Meter la pata: hacer o decir algo inoportuno.'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«echar una mano»</em>?', fr:'Mot à mot : jeter une main.', o:['frapper quelqu\'un','dire au revoir','donner un coup de main','abandonner'], a:'donner un coup de main', why:'Echar una mano : aider. « ¿Me echas una mano? » : tu me donnes un coup de main ?', es:{ol:'es', fr:'Entre amigos…', o:['pegarle a alguien','despedirse','ayudar','rendirse'], a:'ayudar', why:'Echar una mano: ayudar. «¿Me echas una mano?»'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«ponerse las pilas»</em>?', fr:'Mot à mot : se mettre les piles.', o:["s'énerver",'être fatigué','se faire beau','se secouer, se mettre au travail'], a:'se secouer, se mettre au travail', why:'Ponerse las pilas : se motiver, s\'y mettre sérieusement. Très courant en Colombie.', es:{ol:'es', fr:'Antes de un examen…', o:['enojarse','estar cansado','arreglarse','motivarse, ponerse a trabajar en serio'], a:'motivarse, ponerse a trabajar en serio', why:'Ponerse las pilas: animarse y esforzarse. Muy común en Colombia.'}}
  ],
  colombia: [
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¡Qué pena con usted!»</em>?', fr:'Une phrase entendue partout en Colombie.', o:['Quelle tristesse pour vous !','Excusez-moi, je suis désolé.','Vous me faites de la peine.','Quelle honte !'], a:'Excusez-moi, je suis désolé.', why:'« Qué pena » sert à s\'excuser poliment, pas à parler de tristesse.', es:{ol:'es', fr:'Una frase que se oye en toda Colombia.', o:['¡Qué tristeza por usted!','Disculpe, lo siento.','Usted me da lástima.','¡Qué vergüenza!'], a:'Disculpe, lo siento.', why:'«Qué pena» sirve para disculparse con cortesía, no para hablar de tristeza.'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¿Me regala un tinto?»</em>?', fr:'Au comptoir, le matin.', o:['Vous me servez un petit café noir ?',"Vous m'offrez un verre de vin rouge ?","Vous me donnez de l'encre ?",'Vous me faites un cadeau ?'], a:'Vous me servez un petit café noir ?', why:'En Colombie, « un tinto » est un petit café noir, et « me regala » est une façon polie de commander, même quand on paie.', es:{ol:'es', fr:'En el mostrador, por la mañana.', o:['¿Me sirve un café negro?','¿Me invita a una copa de vino tinto?','¿Me da tinta?','¿Me hace un regalo?'], a:'¿Me sirve un café negro?', why:'En Colombia, «un tinto» es un café negro pequeño, y «me regala» es una forma amable de pedir, aunque uno pague.'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¿Qué más, parce?»</em>?', fr:'Entre amis, surtout à Medellín.', o:["Quoi d'autre, mon père ?",'Ça va, mon pote ?','Et ensuite, mon frère ?',"Tu veux quoi d'autre ?"], a:'Ça va, mon pote ?', why:'« ¿Qué más? » veut dire « ça va ? ». Parce (de parcero) : mon pote.', es:{ol:'es', fr:'Entre amigos, sobre todo en Medellín.', o:['¿Qué otra cosa, papá?','¿Cómo vas, amigo?','¿Y después, hermano?','¿Qué más quieres?'], a:'¿Cómo vas, amigo?', why:'«¿Qué más?» quiere decir «¿cómo estás?». Parce (de parcero): amigo.'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¡Qué chévere!»</em>?', fr:'Une réaction très colombienne.', o:["C'est cher !",'Quel dommage !','Super, trop bien !','Quelle chaleur !'], a:'Super, trop bien !', why:'Chévere : génial, sympa. Très utilisé en Colombie et au Venezuela.', es:{ol:'es', fr:'Una reacción muy colombiana.', o:['¡Qué caro!','¡Qué lástima!','¡Qué bien, genial!','¡Qué calor!'], a:'¡Qué bien, genial!', why:'Chévere: genial, buenísimo. Muy usado en Colombia y en Venezuela.'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«Tengo un guayabo terrible»</em>?', fr:'Le lendemain d\'une rumba.', o:["J'ai très faim.","J'ai une sacrée gueule de bois.","J'ai un mal de dents terrible.","J'ai une énorme goyave."], a:"J'ai une sacrée gueule de bois.", why:'El guayabo : la gueule de bois. Ailleurs, on dit « la resaca » ou « la cruda ».', es:{ol:'es', fr:'Al día siguiente de una rumba.', o:['Tengo mucha hambre.','Tengo una resaca tremenda.','Tengo un dolor de muela terrible.','Tengo una guayaba enorme.'], a:'Tengo una resaca tremenda.', why:'El guayabo: la resaca. En México dicen «la cruda».'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«No dé papaya»</em>?', fr:'Un conseil que tout Colombien vous donnera.', o:['Ne mangez pas de papaye.','Ne soyez pas gourmand.','Ne tentez pas le diable, ne vous exposez pas.','Ne dites rien.'], a:'Ne tentez pas le diable, ne vous exposez pas.', why:'Dar papaya : se mettre en situation de se faire avoir, par exemple en laissant son téléphone à la vue de tous.', es:{ol:'es', fr:'Un consejo que le dará cualquier colombiano.', o:['No coma papaya.','No sea goloso.','No se exponga, no se ponga en riesgo.','No diga nada.'], a:'No se exponga, no se ponga en riesgo.', why:'Dar papaya: ponerse en situación de que lo engañen o lo roben, por ejemplo dejando el celular a la vista.'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«Ese plan está bacano»</em>?', fr:'« Un plan » : une sortie, une activité.', o:['Cette sortie est risquée.','Cette sortie est trop chère.','Cette sortie est ennuyeuse.','Cette sortie est géniale.'], a:'Cette sortie est géniale.', why:'Bacano : très bien, génial. Et « un plan », c\'est ce qu\'on prévoit de faire.', es:{ol:'es', fr:'«Un plan»: una salida, una actividad.', o:['Ese plan es arriesgado.','Ese plan es muy caro.','Ese plan es aburrido.','Ese plan es genial.'], a:'Ese plan es genial.', why:'Bacano: muy bueno, genial. Y «un plan» es lo que uno tiene pensado hacer.'}},
    {t:'qcm', ol:'fr', q:'¿Qué quiere decir <em>«¿Vamos? —¡De una!»</em>?', fr:'Une réponse enthousiaste.', o:['Allons-y, tout de suite !','Une seule fois !','Une seule personne !','Plus tard !'], a:'Allons-y, tout de suite !', why:'« De una » : tout de suite, sans hésiter.', es:{ol:'es', fr:'Una respuesta entusiasta.', o:['¡Vamos ya mismo!','¡Una sola vez!','¡Una sola persona!','¡Más tarde!'], a:'¡Vamos ya mismo!', why:'«De una»: ya mismo, sin dudar.'}}
  ],
  falsos: [
    {t:'qcm', ol:'fr', q:'<em>Mi hermana está embarazada.</em>', fr:'Que veut dire « embarazada » ?', o:['embarrassée','enceinte','mariée','fatiguée'], a:'enceinte', why:'Embarazada : enceinte. Pour « embarrassé », on dit « avergonzado », ou « apenado » en Colombie.', es:{fr:'¿Qué significa «embarazada» en francés?', why:'Embarazada: «enceinte». «Embarrassé» se dice «avergonzado», o «apenado» en Colombia.'}},
    {t:'qcm', ol:'fr', q:'<em>La película fue un éxito.</em>', fr:'Que veut dire « éxito » ?', o:['une sortie','un échec','un succès','une excitation'], a:'un succès', why:'Éxito : succès. La sortie se dit « la salida ».', es:{fr:'¿Qué significa «éxito» en francés?', why:'Éxito: «succès». «Une sortie» se dice «una salida».'}},
    {t:'qcm', ol:'fr', q:'<em>Estoy constipado.</em>', fr:'Que veut dire « constipado » ?', o:['enrhumé','constipé','fatigué','énervé'], a:'enrhumé', why:'Constipado : enrhumé. En Colombie, on dit plutôt « tengo gripa ».', es:{fr:'¿Qué significa «constipado» en francés?', why:'Constipado: «enrhumé». En Colombia se dice más bien «tengo gripa».'}},
    {t:'qcm', ol:'fr', q:'<em>La calle es muy ancha.</em>', fr:'Que veut dire « ancha » ?', o:['longue','étroite','large','sale'], a:'large', why:'Ancho : large. Et « largo » veut dire long : un faux ami classique.', es:{fr:'¿Qué significa «ancha» en francés?', why:'Ancho: «large». Y «largo» quiere decir «long»: un falso amigo clásico.'}},
    {t:'qcm', ol:'fr', q:'<em>Me molesta el ruido.</em>', fr:'Que veut dire « me molesta » ?', o:['me dérange','me rend malade','me fait peur','me plaît'], a:'me dérange', why:'Molestar : déranger, gêner. Rien à voir avec « molester » (brutaliser).', es:{fr:'¿Qué significa «me molesta» en francés?', why:'Molestar: «déranger, gêner». Nada que ver con «molester» (maltratar).'}},
    {t:'qcm', ol:'fr', q:'<em>Compré un carro nuevo.</em>', fr:'Que veut dire « carro » en Colombie ?', o:['un chariot','une voiture','un carreau','un char'], a:'une voiture', why:'En Colombie, « el carro » est la voiture. En Espagne, on dit « el coche ».', es:{fr:'¿Qué significa «carro» en Colombia?', why:'En Colombia, «el carro» es «la voiture». En España se dice «el coche».'}},
    {t:'qcm', ol:'fr', q:'<em>¡Qué rico este jugo!</em>', fr:'Que veut dire « rico » ici ?', o:['riche','cher','sucré','délicieux'], a:'délicieux', why:'Pour la nourriture, « rico » veut dire délicieux. Pour une personne, c\'est bien « riche ».', es:{fr:'¿Qué significa «rico» aquí?', why:'Para la comida, «rico» quiere decir «délicieux». Para una persona, sí es «riche».'}},
    {t:'qcm', ol:'fr', q:'<em>Voy a salir con mis amigos.</em>', fr:'Que veut dire « salir » ?', o:['salir, tacher','sortir','partir en voyage','sauter'], a:'sortir', why:'Salir : sortir. Pour « salir » au sens de tacher, on dit « ensuciar ».', es:{fr:'¿Qué significa «salir» en francés?', why:'Salir: «sortir». El francés «salir» (manchar) se dice «ensuciar».'}}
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

function mount(box, Q0){
  // En espagnol, les champs de es:{…} remplacent ceux de la question.
  const Q = Q0.map(q => ES && q.es ? {...q, ...q.es, frHint: !q.es.fr} : {...q, frHint: ES});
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
      body = `<form class="fill"><input lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${T('Votre réponse', 'Tu respuesta')}" placeholder="${T('Votre réponse', 'Tu respuesta')}"><button class="btn b" type="submit">${T('Valider', 'Comprobar')}</button></form>
      <div class="acc" aria-label="${T('Accents', 'Tildes')}">${ACC.map(c => `<button type="button" data-c="${c}" aria-label="${T('Insérer', 'Insertar')} ${c}">${c}</button>`).join('')}</div>`;
    }
    box.innerHTML = `
      <div class="ex-head"><span>${T('Question', 'Pregunta')} ${i+1} / ${Q.length}</span><span class="bar"><i style="width:${pct}%"></i></span><span>${score} pt</span></div>
      <p class="q" lang="es">${q.q}</p>
      <p class="hint"${q.frHint ? ' lang="fr"' : ''}>${q.fr}</p>
      ${body}
      <div class="fb"></div>
      <button class="btn y next" style="display:none;align-self:flex-start">${T('Question suivante', 'Siguiente pregunta')}</button>`;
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
    if(window.voz) fb.append(voz.btn(spoken(Q[i]), T('Écouter la phrase', 'Escuchar la frase')));
    answered = true;
    const n = box.querySelector('.next');
    n.style.display = 'inline-flex';
    if(i === Q.length - 1) n.textContent = T('Voir mon résultat', 'Ver mi resultado');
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
    else { btn.classList.add('bad'); feedback('bad', T(`Pas tout à fait : c'était « ${q.a} ». `, `No exactamente: era «${q.a}». `) + q.why); }
  }

  function checkFill(v){
    if(answered) return;
    const q = Q[i], val = clean(v);
    if(!val) return;
    box.querySelectorAll('form input, form button, .acc button').forEach(el => el.disabled = true);
    // alt : autres réponses justes (par exemple « ayudase » à côté de « ayudara »).
    const ok = [q.a, ...(q.alt || [])];
    if(ok.includes(val)){ score++; feedback('good', '¡Perfecto! ' + q.why); }
    else if(ok.some(a => plain(val) === plain(a))){ score++; const w = ok.find(a => plain(val) === plain(a)); feedback('mid', T(`Presque parfait : attention à l'accent, on écrit « ${w} ». `, `Casi perfecto: ojo con la tilde, se escribe «${w}». `) + q.why); }
    else feedback('bad', T(`Pas tout à fait : c'était « ${q.a} ». `, `No exactamente: era «${q.a}». `) + q.why);
  }

  // Le bloc d'exercice suivant sur la page, puis la page indiquée par <body data-suite>,
  // ou la liste de tous les exercices.
  function nextLink(){
    const all = [...document.querySelectorAll('[data-exo]')];
    const nxt = all[all.indexOf(box) + 1];
    const blk = nxt && nxt.closest('.exblock');
    if(blk && blk.id) return `<a class="btn y" href="#${blk.id}">${T('Exercice suivant : ', 'Siguiente ejercicio: ')}${blk.querySelector('h2').textContent}</a>`;
    const b = document.body.dataset;
    if(b.suite) return `<a class="btn y" href="${b.suite}">${T('Pour continuer : ', 'Para seguir: ')}${b.suiteTitre || T('exercices suivants', 'más ejercicios')}</a>`;
    return `<a class="btn y" href="exercices.html">${T('Autres exercices', 'Más ejercicios')}</a>`;
  }

  function end(){
    const n = Q.length;
    const msg = score === n ? T('¡Excelente! Tout est juste.', '¡Excelente! Todo correcto.') : score >= n - 2 ? T('¡Muy bien! Encore un petit effort.', '¡Muy bien! Un pequeño esfuerzo más.') : T('Un bon début : ça se travaille vite en cours.', 'Un buen comienzo: en clase se mejora rápido.');
    box.innerHTML = `<div class="end">
      <span class="score">${score}/${n}</span>
      <p class="q" style="font-size:24px">${msg}</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">
        <button class="btn b again">${T('Recommencer', 'Volver a empezar')}</button>
        ${nextLink()}
        <a class="btn o" href="contact.html#reserver">${T('Réserver un cours', 'Reservar una clase')}</a>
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
