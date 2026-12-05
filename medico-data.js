// Données de la situation « En el consultorio » (lues par situacion.js).
window.SITUACION = {
  who: {c: 'el paciente', m: 'la doctora'},
  whoHint: "Petit indice : est-ce quelqu'un qui est malade, ou quelqu'un qui soigne ?",
  whoHintEs: 'Una pista: ¿es alguien que está enfermo o alguien que lo atiende?',
  speaker: 'La doctora',
  toWho: 'à la doctora',
  toWhoEs: 'a la doctora',
  bye: ['¡Que se mejore pronto!', 'Bon rétablissement !'],
  byeLead: '¡Que se mejore!',
  quien: [
    ['Me duele mucho la garganta desde ayer.', 'c', "J'ai très mal à la gorge depuis hier.", '« Me duele » (j\'ai mal) : c\'est celui qui souffre qui le dit.', '«Me duele»: lo dice quien siente el dolor.'],
    ['¿Desde cuándo tiene estos síntomas?', 'm', 'Depuis quand avez-vous ces symptômes ?', '« Tiene » (vous avez, usted) : on interroge l\'autre sur ses symptômes pour comprendre la maladie.', '«Tiene» (usted): se le pregunta al otro por sus síntomas para entender la enfermedad.'],
    ['Tengo fiebre y me siento muy cansado.', 'c', "J'ai de la fièvre et je me sens très fatigué.", '« Me siento » (je me sens) : on décrit son propre état.', 'Alguien describe cómo se siente.'],
    ['Respire profundo, por favor.', 'm', 'Respirez profondément, s\'il vous plaît.', '« Respire » (respirez, usted) : une consigne donnée pendant l\'examen.', '«Respire» (usted): una instrucción durante el examen.'],
    ['¿Es grave, doctora?', 'c', "C'est grave, docteure ?", 'On s\'adresse à la doctora : c\'est donc l\'autre personne qui parle.', 'Le habla a la doctora: entonces es la otra persona.'],
    ['Le voy a formular un antibiótico.', 'm', 'Je vais vous prescrire un antibiotique.', '« Formular » (prescrire, en Colombie) : seul le médecin peut prescrire un médicament.', '«Formular» (recetar, en Colombia): solo el médico puede recetar un medicamento.'],
    ['¿Cada cuánto me tomo las pastillas?', 'c', 'Tous les combien je prends les comprimés ?', '« Me tomo » (je prends) : on demande comment suivre son traitement.', '«Me tomo»: se pregunta cómo seguir el tratamiento.'],
    ['Tómese una cada ocho horas.', 'm', 'Prenez-en un toutes les huit heures.', '« Tómese » (prenez, usted) : on explique le traitement à suivre.', '«Tómese» (usted): se explica el tratamiento.'],
    ['¿Es alérgico a algún medicamento?', 'm', 'Êtes-vous allergique à un médicament ?', 'Avant de prescrire, on vérifie les allergies de l\'autre.', 'Antes de recetar, se verifican las alergias del otro.'],
    ['¿Me puede dar una incapacidad?', 'c', 'Vous pouvez me donner un arrêt maladie ?', '« La incapacidad » (l\'arrêt maladie, en Colombie) : c\'est le malade qui la demande pour son travail.', '«La incapacidad»: el enfermo la pide para su trabajo.'],
    ['Si no mejora en tres días, vuelva a consulta.', 'm', 'Si ça ne va pas mieux dans trois jours, revenez me voir.', '« Vuelva a consulta » (revenez en consultation, usted) : on organise le suivi.', '«Vuelva a consulta» (usted): se organiza el control.'],
    ['¿Puedo comprar esto en cualquier droguería?', 'c', "Je peux acheter ça dans n'importe quelle pharmacie ?", '« La droguería » (la pharmacie, en Colombie) : c\'est le patient qui ira y acheter ses médicaments.', 'El paciente es quien irá a comprar sus medicamentos.']
  ],
  orden: [
    {w: ['Me', 'duele', 'la', 'cabeza', 'desde', 'ayer'], full: 'Me duele la cabeza desde ayer.', fr: "J'ai mal à la tête depuis hier."},
    {w: ['Tengo', 'tos', 'y', 'me', 'duele', 'el', 'pecho'], full: 'Tengo tos y me duele el pecho.', fr: "Je tousse et j'ai mal à la poitrine."},
    {w: ['Quisiera', 'pedir', 'una', 'cita', 'con', 'el', 'médico'], full: 'Quisiera pedir una cita con el médico.', fr: 'Je voudrais prendre rendez-vous avec le médecin.'},
    {w: ['¿Tengo', 'que', 'tomar', 'el', 'jarabe', 'en', 'ayunas?'], full: '¿Tengo que tomar el jarabe en ayunas?', fr: 'Je dois prendre le sirop à jeun ?'},
    {w: ['La', 'doctora', 'me', 'formuló', 'unas', 'pastillas'], full: 'La doctora me formuló unas pastillas.', fr: "La docteure m'a prescrit des comprimés."},
    {w: ['Es', 'mejor', 'que', 'descanse', 'unos', 'días'], full: 'Es mejor que descanse unos días.', fr: 'Il vaut mieux que vous vous reposiez quelques jours.'}
  ],
  dialogo: [
    {m: '¡Buenos días! Siga y siéntese. ¿Qué lo trae por aquí?', fr: "Bonjour ! Entrez et asseyez-vous. Qu'est-ce qui vous amène ?", ok: 'Me siento muy mal, me duele la garganta.', no: [['Estoy muy bien, gracias.', 'Si tout allait bien, vous ne seriez pas chez le médecin !', 'Si estuviera bien, ¡no estaría en el médico!'], ['Tengo una reserva a nombre de Martín.', 'C\'est une phrase pour l\'hôtel.', 'Esa es una frase para el hotel.']]},
    {m: '¿Y desde cuándo tiene ese dolor?', fr: 'Et depuis quand avez-vous cette douleur ?', ok: 'Desde hace tres días.', no: [['Dentro de tres días.', '« Dentro de » parle de l\'avenir : dans trois jours.', '«Dentro de» habla del futuro.'], ['A las tres de la tarde.', 'C\'est une heure, pas une durée.', 'Es una hora, no una duración.']]},
    {m: '¿Ha tenido fiebre?', fr: 'Avez-vous eu de la fièvre ?', ok: 'Sí, anoche tenía treinta y ocho.', no: [['Sí, tengo treinta y ocho años.', 'C\'est votre âge, pas votre température !', '¡Esa es su edad, no su temperatura!'], ['No, no tengo hambre.', 'On parle de fièvre, pas de faim.', 'Se habla de fiebre, no de hambre.']]},
    {m: 'Tiene la garganta muy inflamada. ¿Es alérgico a algún medicamento?', fr: 'Votre gorge est très enflammée. Êtes-vous allergique à un médicament ?', ok: 'No, que yo sepa, a ninguno.', no: [['Sí, me gustan mucho.', 'On vous demande vos allergies, pas vos goûts.', 'Le preguntan por sus alergias, no por sus gustos.'], ['No, gracias, ya comí.', 'On ne vous propose rien à manger.', 'No le están ofreciendo comida.']]},
    {m: 'Le voy a formular un antibiótico. Tómese una pastilla cada ocho horas durante siete días.', fr: 'Je vais vous prescrire un antibiotique. Prenez un comprimé toutes les huit heures pendant sept jours.', ok: '¿Lo tengo que tomar con comida?', no: [['¿Una pastilla cada ocho días?', 'Non : « cada ocho horas », toutes les huit heures.', 'No: «cada ocho horas».'], ['Entonces son siete pastillas en total.', 'Trois par jour pendant sept jours, ça fait vingt et un comprimés.', 'Tres al día durante siete días son veintiuna pastillas.']]},
    {m: 'Sí, mejor después de comer. Y descanse mucho. Aquí tiene la fórmula.', fr: "Oui, plutôt après avoir mangé. Et reposez-vous bien. Voici l'ordonnance.", ok: 'Muchas gracias, doctora. Hasta luego.', no: [['De nada, doctora.', 'C\'est « de rien » : c\'est plutôt à vous de remercier.', '«De nada» responde a un gracias: más bien le toca a usted agradecer.'], ['¡Buen provecho!', 'C\'est « bon appétit ».', '«Buen provecho» es para comer.']]}
  ]
};
