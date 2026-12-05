// Exercices d'association : glisser chaque mot sur la bonne image.
// Le jeu de données est choisi par l'attribut data-set de #board (restaurante, colores…).
// Fonctionne à la souris, au doigt (pointer events) et au clavier / par tapotement :
// on choisit un mot, puis on touche l'image.
{
const S = 'stroke="#22304A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const SETS = {};
SETS.restaurante = [
  {w:'el tenedor', fr:'la fourchette', svg:`<rect x="46" y="44" width="8" height="46" rx="4" fill="#69717A" ${S}/><path d="M34 12v22a16 12 0 0 0 32 0V12" fill="none" ${S}/><path d="M44.7 12v24M55.3 12v24" fill="none" ${S}/><path d="M34 34a16 12 0 0 0 32 0" fill="#DCE7EC" ${S}/>`},
  {w:'el cuchillo', fr:'le couteau', svg:`<path d="M45 10c12 4 14 22 10 44H45z" fill="#DCE7EC" ${S}/><rect x="44" y="54" width="12" height="38" rx="5" fill="#22304A" ${S}/>`},
  {w:'la cuchara', fr:'la cuillère', svg:`<ellipse cx="50" cy="28" rx="14" ry="19" fill="#DCE7EC" ${S}/><rect x="46" y="46" width="8" height="46" rx="4" fill="#69717A" ${S}/>`},
  {w:'el plato', fr:"l'assiette", svg:`<circle cx="50" cy="52" r="38" fill="#fff" ${S}/><circle cx="50" cy="52" r="24" fill="#FAF7F1" ${S}/><path d="M26 30a34 34 0 0 1 14-10" fill="none" stroke="#3465A4" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el vaso', fr:'le verre', svg:`<path d="M28 14h44l-6 74H34z" fill="#fff" ${S}/><path d="M31.5 42h37l-3.4 46H34.9z" fill="#9CC3E6"/><path d="M28 14h44l-6 74H34z" fill="none" ${S}/>`},
  {w:'la servilleta', fr:'la serviette', svg:`<path d="M14 30h72L50 86z" fill="#BF2E00" ${S}/><path d="M14 30 50 14l36 16" fill="#E0573A" ${S}/><path d="M32 46h36" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 6"/>`},
  {w:'la carta', fr:'le menu', svg:`<rect x="24" y="10" width="52" height="80" rx="5" fill="#22304A" ${S}/><rect x="31" y="18" width="38" height="64" rx="3" fill="#FAF7F1"/><path d="M38 34h24M38 44h18M38 54h24M38 64h14" stroke="#69717A" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="25" r="3" fill="#FFD428"/>`},
  {w:'la mesa', fr:'la table', svg:`<path d="M10 40h80l-8 12H18z" fill="#B47804" ${S}/><path d="M22 52v38M78 52v38M34 52v24M66 52v24" fill="none" ${S} stroke-width="5"/><path d="M14 40h72" stroke="#E4DFD2" stroke-width="3"/>`},
  {w:'la botella', fr:'la bouteille', svg:`<path d="M43 8h14v18c0 6 11 10 11 22v38a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V48c0-12 11-16 11-22z" fill="#127622" ${S}/><rect x="34" y="54" width="32" height="20" rx="2" fill="#FFD428" ${S}/>`},
  {w:'la taza', fr:'la tasse', svg:`<path d="M20 34h48v26a20 20 0 0 1-20 20h-8a20 20 0 0 1-20-20z" fill="#3465A4" ${S}/><path d="M68 42h6a10 10 0 0 1 0 20h-7" fill="none" ${S}/><path d="M12 84h68" ${S}/><path d="M36 14c-4 6 4 8 0 14M48 14c-4 6 4 8 0 14" fill="none" stroke="#69717A" stroke-width="3" stroke-linecap="round"/>`}
];

SETS.colores = [
  {w:'rojo', fr:'rouge', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#C62828" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'azul', fr:'bleu', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#1E56B0" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'amarillo', fr:'jaune', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#FFD428" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'verde', fr:'vert', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#2E8B3E" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'negro', fr:'noir', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#1B1B1B" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'blanco', fr:'blanc', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#FFFFFF" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity="0"/>`},
  {w:'naranja', fr:'orange', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#F57C00" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'morado', fr:'violet', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#6A2C91" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'rosa', fr:'rose', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#F48FB1" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`},
  {w:'gris', fr:'gris', svg:`<path d="M50 10c14 0 20 8 28 10s14 14 12 26-4 20-12 28-18 14-30 14-22-6-30-14S8 58 10 44s6-22 14-26S36 10 50 10z" fill="#9E9E9E" ${S}/><ellipse cx="38" cy="34" rx="9" ry="5" fill="#fff" opacity=".35"/>`}
];

SETS.aeropuerto = [
  {w:'el avión', fr:"l'avion", svg:`<path d="M50 8c4 0 6 5 6 12v18l32 18v8l-32-9v20l10 8v6l-16-4-16 4v-6l10-8V55l-32 9v-8l32-18V20c0-7 2-12 6-12z" fill="#fff" ${S}/><path d="M46 22h8" stroke="#3465A4" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el pasaporte', fr:'le passeport', svg:`<rect x="24" y="10" width="52" height="80" rx="6" fill="#22304A" ${S}/><circle cx="50" cy="44" r="12" fill="none" stroke="#FFD428" stroke-width="3"/><path d="M38 44h24M50 32c-5 6-5 18 0 24M50 32c5 6 5 18 0 24" fill="none" stroke="#FFD428" stroke-width="2"/><path d="M38 70h24" stroke="#FFD428" stroke-width="3" stroke-linecap="round"/>`},
  {w:'la maleta', fr:'la valise', svg:`<path d="M38 24v-8h24v8" fill="none" ${S}/><rect x="18" y="24" width="64" height="56" rx="8" fill="#BF2E00" ${S}/><path d="M34 24v56M66 24v56" stroke="#22304A" stroke-width="3"/><circle cx="30" cy="86" r="4" fill="#22304A"/><circle cx="70" cy="86" r="4" fill="#22304A"/>`},
  {w:'la mochila', fr:'le sac à dos', svg:`<path d="M40 18a10 10 0 0 1 20 0" fill="none" ${S}/><path d="M26 40a24 24 0 0 1 48 0v42a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6z" fill="#3465A4" ${S}/><rect x="34" y="58" width="32" height="22" rx="4" fill="#DCE7EC" ${S}/><path d="M34 66h32" stroke="#22304A" stroke-width="3"/>`},
  {w:'el pasabordo', fr:"la carte d'embarquement", svg:`<path d="M10 28h80v14a8 8 0 0 0 0 16v14H10V58a8 8 0 0 0 0-16z" fill="#fff" ${S}/><path d="M64 28v44" stroke="#69717A" stroke-width="2" stroke-dasharray="4 4"/><path d="M20 40h30M20 50h22M20 60h28" stroke="#22304A" stroke-width="3" stroke-linecap="round"/><path d="M72 38v24M76 38v24M80 38v24M84 38v24" stroke="#22304A" stroke-width="2"/><path d="M60 28v-4" stroke="none"/>`},
  {w:'el asiento', fr:'le siège', svg:`<path d="M34 12h18a6 6 0 0 1 6 6v42H40a6 6 0 0 1-6-6z" fill="#3465A4" ${S}/><path d="M36 60h40a6 6 0 0 1 6 6v6H42a6 6 0 0 1-6-6z" fill="#3465A4" ${S}/><path d="M46 72v16M74 72v16M40 88h40" fill="none" ${S}/><rect x="36" y="12" width="20" height="10" rx="3" fill="#FAF7F1" ${S}/>`},
  {w:'la ventanilla', fr:'le hublot', svg:`<rect x="24" y="8" width="52" height="84" rx="26" fill="#E4DFD2" ${S}/><rect x="32" y="16" width="36" height="68" rx="18" fill="#9CC3E6" ${S}/><path d="M38 52a7 7 0 0 1 12-5 6 6 0 0 1 11 3 5 5 0 0 1-1 10H40a5 5 0 0 1-2-8z" fill="#fff"/>`},
  {w:'el cinturón', fr:'la ceinture', svg:`<path d="M6 50h30M64 50h30" stroke="#69717A" stroke-width="14" stroke-linecap="round"/><rect x="34" y="36" width="34" height="28" rx="5" fill="#E4DFD2" ${S}/><rect x="42" y="44" width="18" height="12" rx="2" fill="#69717A" ${S}/>`},
  {w:'la pantalla', fr:"l'écran des vols", svg:`<rect x="8" y="16" width="84" height="56" rx="5" fill="#22304A" ${S}/><path d="M16 30h22M46 30h12M66 30h18" stroke="#FFD428" stroke-width="4" stroke-linecap="round"/><path d="M16 44h22M46 44h12M66 44h18M16 58h22M46 58h12M66 58h18" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M42 72v14M58 72v14M34 86h32" fill="none" ${S}/>`},
  {w:'el carrito', fr:'le chariot', svg:`<path d="M14 14h10l8 56h50" fill="none" ${S} stroke-width="4"/><rect x="36" y="30" width="36" height="34" rx="4" fill="#BF2E00" ${S}/><path d="M48 30v-6h12v6" fill="none" ${S}/><circle cx="38" cy="82" r="7" fill="#fff" ${S}/><circle cx="74" cy="82" r="7" fill="#fff" ${S}/>`}
];

SETS.mercado = [
  {w:'el mango', fr:'la mangue', svg:`<defs><clipPath id="clip-mango"><ellipse cx="48" cy="58" rx="38" ry="24" transform="rotate(-35 48 58)"/></clipPath></defs><ellipse cx="48" cy="58" rx="38" ry="24" transform="rotate(-35 48 58)" fill="#F5A623"/><g clip-path="url(#clip-mango)"><circle cx="78" cy="30" r="26" fill="#E0573A"/><circle cx="16" cy="92" r="22" fill="#7CB342"/></g><ellipse cx="48" cy="58" rx="38" ry="24" transform="rotate(-35 48 58)" fill="none" ${S}/><path d="M79 35c1-8 3-14 7-19" fill="none" ${S}/><path d="M84 16c4-8 12-10 14-6-4 6-10 8-14 6z" fill="#2E8B3E" ${S}/>`},
  {w:'la piña', fr:"l'ananas", svg:`<defs><clipPath id="clip-pina"><ellipse cx="50" cy="64" rx="22" ry="28"/></clipPath></defs><ellipse cx="50" cy="64" rx="22" ry="28" fill="#F2B632"/><g clip-path="url(#clip-pina)" stroke="#B47804" stroke-width="2.5"><path d="M20 40l60 60M20 56l50 50M30 30l60 60M80 40 20 100M80 56 30 106M70 30 10 90"/></g><ellipse cx="50" cy="64" rx="22" ry="28" fill="none" ${S}/><path d="M50 38 38 10l10 12 2-16 6 16 10-12-6 28z" fill="#2E8B3E" ${S}/>`},
  {w:'el aguacate', fr:"l'avocat", svg:`<path d="M50 8c12 0 18 16 22 30 6 10 12 18 12 32 0 14-14 22-34 22S16 84 16 70c0-14 6-22 12-32 4-14 10-30 22-30z" fill="#2E5E1E" ${S}/><path d="M50 20c8 0 12 12 15 22 4 8 9 14 9 26 0 10-10 16-24 16S26 78 26 68c0-12 5-18 9-26 3-10 7-22 15-22z" fill="#C8E07A"/><circle cx="50" cy="64" r="12" fill="#8B5A2B" ${S}/>`},
  {w:'el banano', fr:'la banane', svg:`<path d="M22 22c2 34 24 58 62 54 6-1 6-8 0-9-30-2-46-20-50-46-1-6-12-7-12 1z" fill="#FFD428" ${S}/><path d="M38 40c6 14 18 24 34 30" fill="none" stroke="#B47804" stroke-width="2" stroke-linecap="round"/><path d="M20 22l-2-10 10 4z" fill="#69717A" ${S}/>`},
  {w:'la papaya', fr:'la papaye', svg:`<ellipse cx="50" cy="50" rx="28" ry="40" fill="#2E8B3E" ${S}/><ellipse cx="50" cy="50" rx="22" ry="34" fill="#F57C00"/><ellipse cx="50" cy="52" rx="9" ry="20" fill="#22304A"/><circle cx="47" cy="42" r="2" fill="#69717A"/><circle cx="53" cy="50" r="2" fill="#69717A"/><circle cx="47" cy="58" r="2" fill="#69717A"/>`},
  {w:'la fresa', fr:'la fraise', svg:`<path d="M50 32c18-6 34 4 32 20-2 20-18 34-32 40-14-6-30-20-32-40-2-16 14-26 32-20z" fill="#C62828" ${S}/><path d="M32 30l18-16 18 16-18 6z" fill="#2E8B3E" ${S}/><path d="M50 14V6" ${S}/><g fill="#FFD428"><ellipse cx="38" cy="48" rx="2" ry="3"/><ellipse cx="54" cy="46" rx="2" ry="3"/><ellipse cx="66" cy="52" rx="2" ry="3"/><ellipse cx="44" cy="62" rx="2" ry="3"/><ellipse cx="60" cy="64" rx="2" ry="3"/><ellipse cx="50" cy="78" rx="2" ry="3"/></g>`},
  {w:'el limón', fr:'le citron vert', svg:`<path d="M12 50c4-4 8-4 12-6 6-14 18-20 26-20s20 6 26 20c4 2 8 2 12 6-4 4-8 4-12 6-6 14-18 20-26 20s-20-6-26-20c-4-2-8-2-12-6z" fill="#7CB342" ${S}/><ellipse cx="40" cy="40" rx="9" ry="4" fill="#fff" opacity=".45"/>`},
  {w:'la sandía', fr:'la pastèque', svg:`<path d="M8 36a42 42 0 0 0 84 0z" fill="#2E8B3E" ${S}/><path d="M15 36a35 35 0 0 0 70 0z" fill="#E53950"/><path d="M8 36h84" ${S}/><g fill="#22304A"><ellipse cx="32" cy="46" rx="2" ry="3.5"/><ellipse cx="50" cy="52" rx="2" ry="3.5"/><ellipse cx="68" cy="46" rx="2" ry="3.5"/><ellipse cx="40" cy="60" rx="2" ry="3.5"/><ellipse cx="60" cy="60" rx="2" ry="3.5"/></g>`},
  {w:'la bolsa', fr:'le sac', svg:`<path d="M36 38v-8a14 14 0 0 1 28 0v8" fill="none" ${S}/><path d="M28 30c-4-10 4-18 10-14" fill="none" stroke="#2E8B3E" stroke-width="5" stroke-linecap="round"/><path d="M18 38h64l-6 52H24z" fill="#DCC9A0" ${S}/><path d="M30 56h40" stroke="#B47804" stroke-width="3" stroke-linecap="round"/>`},
  {w:'la balanza', fr:'la balance', svg:`<path d="M14 40h72a36 12 0 0 1-72 0z" fill="#69717A" ${S}/><circle cx="38" cy="32" r="8" fill="#F5A623" ${S}/><circle cx="56" cy="30" r="9" fill="#C62828" ${S}/><path d="M50 52v6" ${S}/><path d="M24 88h52l-6-30H30z" fill="#E4DFD2" ${S}/><circle cx="50" cy="72" r="9" fill="#fff" ${S}/><path d="M50 72l5-5" stroke="#BF2E00" stroke-width="3" stroke-linecap="round"/>`}
];

SETS.hotel = [
  {w:'la cama', fr:'le lit', svg:`<rect x="10" y="28" width="10" height="60" rx="3" fill="#B47804" ${S}/><rect x="20" y="52" width="70" height="22" rx="4" fill="#3465A4" ${S}/><rect x="23" y="40" width="24" height="12" rx="5" fill="#fff" ${S}/><path d="M84 74v14" stroke="#22304A" stroke-width="5" stroke-linecap="round"/><path d="M48 58h38" stroke="#9CC3E6" stroke-width="3" stroke-linecap="round"/>`},
  {w:'la llave', fr:'la clé', svg:`<circle cx="30" cy="30" r="16" fill="#FFD428" ${S}/><circle cx="30" cy="30" r="5" fill="#fff" ${S}/><path d="M41 41l40 40M62 62l9-9M72 72l9-9" fill="none" stroke="#22304A" stroke-width="6" stroke-linecap="round"/>`},
  {w:'la almohada', fr:"l'oreiller", svg:`<defs><radialGradient id="grad-almohada" cx=".48" cy=".45" r=".6"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#AFC8DC"/></radialGradient></defs><g transform="rotate(-8 50 52)"><ellipse cx="52" cy="84" rx="38" ry="4" fill="#E4DFD2"/><path d="M8 22Q50 33 92 22Q83 50 92 78Q50 67 8 78Q17 50 8 22z" fill="url(#grad-almohada)" ${S}/><path d="M8 22q10 4 13 13M92 22q-10 4-13 13M8 78q10-4 13-13M92 78q-10-4-13-13" fill="none" stroke="#7FA6C6" stroke-width="2.5" stroke-linecap="round"/><path d="M30 38q12-5 26-4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`},
  {w:'la toalla', fr:'la serviette de bain', svg:`<rect x="14" y="70" width="72" height="18" rx="6" fill="#3465A4" ${S}/><rect x="14" y="52" width="72" height="18" rx="6" fill="#9CC3E6" ${S}/><rect x="20" y="34" width="60" height="18" rx="6" fill="#fff" ${S}/><path d="M20 79h60M20 61h60" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/>`},
  {w:'la ducha', fr:'la douche', svg:`<path d="M22 92V22a10 10 0 0 1 10-10h16a10 10 0 0 1 10 10v8" fill="none" stroke="#69717A" stroke-width="6" stroke-linecap="round"/><path d="M38 44a20 14 0 0 1 40 0z" fill="#69717A" ${S}/><path d="M46 54v8M58 54v10M70 54v8M52 70v8M64 70v8" stroke="#3465A4" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el ascensor', fr:"l'ascenseur", svg:`<rect x="18" y="8" width="64" height="84" rx="4" fill="#E4DFD2" ${S}/><rect x="26" y="28" width="23" height="64" fill="#DCE7EC" ${S}/><rect x="51" y="28" width="23" height="64" fill="#DCE7EC" ${S}/><path d="M42 22l8-8 8 8z" fill="#BF2E00"/>`},
  {w:'el timbre', fr:'la sonnette', svg:`<path d="M20 70a30 30 0 0 1 60 0z" fill="#FFD428" ${S}/><rect x="12" y="70" width="76" height="10" rx="3" fill="#69717A" ${S}/><path d="M50 40v-8M42 30h16" fill="none" ${S}/><path d="M34 54a18 18 0 0 1 8-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el jabón', fr:'le savon', svg:`<rect x="18" y="48" width="64" height="34" rx="12" fill="#F48FB1" ${S}/><path d="M30 62h40" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="32" r="8" fill="#fff" ${S}/><circle cx="54" cy="22" r="6" fill="#fff" ${S}/><circle cx="70" cy="36" r="5" fill="#fff" ${S}/>`},
  {w:'la lámpara', fr:'la lampe', svg:`<path d="M30 12h40l12 36H18z" fill="#FFD428" ${S}/><path d="M50 48v32" stroke="#22304A" stroke-width="4"/><path d="M32 90h36l-4-10H36z" fill="#69717A" ${S}/>`},
  {w:'el televisor', fr:'la télévision', svg:`<rect x="10" y="16" width="80" height="56" rx="5" fill="#22304A" ${S}/><rect x="16" y="22" width="68" height="44" rx="2" fill="#9CC3E6"/><path d="M30 56l14-14 10 10 8-6 14 10z" fill="#2E8B3E"/><circle cx="68" cy="34" r="5" fill="#FFD428"/><path d="M50 72v12M36 86h28" fill="none" ${S}/>`}
];

SETS.medico = [
  {w:'el termómetro', fr:'le thermomètre', svg:`<g transform="rotate(-40 50 50)"><rect x="42" y="6" width="16" height="68" rx="8" fill="#fff" ${S}/><circle cx="50" cy="80" r="11" fill="#C62828" ${S}/><rect x="47" y="40" width="6" height="36" fill="#C62828"/><path d="M58 18h-5M58 28h-5M58 38h-5M58 48h-5M58 58h-5" stroke="#22304A" stroke-width="2" stroke-linecap="round"/></g>`},
  {w:'las pastillas', fr:'les comprimés', svg:`<g transform="rotate(-30 36 34)"><rect x="12" y="24" width="48" height="20" rx="10" fill="#fff" ${S}/><path d="M36 24h14a10 10 0 0 1 0 20H36z" fill="#BF2E00" ${S}/></g><g transform="rotate(25 40 70)"><rect x="18" y="62" width="44" height="18" rx="9" fill="#fff" ${S}/><path d="M40 62h13a9 9 0 0 1 0 18H40z" fill="#3465A4" ${S}/></g><circle cx="74" cy="44" r="13" fill="#fff" ${S}/><path d="M64 44h20" stroke="#22304A" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el jarabe', fr:'le sirop', svg:`<rect x="40" y="8" width="20" height="14" rx="2" fill="#fff" ${S}/><path d="M36 22h28v8c8 4 10 10 10 18v38a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V48c0-8 2-14 10-18z" fill="#B47804" ${S}/><rect x="32" y="50" width="36" height="26" rx="2" fill="#fff" ${S}/><path d="M50 56v14M43 63h14" stroke="#BF2E00" stroke-width="4" stroke-linecap="round"/>`},
  {w:'la curita', fr:'le pansement', svg:`<g transform="rotate(-35 50 50)"><rect x="6" y="36" width="88" height="28" rx="14" fill="#E8B98F" ${S}/><rect x="36" y="39" width="28" height="22" rx="3" fill="#F6E1C8" stroke="#22304A" stroke-width="2"/><g fill="#B47804"><circle cx="18" cy="46" r="1.8"/><circle cx="25" cy="54" r="1.8"/><circle cx="75" cy="46" r="1.8"/><circle cx="82" cy="54" r="1.8"/></g></g>`},
  {w:'la jeringa', fr:'la seringue', svg:`<g transform="rotate(45 50 50)"><path d="M50 8v18M40 8h20M34 26h32" fill="none" ${S}/><rect x="40" y="26" width="20" height="46" fill="#DCE7EC"/><rect x="40" y="50" width="20" height="22" fill="#9CC3E6"/><path d="M40 36h8M40 46h8M40 56h8" stroke="#22304A" stroke-width="2"/><rect x="40" y="26" width="20" height="46" rx="2" fill="none" ${S}/><path d="M45 72h10l-2 6h-6z" fill="#69717A" ${S}/><path d="M50 78v16" stroke="#69717A" stroke-width="2.5" stroke-linecap="round"/></g>`},
  {w:'el tapabocas', fr:'le masque', svg:`<path d="M24 38c-16-2-18 28 0 22M76 38c16-2 18 28 0 22" fill="none" ${S}/><path d="M24 32q26-8 52 0v32q-26 10-52 0z" fill="#9CC3E6" ${S}/><path d="M27 42q23-6 46 0M27 51q23-6 46 0M27 60q23-4 46 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`},
  {w:'la fórmula médica', fr:"l'ordonnance", svg:`<rect x="22" y="8" width="56" height="84" rx="4" fill="#fff" ${S}/><path d="M26 8h48a4 4 0 0 1 4 4v14H22V12a4 4 0 0 1 4-4z" fill="#3465A4" ${S}/><path d="M50 12v10M45 17h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M32 38h36M32 48h28M32 58h36M32 68h20" stroke="#69717A" stroke-width="3" stroke-linecap="round"/><path d="M46 82c4-6 6 4 10-2s5 4 10-2" fill="none" stroke="#3465A4" stroke-width="2.5" stroke-linecap="round"/>`},
  {w:'el estetoscopio', fr:'le stéthoscope', svg:`<path d="M28 12v22a22 22 0 0 0 44 0V12" fill="none" stroke="#3465A4" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="10" r="4" fill="#22304A"/><circle cx="72" cy="10" r="4" fill="#22304A"/><path d="M50 56v12c0 16 26 16 26 0v-6" fill="none" stroke="#3465A4" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="52" r="11" fill="#DCE7EC" ${S}/><circle cx="76" cy="52" r="4.5" fill="#69717A"/>`},
  {w:'la venda', fr:'la bande', svg:`<path d="M40 76H86l5-8-5-8H52" fill="#fff" ${S}/><path d="M60 68h22" stroke="#E4DFD2" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="46" r="30" fill="#fff" ${S}/><circle cx="38" cy="46" r="20" fill="none" stroke="#E4DFD2" stroke-width="3"/><circle cx="38" cy="46" r="9" fill="#E4DFD2" ${S}/>`},
  {w:'la ambulancia', fr:"l'ambulance", svg:`<path d="M8 30h54v46H8z" fill="#fff" ${S}/><path d="M62 42h16l12 16v18H62z" fill="#fff" ${S}/><path d="M66 46h11l8 11H66z" fill="#9CC3E6" ${S}/><path d="M10 64h78" stroke="#BF2E00" stroke-width="5"/><path d="M35 37v18M26 46h18" stroke="#BF2E00" stroke-width="6" stroke-linecap="round"/><rect x="28" y="21" width="14" height="9" rx="2" fill="#1E56B0" ${S}/><circle cx="26" cy="78" r="8" fill="#22304A" ${S}/><circle cx="74" cy="78" r="8" fill="#22304A" ${S}/>`}
];

SETS.apartamento = [
  {w:'la nevera', fr:'le frigo', svg:`<rect x="26" y="6" width="48" height="86" rx="6" fill="#fff" ${S}/><path d="M26 36h48" ${S}/><path d="M34 16v12M34 46v20" stroke="#69717A" stroke-width="4" stroke-linecap="round"/><path d="M32 92v4M68 92v4" stroke="#22304A" stroke-width="4" stroke-linecap="round"/>`},
  {w:'la estufa', fr:'la cuisinière', svg:`<rect x="12" y="34" width="76" height="56" rx="4" fill="#E4DFD2" ${S}/><path d="M12 48h76" ${S}/><circle cx="24" cy="41" r="3" fill="#22304A"/><circle cx="36" cy="41" r="3" fill="#22304A"/><circle cx="64" cy="41" r="3" fill="#22304A"/><circle cx="76" cy="41" r="3" fill="#22304A"/><rect x="22" y="56" width="56" height="26" rx="3" fill="#22304A" ${S}/><path d="M30 62h40" stroke="#69717A" stroke-width="3" stroke-linecap="round"/><path d="M26 34c-3-5 2-7 0-12 5 3 7 8 4 12zM36 34c-3-5 2-7 0-12 5 3 7 8 4 12z" fill="#3465A4"/><path d="M54 14h28v20H54z" fill="#BF2E00" ${S}/><path d="M50 18h4M82 18h4" ${S}/>`},
  {w:'la lavadora', fr:'la machine à laver', svg:`<rect x="16" y="8" width="68" height="84" rx="6" fill="#fff" ${S}/><path d="M16 26h68" ${S}/><circle cx="27" cy="17" r="3.5" fill="#69717A"/><circle cx="38" cy="17" r="3.5" fill="#69717A"/><rect x="56" y="13" width="20" height="8" rx="2" fill="#22304A"/><circle cx="50" cy="59" r="23" fill="#E4DFD2" ${S}/><circle cx="50" cy="59" r="15" fill="#9CC3E6" ${S}/><path d="M38 62q6-6 12 0t12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el sofá', fr:'le canapé', svg:`<rect x="16" y="28" width="68" height="32" rx="8" fill="#3465A4" ${S}/><rect x="26" y="56" width="48" height="18" rx="4" fill="#9CC3E6" ${S}/><path d="M50 56v18" stroke="#22304A" stroke-width="3"/><rect x="8" y="44" width="18" height="36" rx="6" fill="#3465A4" ${S}/><rect x="74" y="44" width="18" height="36" rx="6" fill="#3465A4" ${S}/><path d="M26 74h48v6H26z" fill="#3465A4" ${S}/><path d="M14 80v8M86 80v8" stroke="#22304A" stroke-width="5" stroke-linecap="round"/>`},
  {w:'el clóset', fr:'le placard', svg:`<rect x="18" y="6" width="64" height="84" rx="4" fill="#B47804" ${S}/><path d="M50 6v84" ${S}/><rect x="24" y="12" width="20" height="72" rx="2" fill="none" stroke="#8B5A2B" stroke-width="2"/><rect x="56" y="12" width="20" height="72" rx="2" fill="none" stroke="#8B5A2B" stroke-width="2"/><path d="M45 40v16M55 40v16" stroke="#FFD428" stroke-width="4" stroke-linecap="round"/><path d="M24 90v6M76 90v6" stroke="#22304A" stroke-width="4" stroke-linecap="round"/>`},
  {w:'la escalera', fr:"l'escalier", svg:`<path d="M10 90V74h20V58h20V42h20V26h20v64z" fill="#E4DFD2" ${S}/><path d="M20 74V48M40 58V32M60 42V16M80 26V6" stroke="#B47804" stroke-width="3" stroke-linecap="round"/><path d="M16 50 84 6" stroke="#B47804" stroke-width="5" stroke-linecap="round"/>`},
  {w:'la ventana', fr:'la fenêtre', svg:`<rect x="16" y="10" width="68" height="74" rx="3" fill="#9CC3E6" ${S}/><path d="M28 34a6 6 0 0 1 10-4 5 5 0 0 1 9 3 4 4 0 0 1-1 8H30a4 4 0 0 1-2-7z" fill="#fff"/><path d="M50 10v74M16 47h68" stroke="#22304A" stroke-width="4"/><rect x="16" y="10" width="68" height="74" rx="3" fill="none" ${S}/><rect x="10" y="84" width="80" height="8" rx="2" fill="#E4DFD2" ${S}/>`},
  {w:'el balcón', fr:'le balcon', svg:`<rect x="20" y="6" width="60" height="64" fill="#E4DFD2" ${S}/><rect x="36" y="18" width="28" height="52" rx="2" fill="#9CC3E6" ${S}/><path d="M50 18v52" stroke="#22304A" stroke-width="2.5"/><path d="M12 44h76M12 44v24M24 44v24M36 44v24M48 44v24M60 44v24M72 44v24M88 44v24" fill="none" stroke="#22304A" stroke-width="3" stroke-linecap="round"/><rect x="8" y="68" width="84" height="8" rx="2" fill="#69717A" ${S}/><path d="M18 76 28 90M82 76 72 90" stroke="#69717A" stroke-width="4" stroke-linecap="round"/>`},
  {w:'el edificio', fr:"l'immeuble", svg:`<rect x="22" y="6" width="56" height="86" fill="#3465A4" ${S}/><g fill="#FFD428" stroke="#22304A" stroke-width="2"><rect x="30" y="14" width="10" height="10"/><rect x="45" y="14" width="10" height="10"/><rect x="60" y="14" width="10" height="10"/><rect x="30" y="32" width="10" height="10"/><rect x="45" y="32" width="10" height="10"/><rect x="60" y="32" width="10" height="10"/><rect x="30" y="50" width="10" height="10"/><rect x="45" y="50" width="10" height="10"/><rect x="60" y="50" width="10" height="10"/></g><rect x="43" y="70" width="14" height="22" fill="#22304A" ${S}/><path d="M10 92h80" ${S}/>`},
  {w:'la puerta', fr:'la porte', svg:`<rect x="26" y="8" width="48" height="84" rx="3" fill="#B47804" ${S}/><rect x="34" y="16" width="32" height="28" rx="2" fill="none" stroke="#22304A" stroke-width="2.5"/><rect x="34" y="54" width="32" height="30" rx="2" fill="none" stroke="#22304A" stroke-width="2.5"/><circle cx="66" cy="50" r="4" fill="#FFD428" ${S}/><path d="M14 92h72" ${S}/>`}
];

SETS.entrevista = [
  {w:'la hoja de vida', fr:'le CV', svg:`<rect x="20" y="6" width="60" height="88" rx="4" fill="#fff" ${S}/><rect x="28" y="14" width="18" height="22" rx="2" fill="#9CC3E6" ${S}/><circle cx="37" cy="22" r="4" fill="#22304A"/><path d="M30 34a7 6 0 0 1 14 0z" fill="#22304A"/><path d="M52 18h20M52 26h14M52 34h18" stroke="#22304A" stroke-width="3" stroke-linecap="round"/><path d="M28 48h44M28 58h34M28 68h44M28 78h28" stroke="#69717A" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el computador', fr:"l'ordinateur", svg:`<rect x="18" y="16" width="64" height="46" rx="4" fill="#22304A" ${S}/><rect x="24" y="22" width="52" height="34" rx="2" fill="#9CC3E6"/><path d="M30 30h24M30 38h36M30 46h18" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M8 62h84l-6 12H14z" fill="#69717A" ${S}/><path d="M42 68h16" stroke="#22304A" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el escritorio', fr:'le bureau', svg:`<rect x="22" y="24" width="12" height="16" rx="2" fill="#3465A4" ${S}/><path d="M44 40l4-12h22l4 12" fill="#fff" ${S}/><rect x="8" y="40" width="84" height="10" rx="2" fill="#B47804" ${S}/><rect x="58" y="50" width="28" height="40" fill="#B47804" ${S}/><path d="M58 64h28M58 78h28" stroke="#22304A" stroke-width="3"/><path d="M70 58h4M70 72h4M70 85h4" stroke="#FFD428" stroke-width="3" stroke-linecap="round"/><path d="M16 50v40" stroke="#22304A" stroke-width="5" stroke-linecap="round"/>`},
  {w:'la corbata', fr:'la cravate', svg:`<path d="M28 6l22 12L72 6v10L50 26 28 16z" fill="#fff" ${S}/><path d="M43 18h14l-3 10h-8z" fill="#BF2E00" ${S}/><path d="M46 28h8l11 50-15 16-15-16z" fill="#BF2E00" ${S}/><path d="M47 38l10 10M43 56l18 16M40 74l12 12" stroke="#E0573A" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el maletín', fr:'la mallette', svg:`<path d="M38 28v-8a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v8" fill="none" ${S}/><rect x="10" y="28" width="80" height="56" rx="6" fill="#5A3A22" ${S}/><path d="M10 50h80" stroke="#22304A" stroke-width="3"/><rect x="43" y="44" width="14" height="12" rx="2" fill="#FFD428" ${S}/>`},
  {w:'el correo electrónico', fr:"l'e-mail", svg:`<rect x="10" y="26" width="76" height="52" rx="4" fill="#fff" ${S}/><path d="M10 30l38 28 38-28" fill="none" ${S}/><circle cx="84" cy="26" r="11" fill="#BF2E00" ${S}/><path d="M84 21v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el contrato', fr:'le contrat', svg:`<rect x="14" y="8" width="56" height="84" rx="4" fill="#fff" ${S}/><path d="M24 22h36M24 32h36M24 42h28M24 52h36" stroke="#69717A" stroke-width="3" stroke-linecap="round"/><path d="M24 72c4-8 8 4 12-2s6 4 10-2" fill="none" stroke="#3465A4" stroke-width="2.5" stroke-linecap="round"/><path d="M22 80h34" stroke="#22304A" stroke-width="2"/><g transform="rotate(30 76 56)"><rect x="71" y="22" width="10" height="46" rx="2" fill="#22304A" ${S}/><path d="M71 68l5 12 5-12z" fill="#FFD428" ${S}/></g>`},
  {w:'el celular', fr:'le portable', svg:`<rect x="30" y="6" width="40" height="88" rx="8" fill="#22304A" ${S}/><rect x="35" y="16" width="30" height="62" rx="2" fill="#9CC3E6"/><path d="M39 26h16a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H44l-5 4z" fill="#fff"/><path d="M61 48H47a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h10l4 4z" fill="#FFD428"/><circle cx="50" cy="86" r="3.5" fill="#69717A"/>`},
  {w:'el diploma', fr:'le diplôme', svg:`<rect x="10" y="36" width="76" height="24" rx="12" fill="#FAF7F1" ${S}/><ellipse cx="80" cy="48" rx="6" ry="12" fill="#E4DFD2" ${S}/><path d="M44 36v24" stroke="#BF2E00" stroke-width="7"/><path d="M44 58l-8 22 8-5 8 5z" fill="#BF2E00" ${S}/>`},
  {w:'la agenda', fr:"l'agenda", svg:`<rect x="18" y="14" width="64" height="78" rx="5" fill="#3465A4" ${S}/><rect x="26" y="22" width="48" height="62" rx="2" fill="#fff"/><path d="M26 34h48" stroke="#BF2E00" stroke-width="4"/><g fill="#69717A"><rect x="31" y="42" width="8" height="8" rx="1"/><rect x="46" y="42" width="8" height="8" rx="1"/><rect x="61" y="42" width="8" height="8" rx="1"/><rect x="31" y="56" width="8" height="8" rx="1"/><rect x="61" y="56" width="8" height="8" rx="1"/><rect x="31" y="70" width="8" height="8" rx="1"/><rect x="46" y="70" width="8" height="8" rx="1"/><rect x="61" y="70" width="8" height="8" rx="1"/></g><circle cx="50" cy="60" r="7" fill="none" stroke="#BF2E00" stroke-width="3"/><path d="M34 8v12M50 8v12M66 8v12" stroke="#69717A" stroke-width="4" stroke-linecap="round"/>`}
];

const SK = '#F2C29B'; // couleur de peau
SETS.cuerpo = [
  {w:'la cabeza', fr:'la tête', svg:`<path d="M24 58a26 30 0 0 0 52 0V48a26 30 0 0 0-52 0z" fill="${SK}" ${S}/><path d="M22 52c-2-24 12-38 28-38s32 12 28 38c-6-12-16-18-28-18s-22 6-28 18z" fill="#5A3A22" ${S}/><path d="M24 56c-6 0-8 10 0 12M76 56c6 0 8 10 0 12" fill="${SK}" ${S}/><circle cx="40" cy="58" r="3.5" fill="#22304A"/><circle cx="60" cy="58" r="3.5" fill="#22304A"/><path d="M42 74q8 6 16 0" fill="none" ${S}/>`},
  {w:'el ojo', fr:"l'œil", svg:`<path d="M8 54Q50 18 92 54Q50 90 8 54z" fill="#fff" ${S}/><circle cx="50" cy="54" r="17" fill="#3465A4" ${S}/><circle cx="50" cy="54" r="7" fill="#22304A"/><circle cx="56" cy="48" r="3.5" fill="#fff"/><path d="M28 34l-5-9M50 27V16M72 34l5-9" fill="none" ${S}/>`},
  {w:'la nariz', fr:'le nez', svg:`<path d="M50 10c-3 26-12 40-18 52-4 9 2 18 11 16 3 5 11 5 14 0 9 2 15-7 11-16-6-12-15-26-18-52z" fill="${SK}" ${S}/><path d="M41 72q3-4 6-1M53 71q3-3 6 1" fill="none" stroke="#22304A" stroke-width="3" stroke-linecap="round"/>`},
  {w:'la boca', fr:'la bouche', svg:`<path d="M10 50c10-12 22-20 32-15 4 2 12 2 16 0 10-5 22 3 32 15-12 18-26 26-40 26S22 68 10 50z" fill="#D9534F" ${S}/><path d="M10 50q40 10 80 0" fill="none" ${S}/><path d="M30 60q20 8 40 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>`},
  {w:'la oreja', fr:"l'oreille", svg:`<path d="M42 10c24-4 40 14 36 36-2 12-10 18-14 26-5 10-7 18-18 18-10 0-15-8-12-15 3-6 8-8 8-16 0-9-10-14-10-27 0-12 4-20 10-22z" fill="${SK}" ${S}/><path d="M48 26c12-3 19 6 16 16-2 7-9 9-9 16" fill="none" ${S}/>`},
  {w:'el diente', fr:'la dent', svg:`<path d="M20 30c0-13 12-18 21-13 6 3 12 3 18 0 9-5 21 0 21 13 0 15-6 22-8 36-2 14-4 24-11 24-7 0-6-20-11-20s-4 20-11 20c-7 0-9-10-11-24-2-14-8-21-8-36z" fill="#fff" ${S}/><path d="M31 30q6-7 13-3" fill="none" stroke="#9CC3E6" stroke-width="3" stroke-linecap="round"/>`},
  {w:'la mano', fr:'la main', svg:`<path d="M34 92C26 80 18 70 12 60c-4-6 3-12 8-8l10 9V26a6 6 0 0 1 12 0v22V16a6 6 0 0 1 12 0v32V20a6 6 0 0 1 12 0v30V30a6 6 0 0 1 12 0v34c0 14-6 22-14 28z" fill="${SK}" ${S}/>`},
  {w:'el pie', fr:'le pied', svg:`<path d="M26 8h24v48c0 6 4 9 12 11l20 6c9 3 9 17-2 17H26c-6 0-8-6-8-12l4-36z" fill="${SK}" ${S}/><path d="M70 72v12M78 74v10" fill="none" stroke="#D99A6C" stroke-width="3" stroke-linecap="round"/>`},
  {w:'el corazón', fr:'le cœur', svg:`<path d="M50 88C20 66 10 50 10 34a20 20 0 0 1 40-6 20 20 0 0 1 40 6c0 16-10 32-40 54z" fill="#C62828" ${S}/><path d="M24 32a10 10 0 0 1 10-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`},
  {w:'el brazo', fr:'le bras', svg:`<path d="M6 64h28c6-12 22-14 30-6l2-28h20l-2 38c0 14-10 22-24 22H6z" fill="${SK}" ${S}/><rect x="62" y="10" width="28" height="24" rx="9" fill="${SK}" ${S}/><path d="M66 22h20M66 28h20" stroke="#D99A6C" stroke-width="2.5" stroke-linecap="round"/><path d="M36 66q14-8 26 2" fill="none" stroke="#D99A6C" stroke-width="3" stroke-linecap="round"/><path d="M6 64v26" stroke="#3465A4" stroke-width="8"/>`}
];

// Version espagnole (pages de es/) : consignes en espagnol, la traduction française reste en aide.
const ES = document.documentElement.lang === 'es';
const T = (fr, es) => ES ? es : fr;
const board = document.getElementById('board');
const bank = document.getElementById('bank');
const status = document.getElementById('status');
const scoreEl = document.getElementById('score');
const ITEMS = SETS[board.dataset.set] || SETS.restaurante;
let placed = 0, errors = 0, selected = null;

const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function setup(){
  placed = 0; errors = 0; selected = null;
  board.innerHTML = shuffle(ITEMS).map(it => `
    <button type="button" class="pic" data-w="${it.w}" aria-label="${T(`Image : ${it.fr}. Déposer un mot ici`, `Imagen: ${it.fr}. Suelta una palabra aquí`)}">
      <svg viewBox="0 0 100 100" aria-hidden="true">${it.svg}</svg>
      <span class="slot">?</span>
    </button>`).join('');
  bank.innerHTML = shuffle(ITEMS).map(it => `<button type="button" class="word" lang="es" data-w="${it.w}">${it.w}</button>`).join('');
  // Une image déjà trouvée redit son mot quand on la touche.
  board.querySelectorAll('.pic').forEach(p => p.addEventListener('click', () => {
    if(p.classList.contains('done')){ if(window.voz) voz.speak(p.dataset.w); }
    else if(selected) drop(selected, p);
  }));
  bank.querySelectorAll('.word').forEach(w => {
    w.addEventListener('pointerdown', startDrag);
    w.addEventListener('click', () => select(w));
  });
  update();
  say(T('Glissez un mot sur son image, ou touchez un mot puis l\'image.', 'Arrastra cada palabra a su imagen, o toca una palabra y luego la imagen.'));
}

function say(t){ feedback(status, 'info', [['', t]]); }
function update(){ scoreEl.textContent = `${placed} / ${ITEMS.length} · ` + (ES ? `${errors} error${errors === 1 ? '' : 'es'}` : `${errors} erreur${errors > 1 ? 's' : ''}`); }

function select(w){
  if(w.disabled) return;
  if(w.dataset.dragged){ delete w.dataset.dragged; return; } // le clic qui suit un glisser
  if(selected) selected.classList.remove('sel');
  selected = selected === w ? null : w;
  if(selected){ selected.classList.add('sel'); feedback(status, 'info', [['es', w.textContent], ['', T('choisi : touchez l\'image correspondante.', 'elegida: toca la imagen que corresponde.')]]); }
}

function drop(w, pic){
  if(pic.classList.contains('done')) return;
  w.classList.remove('sel'); selected = null;
  if(w.dataset.w === pic.dataset.w){
    pic.classList.add('done');
    pic.querySelector('.slot').textContent = w.dataset.w;
    pic.setAttribute('aria-label', T(`Trouvé : ${w.dataset.w}`, `Encontrada: ${w.dataset.w}`));
    w.disabled = true; w.classList.add('used');
    placed++;
    feedback(status, 'good', [['lead', '¡Bien!'], ['es', w.dataset.w], ['sep', '→'], ['fr', ITEMS.find(it => it.w === w.dataset.w).fr]]);
    if(window.voz) voz.speak(w.dataset.w);
    if(placed === ITEMS.length) finish();
  } else {
    errors++;
    pic.classList.remove('no'); void pic.offsetWidth; pic.classList.add('no');
    feedback(status, 'bad', [['lead', 'No'], ['es', w.dataset.w], ['', T('ne va pas sur cette image. Essayez encore.', 'no va en esta imagen. Inténtalo otra vez.')]]);
  }
  update();
}

// Glisser-déposer à la souris et au doigt
let ghost = null, src = null, sx = 0, sy = 0, moving = false;
function startDrag(e){
  if(e.button > 0 || e.currentTarget.disabled) return;
  src = e.currentTarget; sx = e.clientX; sy = e.clientY; moving = false;
  src.setPointerCapture(e.pointerId);
  src.addEventListener('pointermove', move);
  src.addEventListener('pointerup', end, {once:true});
  src.addEventListener('pointercancel', cancel, {once:true});
}
function move(e){
  if(!moving){
    if(Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;
    moving = true;
    ghost = src.cloneNode(true); ghost.classList.add('ghost'); document.body.appendChild(ghost);
    src.classList.add('lifting');
  }
  ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
  board.querySelectorAll('.pic').forEach(p => p.classList.remove('over'));
  const t = target(e); if(t) t.classList.add('over');
}
function target(e){ const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest('.pic:not(.done)'); }
function end(e){
  src.removeEventListener('pointermove', move);
  if(moving){
    const s0 = src; s0.dataset.dragged = '1'; setTimeout(() => delete s0.dataset.dragged, 80);
    const t = target(e);
    cleanup();
    if(t) drop(src, t);
  }
  src = null;
}
function cancel(){ if(src) src.removeEventListener('pointermove', move); cleanup(); src = null; }
function cleanup(){
  if(ghost){ ghost.remove(); ghost = null; }
  if(src) src.classList.remove('lifting');
  board.querySelectorAll('.pic').forEach(p => p.classList.remove('over'));
  moving = false;
}

function finish(){
  const msg = errors === 0 ? T('¡Excelente! Tout juste du premier coup.', '¡Excelente! Todo bien al primer intento.') : errors <= 3 ? T('¡Muy bien! Toutes les paires sont trouvées.', '¡Muy bien! Encontraste todas las parejas.') : T('Toutes les paires sont trouvées. Recommencez pour faire moins d\'erreurs !', 'Encontraste todas las parejas. ¡Vuelve a empezar para cometer menos errores!');
  feedback(status, 'good', [['', msg]]);
  document.getElementById('done').hidden = false;
  bank.hidden = true;
}

document.getElementById('again').addEventListener('click', () => { document.getElementById('done').hidden = true; bank.hidden = false; setup(); });
setup();
}
