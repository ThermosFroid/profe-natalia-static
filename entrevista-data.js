// Données de la situation « La entrevista de trabajo » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'la candidata', m: 'el entrevistador'},
  whoHint: "Petit indice : est-ce quelqu'un qui cherche un emploi, ou quelqu'un qui recrute ?",
  speaker: 'El entrevistador',
  toWho: 'au recruteur',
  bye: ['Le estaremos avisando. ¡Mucha suerte!', 'Nous vous tiendrons au courant. Bonne chance !'],
  byeLead: '¡Excelente entrevista!',
  quien: [
    ['Cuénteme un poco sobre usted.', 'm', 'Parlez-moi un peu de vous.', '« Cuénteme » (racontez-moi, usted) : on invite l\'autre à se présenter.'],
    ['Tengo cinco años de experiencia en ventas.', 'c', "J'ai cinq ans d'expérience dans la vente.", '« Tengo experiencia » : on parle de son propre parcours.'],
    ['¿Por qué quiere trabajar con nosotros?', 'm', 'Pourquoi voulez-vous travailler avec nous ?', '« Con nosotros » (avec nous) : c\'est quelqu\'un de l\'entreprise qui parle.'],
    ['Me interesa mucho el sector del turismo.', 'c', 'Le secteur du tourisme m\'intéresse beaucoup.', 'On explique sa motivation pour le poste.'],
    ['¿Cuáles son sus aspiraciones salariales?', 'm', 'Quelles sont vos prétentions salariales ?', '« Sus aspiraciones » (vos prétentions, usted) : on demande à l\'autre combien il veut gagner.'],
    ['¿Cuál sería el horario de trabajo?', 'c', 'Quels seraient les horaires de travail ?', 'On se renseigne sur un poste qu\'on n\'occupe pas encore.'],
    ['Mi mayor fortaleza es el trabajo en equipo.', 'c', "Mon plus grand point fort, c'est le travail en équipe.", '« Mi fortaleza » (mon point fort) : on se met en valeur.'],
    ['¿Tiene disponibilidad inmediata?', 'm', 'Êtes-vous disponible tout de suite ?', '« Tiene » (vous avez, usted) : on vérifie quand l\'autre pourrait commencer.'],
    ['El contrato sería a término indefinido.', 'm', 'Le contrat serait à durée indéterminée.', 'On présente le contrat proposé : c\'est l\'entreprise qui le définit.'],
    ['¿Hay posibilidades de crecer en la empresa?', 'c', "Y a-t-il des possibilités d'évolution dans l'entreprise ?", 'On pense à son avenir dans une entreprise qu\'on veut rejoindre.'],
    ['¿Me podría enviar su hoja de vida actualizada?', 'm', 'Pourriez-vous m\'envoyer votre CV à jour ?', '« Su hoja de vida » (votre CV) : on demande celui de l\'autre.'],
    ['Muchas gracias por la oportunidad.', 'c', 'Merci beaucoup pour cette opportunité.', 'On remercie pour l\'entretien qu\'on vient de passer.']
  ],
  orden: [
    {w: ['Soy', 'ingeniera', 'de', 'sistemas'], full: 'Soy ingeniera de sistemas.', fr: 'Je suis ingénieure informaticienne.'},
    {w: ['Trabajé', 'tres', 'años', 'en', 'una', 'empresa', 'de', 'turismo'], full: 'Trabajé tres años en una empresa de turismo.', fr: "J'ai travaillé trois ans dans une entreprise de tourisme."},
    {w: ['Hablo', 'español,', 'francés', 'e', 'inglés'], full: 'Hablo español, francés e inglés.', fr: 'Je parle espagnol, français et anglais.'},
    {w: ['Me', 'gustaría', 'aprender', 'cosas', 'nuevas'], full: 'Me gustaría aprender cosas nuevas.', fr: "J'aimerais apprendre de nouvelles choses."},
    {w: ['¿Cuándo', 'me', 'darían', 'una', 'respuesta?'], full: '¿Cuándo me darían una respuesta?', fr: 'Quand me donneriez-vous une réponse ?'},
    {w: ['Estoy', 'disponible', 'a', 'partir', 'del', 'lunes'], full: 'Estoy disponible a partir del lunes.', fr: 'Je suis disponible à partir de lundi.'}
  ],
  dialogo: [
    {m: 'Buenos días, siga y siéntese. Cuénteme un poco sobre usted.', fr: 'Bonjour, entrez et asseyez-vous. Parlez-moi un peu de vous.', ok: 'Soy francesa, vivo en Bogotá y trabajo en turismo desde hace cinco años.', no: [['Me duele la garganta.', 'Mieux vaut ne pas commencer un entretien par vos symptômes !'], ['Tengo una reserva a nombre de Martín.', 'C\'est une phrase pour l\'hôtel.']]},
    {m: '¿Y por qué le interesa este cargo?', fr: 'Et pourquoi ce poste vous intéresse-t-il ?', ok: 'Porque me encanta el contacto con los clientes.', no: [['Porque no tengo nada que hacer.', 'Ce n\'est pas la meilleure façon de montrer votre motivation !'], ['Porque me encanta la piña.', 'Hors sujet : on parle du poste.']]},
    {m: '¿Cuál diría que es su mayor fortaleza?', fr: 'Quel est, selon vous, votre plus grand point fort ?', ok: 'Soy muy organizada y me gusta trabajar en equipo.', no: [['Soy de Lyon, en Francia.', 'On vous demande votre point fort, pas votre ville.'], ['Duermo mucho.', 'Ce n\'est pas vraiment un point fort pour un recruteur.']]},
    {m: '¿Y cuáles son sus aspiraciones salariales?', fr: 'Et quelles sont vos prétentions salariales ?', ok: 'Alrededor de cuatro millones de pesos al mes.', no: [['Tengo cuarenta años.', 'C\'est votre âge, pas un salaire.'], ['¿Me lo deja más barato?', 'On ne négocie pas un salaire comme au marché.']]},
    {m: 'Muy bien. ¿Podría empezar el próximo mes?', fr: 'Très bien. Pourriez-vous commencer le mois prochain ?', ok: 'Sí, claro, podría empezar el primero.', no: [['Empecé el mes pasado.', 'C\'est le passé : vous n\'avez pas encore le poste !'], ['No sé, depende del clima.', 'Une réponse trop vague pour un entretien.']]},
    {m: 'Perfecto. Le estaremos avisando esta semana.', fr: 'Parfait. Nous vous tiendrons au courant cette semaine.', ok: 'Muchas gracias por su tiempo. Quedo atenta.', no: [['¡Buen provecho!', 'C\'est « bon appétit ».'], ['De nada.', 'C\'est « de rien » : c\'est plutôt à vous de remercier.']]}
  ]
};
