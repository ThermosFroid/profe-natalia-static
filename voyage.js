// « Mi viaje » : le voyage de l'accueil de l'espace élève (accueil-espace.js), de l'Amazone aux Caraïbes, en 26 villes.
// Une ville tous les PAS exercices réussis. Ici : le contour de la Colombie, les cartes postales (dessins SVG) et les textes.
// Si on ajoute des villes, garder la dernière atteignable : (nombre de villes - 1) × PAS exercices au plus.
// PAS est aussi écrit en toutes lettres (« Huit exercices… ») dans espace.html et es/espace.html, comme les 75 % (REUSSI, accueil-espace.js).
export const PAS = 8;

// Contour de la Colombie : longitude, latitude, longitude…
export const COTE = [-71.6,12.45,-71.1,12.1,-71.3,11.8,-71.97,11.6,-72.2,11.1,-72.6,10.8,-72.9,10.45,-73,9.75,-73.35,9.2,-72.8,9.1,-72.7,8.6,-72.4,8.35,-72.45,7.4,-72.2,7.35,-71.9,7,-70.7,7.1,-70.1,6.95,-69.4,6.1,-67.7,6.25,-67.4,6,-67.8,5.3,-67.85,4.5,-67.6,3.75,-67.3,3.3,-67.85,2.85,-67.2,2.3,-66.87,1.25,-67.1,1.15,-67.5,2,-67.9,1.75,-69.8,1.7,-69.85,1.1,-69.2,1,-69.25,.6,-70.05,.55,-70,-.2,-69.6,-.5,-69.4,-1.1,-69.95,-4.3,-70.4,-3.8,-70.7,-3.75,-70.05,-2.7,-70.8,-2.25,-71.4,-2.35,-71.8,-2.15,-72.3,-2.45,-73.1,-2.3,-73.65,-1.25,-74.1,-1,-74.45,-.55,-75.1,-.05,-75.4,-.15,-76.3,.4,-76.6,.25,-77.4,.4,-77.65,.8,-77.85,.8,-78.85,1.4,-79,1.7,-78.6,1.75,-78.65,2.25,-78.4,2.6,-77.95,2.7,-77.5,3.3,-77.1,3.85,-77.5,4.1,-77.3,4.65,-77.55,5.6,-77.3,5.85,-77.5,6.7,-77.9,7.2,-77.75,7.7,-77.45,7.65,-77.25,7.95,-77.5,8.5,-77.35,8.65,-76.85,8.05,-76.75,8.6,-76.1,9.35,-75.65,9.45,-75.65,9.75,-75.5,10.6,-74.9,11.05,-74.25,11.3,-73.4,11.25,-72.25,11.95];
// Longitude et latitude → position sur la carte (viewBox 575 × 790)
export const xy = (lo, la) => [(lo + 79.2) * 46, (12.65 - la) * 46];
const arbres = (n, y, r) => Array.from({length: n}, (_, i) => `<circle cx="${i * 480 / (n - 1)}" cy="${y + (i * 37 % 13)}" r="${r}"/>`).join('');
// Petites aides de dessin : rectangle, forme pleine, trait, cercle (couleurs de :root, style.css)
const R = (x, y, w, h, c, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--${c})"${o ? ` opacity="${o}"` : ''}/>`;
const F = (d, c, o) => `<path d="${d}" fill="var(--${c})"${o ? ` opacity="${o}"` : ''}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const C = (x, y, q, c) => `<circle cx="${x}" cy="${y}" r="${q}" fill="var(--${c})"/>`;
const CIEL = R(0, 0, 480, 210, 'sky');
const blanche = (x, y, l, h, t = 'red') => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="#fff"/>` + F(`M${x - 6} ${y + 2}l10-18h${l - 8}l10 18z`, t);
const cocotier = (x, y, h) => L(`M${x} ${y}q10-${h / 2} 0-${h}`, 'navy', 6) + L(`M${x} ${y - h}q-20-16-34 4M${x} ${y - h}q20-16 34 4M${x} ${y - h}q-14 2-20 20M${x} ${y - h}q14 2 20 20M${x} ${y - h}q0-14 12-20`, 'ok', 6);
// membre d'un personnage : une suite d'articulations [x, y, épaisseur], pour des bras et des jambes qui s'affinent
const membre = (a, c) => { const f = c[0] === '#' ? c : `var(--${c})`; return a.map((q, i) => { let t = `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2] / 2}" fill="${f}"/>`; const b = a[i + 1];
  if (b) { const d = Math.hypot(b[0] - q[0], b[1] - q[1]), x = (q[1] - b[1]) / d / 2, y = (b[0] - q[0]) / d / 2, n = v => v.toFixed(1); t += `<path d="M${n(q[0] + x * q[2])} ${n(q[1] + y * q[2])}L${n(b[0] + x * b[2])} ${n(b[1] + y * b[2])}L${n(b[0] - x * b[2])} ${n(b[1] - y * b[2])}L${n(q[0] - x * q[2])} ${n(q[1] - y * q[2])}z" fill="${f}"/>`; } return t; }).join(''); };
// personnage debout, de face : x, sol, chemise, peau, pantalon (les bras se dessinent à part, selon le geste)
const musicien = (x, y, ch, peau, pa) => membre([[x - 7, y - 54, 14], [x - 9, y - 28, 11], [x - 10, y - 5, 8]], pa) + membre([[x + 7, y - 54, 14], [x + 9, y - 28, 11], [x + 10, y - 5, 8]], pa) + F(`M${x - 20} ${y}q0-7 8-7h6v7zM${x + 20} ${y}q0-7-8-7h-6v7z`, 'navy')
  + `<path d="M${x - 16} ${y - 92}q16-8 32 0l-2 42h-28z" fill="${ch === '-' ? '#fff' : `var(--${ch})`}"/>` + membre([[x, y - 104, 9], [x, y - 94, 10]], peau) + `<circle cx="${x}" cy="${y - 112}" r="11.5" fill="${peau}"/>` + C(x - 4, y - 112, 1.500, 'navy') + C(x + 4, y - 112, 1.500, 'navy') + `<path d="M${x - 5} ${y - 107}q5 5 10 0z" fill="#fff"/>`;
const vueltiao = (x, y) => F(`M${x - 24} ${y}q24-9 48 0-5 5-24 5t-24-5z`, 'sand') + F(`M${x - 11} ${y - 1}q0-14 11-14t11 14q-11 4-22 0z`, 'sand') + L(`M${x - 11} ${y - 4}q11 4 22 0`, 'navy', 3) + L(`M${x - 19} ${y + 1}q19 5 38 0`, 'navy', 1.600, 'stroke-dasharray="4 3"') + L(`M${x - 8} ${y - 10}q8 3 16 0`, 'navy', 1.600, 'stroke-dasharray="3 2.500"');
// Une carte postale par ville (viewBox 480 × 210)
export const SCENES = {
  narino: CIEL + C(86, 62, 32, 'yel')
    // la jungle en deux plans, puis le village sur pilotis et sa passerelle
    + ['sky', 'ok'].map((c, i) => `<g fill="var(--${c})"${i ? ' opacity=".5"' : ''}>${arbres(15, 82, 24)}<rect y="84" width="480" height="40"/></g>`).join('')
    + `<g fill="var(--ok)">${arbres(19, 108, 16)}<rect y="108" width="480" height="18"/></g>` + R(0, 122, 480, 88, 'blue')
    + [[306, 56, 'yel', 'red'], [372, 48, 'sand', 'blue'], [430, 60, 'red', 'yel']].map(m => R(m[0], 82, m[1], 32, m[2]) + F(`M${m[0] - 8} 84l${m[1] / 2 + 8}-24 ${m[1] / 2 + 8} 24z`, m[3] === 'yel' ? 'navy' : m[3]) + R(m[0] + 8, 92, 12, 22, 'navy') + R(m[0] + 28, 91, 12, 11, 'sky')).join('')
    + R(294, 113, 186, 5, 'sand') + [302, 332, 362, 392, 422, 452, 476].map(x => R(x, 117, 4, 16, 'navy')).join('')
    + L('M20 140h50M300 142h60M400 150h56M26 184h44M392 196h60M230 198h50', 'sky', 3, 'opacity=".7"')
    // le dauphin qui saute
    + '<g transform="translate(-26 0)"><g fill="#F2A9A0"><path d="M112 172q2-72 72-94 30-9 54 0 22-2 30 18l36 14q6 5-1 8l-42 0q-14 4-28 0-46-2-78 54z"/><path d="M164 90q0-14 20-22 0 10 10 14z"/></g>' + '<path d="M261 117q-14 4-28 0-46-2-78 54l-14 1q24-64 88-66 18 0 32 11z" fill="var(--rose)"/><path d="M218 114q2 22-20 34-4-20 6-34z" fill="#D9857B"/>' + L('M301 113q-22 2-38-5', 'red', 2) + C(256, 97, 3.5, 'navy')
    + `<ellipse cx="134" cy="174" rx="40" ry="8" fill="var(--sky)"/><ellipse cx="134" cy="175" rx="26" ry="4" fill="var(--blue)"/>` + L('M96 160l-8-12M108 154l-4-16M172 160l10-10', 'sky', 4) + C(92, 138, 3, 'sky') + C(186, 142, 3, 'sky') + '</g>'
    // un deuxième, le dos hors de l'eau
    + '<path d="M296 182q14-24 44-22 20-2 26 12l24 7q3 3-1 4z" fill="#F2A9A0"/><path d="M314 164q2-10 14-12 0 6 5 9z" fill="#F2A9A0"/>' + C(359, 172, 2.500, 'navy') + L('M284 184h118', 'sky', 4),
  araracuara: CIEL + C(240, 52, 26, 'yel')
    + ['sky', 'ok'].map((c, i) => `<g fill="var(--${c})"${i ? ' opacity=".5"' : ''}>${arbres(15, 76, 18)}<rect y="78" width="480" height="40"/></g>`).join('')
    // le fleuve qui se resserre, avec ses rapides
    + F('M206 92h68l16 34 120 84H70l120-84z', 'blue') + L('M222 104q9 6 18 0t18 0M208 122q12 8 26 0t30 2M186 142q18 10 38 0t44 2M150 164q24 12 50 0t54 2 46-4M116 190q30 12 62 0t70 2 60-4', 'sky', 4) + [[236, 134], [286, 152], [216, 176]].map(b => `<ellipse cx="${b[0]}" cy="${b[1]}" rx="12" ry="6" fill="var(--navy)"/>` + L(`M${b[0] - 15} ${b[1] + 5}q15 7 30 0`, 'sky', 4)).join('')
    // les deux falaises et leurs couches
    + F('M0 62h150l26 8 24 14 6 40-60 34-70 52H0z', 'red') + F('M176 70l24 14 6 40-34 20z', 'navy', .35) + F('M480 56H332l-28 10-24 18-6 40 56 34 80 52h70z', 'red') + F('M304 66l-24 18-6 40 34 20z', 'navy', .35)
    + L('M0 92h126l30 8M0 124h110l36 10M0 156h70l30 8M480 88H350l-28 10M480 120H366l-32 12M480 154h-70l-24 8', 'navy', 5, 'opacity=".28"') + L('M60 98v20M100 66v20M28 130v20M420 94v20M376 62v20M448 126v22', 'navy', 3, 'opacity=".28"')
    + `<g fill="var(--ok)">${[4, 30, 56, 82, 108, 134].map((x, i) => `<circle cx="${x}" cy="${54 + i * 11 % 9}" r="18"/>`).join('')}${[352, 378, 404, 430, 456, 480].map((x, i) => `<circle cx="${x}" cy="${48 + i * 7 % 9}" r="18"/>`).join('')}</g>`
    // le sentier, à pied
    + F('M0 176q70-14 124-6l-54 40H0z', 'sand') + [[34, 'yel', 'blue'], [74, 'blue', 'yel']].map(m => L(`M${m[0] - 3} 184l-5 15M${m[0] + 3} 184l6 15`, 'navy', 5) + `<rect x="${m[0] - 15}" y="158" width="11" height="20" rx="4" fill="var(--${m[2]})"/><rect x="${m[0] - 7}" y="156" width="14" height="30" rx="6" fill="var(--${m[1]})"/><circle cx="${m[0] + 1}" cy="147" r="8" fill="#9A5F38"/><path d="M${m[0] + 5} 164l11 8" stroke="#9A5F38" stroke-width="4" stroke-linecap="round"/>` + F(`M${m[0] - 13} 145q14-5 28 0l-7-2q-1-9-7-9t-7 9z`, 'sand') + L(`M${m[0] - 11} 144q12-4 24 0`, 'sand', 3)).join('') + L('M90 168l3 30', 'navy', 3),
  mitu: CIEL + C(60, 56, 26, 'yel')
    + ['sky', 'ok'].map((c, i) => `<g fill="var(--${c})"${i ? ' opacity=".5"' : ''}>${arbres(15, 80, 26)}<rect y="84" width="480" height="60"/></g>`).join('')
    + `<g fill="var(--ok)">${arbres(17, 116, 20)}<rect y="116" width="480" height="50"/></g>` + F('M0 158q240-14 480 0v52H0z', 'sand')
    // la maloca : toit de palmes et façade peinte
    + F('M108 166L240 30l132 136-20 4L240 56 128 170z', 'navy') + F('M126 166L240 48l114 118z', 'sand')
    + L('M150 142l15-12 15 12 15-12 15 12M270 142l15-12 15 12 15-12 15 12', 'red', 5) + L('M150 156h60M270 156h60', 'navy', 4) + L('M196 118h88M212 102h56', 'red', 5) + [214, 240, 266].map(x => C(x, 110, 3.500, 'navy')).join('') + F('M240 66l12 14-12 14-12-14z', 'red') + C(240, 80, 4, 'yel')
    + F('M218 168v-34q22-14 44 0v34z', 'navy') + L('M240 30l-9-12M240 30l9-12', 'navy', 5)
    // deux personnes, deux langues
    + [[74, 'red', 1], [406, 'blue', -1]].map(m => L(`M${m[0] - 6} 178v20M${m[0] + 6} 178v20`, 'navy', 7) + `<rect x="${m[0] - 13}" y="142" width="26" height="42" rx="10" fill="var(--${m[1]})"/><path d="M${m[0] + 9 * m[2]} 154l${18 * m[2]} 2 ${6 * m[2]}-10" fill="none" stroke="#9A5F38" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${m[0]}" cy="127" r="13" fill="#9A5F38"/>` + F(`M${m[0] - 14} 130q-3-20 14-20t14 20q-${m[2] > 0 ? 6 : 20}-4-${m[2] > 0 ? 10 : 18}-10-8 6-${m[2] > 0 ? 18 : 10} 10z`, 'navy')).join('')
    + '<path transform="translate(-14 0)" d="M72 60h72a9 9 0 0 1 9 9v22a9 9 0 0 1-9 9h-30l-14 13-1-13H72a9 9 0 0 1-9-9V69a9 9 0 0 1 9-9z" fill="#fff"/>' + L('M64 82l8-9 8 9 8-9 8 9 8-9 8 9 8-9', 'red', 5)
    + F('M350 52h72a9 9 0 0 1 9 9v22a9 9 0 0 1-9 9h-27l-1 13-14-13h-30a9 9 0 0 1-9-9V61a9 9 0 0 1 9-9z', 'blue') + L('M356 72q7-10 14 0t14 0 14 0 14 0', 'yel', 5),
  guaviare: CIEL + C(424, 40, 24, 'yel')
    + ['sky', 'ok'].map((c, i) => `<g fill="var(--${c})"${i ? ' opacity=".5"' : ''}>${arbres(13, 92, 26)}<rect y="96" width="480" height="114"/></g>`).join('')
    // la paroi, avec son surplomb
    + F('M36 210L52 40q90-22 190-18t180 24l22 164z', 'sand') + F('M52 40q90-22 190-18t180 24l3 20q-90-20-184-23T49 60z', 'grey', .55) + F('M422 46l22 164h-34l-10-168z', 'navy', .16) + L('M60 92l18 6 6 22M396 78l-16 10M56 158l22-4M150 34l4 12M330 36l-4 14', 'grey', 2.500, 'opacity=".5"')
    + `<g fill="var(--ok)">${[62, 88, 116, 146, 178, 210, 244, 278, 312, 344, 374, 402].map((x, i) => `<circle cx="${x}" cy="${[36, 30, 24, 22, 20, 18, 18, 20, 22, 26, 32, 38][i]}" r="${13 + i % 3 * 2}"/>`).join('')}</g>`
    // les peintures : cerf, danseurs, main, tortue, poisson, soleil, zigzags
    + F('M86 84q20-6 40 0l10-14 8-2 8 6-9 4-7 16v24h-5l-2-18H98l-3 18h-5l-1-22z', 'red') + L('M142 68l-4-12M138 60l-6-4M144 67l5-11M148 60l6-3', 'red', 3)
    + [186, 212, 238, 264].map((x, i) => C(x, 72, 5.500, 'red') + L(`M${x} 78v18M${x} 82l-13 ${i % 2 ? 8 : -8}M${x} 82l13 ${i % 2 ? -8 : 8}M${x} 96l-8 14M${x} 96l8 14`, 'red', 4.500)).join('')
    + F('M306 98q-8-8-14-12-3-6 4-4l8 6-4-22q1-5 5-1l5 19 1-23q3-5 6 0l0 23 6-20q4-4 6 1l-4 22 8-9q6-1 3 5l-10 18q-9 9-20-3z', 'red')
    + '<ellipse cx="116" cy="142" rx="18" ry="13" fill="var(--red)"/>' + L('M103 132l-8-7M129 132l8-7M103 152l-8 7M129 152l8 7M134 142h9M106 142h20M116 134v16', 'red', 5) + L('M106 142h20M116 133v18', 'sand', 2)
    + L('M160 146l10-10 10 10 10-10 10 10 10-10 10 10M160 160l10-10 10 10 10-10 10 10 10-10 10 10', 'red', 4)
    + F('M244 144q20-18 44 0l14-10v22l-14-10q-24 16-44-2z', 'red') + C(254, 143, 2, 'sand') + C(352, 146, 8, 'red') + L('M352 130v-5M352 162v5M336 146h-5M368 146h5M341 135l-4-4M363 135l4-4M341 157l-4 4M363 157l4 4', 'red', 3.500) + [[368, 92], [378, 100], [368, 108], [358, 100]].map(b => C(b[0], b[1], 3, 'red')).join('')
    // la forêt au pied, et une personne qui regarde
    + `<g fill="var(--ok)">${arbres(17, 200, 18)}<rect y="202" width="480" height="8"/></g>`
    + '<g transform="translate(-62 0)"><rect x="288" y="176" width="22" height="34" rx="9" fill="var(--blue)"/><rect x="291" y="180" width="16" height="22" rx="5" fill="var(--yel)"/><circle cx="299" cy="167" r="8" fill="#9A5F38"/>' + F('M284 166q15-5 30 0l-7-2q-1-10-8-10t-8 10z', 'navy') + L('M285 165q14-4 28 0', 'navy', 3) + '</g>',
  macarena: CIEL + C(392, 44, 26, 'yel')
    + F('M0 78q90-52 190-20t290-22v100H0z', 'sky') + F('M0 78q90-52 190-20t290-22v100H0z', 'ok', .5) + `<g fill="var(--ok)">${arbres(19, 94, 18)}<rect y="96" width="480" height="60"/></g>`
    // la rivière et ses deux petites cascades
    + F('M196 96h92l10 26 70 24 112 26v38H0v-34l110-28 74-26z', 'blue')
    + F('M196 96h92l2 6h-96z', 'sky', .8) + F('M184 120h114l6 14H172z', 'sky') + L('M196 122v10M216 122v10M236 122v10M256 122v10M276 122v10', 'blue', 3)
    // le fond coloré : plantes rouges, sable jaune, algues vertes
    + F('M176 146q40-10 96 0 50 6 84 6-30 14-90 10-70-2-90-16z', 'red') + F('M60 172q50-20 120-8 34 8 40 16-60 12-110 6-40-4-50-14z', 'red') + F('M250 178q60-14 130-4 40 8 56 18-70 12-130 2-46-6-56-16z', 'red')
    + F('M112 158q30-10 62-2-20 8-62 2zM300 164q40-6 82 4-40 6-82-4zM196 190q40-6 80 8-50 8-80-8z', 'yel') + F('M0 184q40-8 76 6-30 10-76 8zM380 200q50-10 100-4v14H380z', 'ok') + F('M106 198q40-6 84 6-40 6-84-6z', 'yel')
    + L('M196 150q14 5 28 0t28 2M84 174q16 6 32 0t32 0M290 182q16 6 32 0t32 2 32 2', 'rose', 2.500, 'opacity=".7"') + L('M214 142h40M20 176h40M400 184h50M150 202h30', 'sky', 3, 'opacity=".8"')
    // les rochers
    + F('M0 150q40-22 84-16 34 4 52 16-30 16-70 18-40 4-66 14z', 'navy') + F('M480 138q-50-16-96-10-30 4-44 16 40 14 78 18 34 4 62 14z', 'navy') + F('M164 104q18-10 32-4l-4 20-20 12q-20-6-8-28zM290 98q20-6 34 8 10 20-8 28l-20-14z', 'navy') + [[60, 148, 9], [92, 146, 6], [420, 144, 9], [452, 150, 6]].map(b => `<ellipse cx="${b[0]}" cy="${b[1]}" rx="${b[2]}" ry="${b[2] / 2.4}" fill="var(--blue)"/>`).join('')
    // une personne qui admire, assise sur le rocher
    + L('M30 134l14 0 2 14', 'blue', 7) + '<rect x="18" y="104" width="18" height="32" rx="8" fill="var(--yel)"/><path d="M30 114l12 12" stroke="#9A5F38" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="94" r="9" fill="#9A5F38"/>' + F('M14 92q14-5 28 0l-6-2q-1-10-8-10t-8 10z', 'sand') + L('M15 91q13-4 26 0', 'sand', 3),
  agustin: CIEL + C(66, 48, 26, 'yel') + F('M0 104l70-46 80 36 90-60 100 58 60-30 80 40v80H0z', 'sky') + F('M0 104l70-46 80 36 90-60 100 58 60-30 80 40v80H0z', 'ok', .5)
    + `<g fill="var(--ok)">${[...Array(15)].map((_, i) => `<circle cx="${i * 34.300}" cy="${118 + Math.abs(i - 7) * -2 + i * 7 % 6}" r="22"/>`).join('')}<rect y="116" width="480" height="60"/></g>` + F('M0 168q240-26 480 0v42H0z', 'ok') + F('M0 168q240-26 480 0v42H0z', 'yel', .22)
    // la dalle de pierre et ses piliers
    + `<ellipse cx="240" cy="196" rx="190" ry="9" fill="var(--navy)" opacity=".22"/>` + R(172, 66, 16, 126, 'navy', .8) + R(292, 66, 16, 126, 'navy', .8) + F('M146 50q94-18 188 0l8 18H138z', 'grey') + F('M138 68h204l-4 7H142z', 'navy')
    // les statues : grande tête, crocs de jaguar, mains sur le ventre
    + [[240, 1, 1], [104, .82, 0], [376, .82, 0]].map(b => `<g transform="translate(${b[0]} 194) scale(${b[1]})">` + F('M-32 0l-4-96q0-20 36-20t36 20L32 0z', 'grey') + F('M14-114q22 4 22 18L32 0H18z', 'navy', .28)
      + F('M-38-100q0-20 38-20t38 20l-3 8h-70z', 'grey') + L('M-35-93h70', 'navy', 3) + L('M-22-104h8M-4-106h8M14-104h8', 'sand', 4)
      + [-15, 15].map(x => F(`M${x - 11}-80q11-12 22 0-11 11-22 0z`, 'sand') + C(x, -80, 4, 'navy')).join('') + F('M-5-78h10l5 14h-20z', 'sand', .75)
      + F('M-20-60h40v13q-20 6-40 0z', 'navy') + F('M-18-60h9l-4.500 11zM9-60h9l-4.500 11z', 'sand') + F('M-7-60h14v6H-7z', 'sand') + L('M-32-42h62', 'navy', 2.500, 'opacity=".6"')
      + (b[2] ? L('M-28-34q6 14 20 14M28-34q-6 14-20 14', 'sand', 6) + L('M-8-22v6M8-22v6', 'sand', 5) : L('M20-34L-14-10', 'sand', 7) + C(-15, -10, 5, 'sand') + L('M-26-34v18', 'sand', 5)) + '</g>').join('')
    + L('M20 188l4-9 4 9M150 200l4-9 4 9M320 201l4-9 4 9M448 188l4-9 4 9', 'ok', 4) + [[36, 196], [180, 204], [440, 198]].map(b => C(b[0], b[1], 4, 'red') + C(b[0], b[1], 1.500, 'yel')).join(''),
  popayan: R(0, 0, 480, 210, 'navy') + C(420, 38, 18, 'sand') + C(412, 34, 15, 'navy') + [[30, 22], [74, 44], [120, 18], [236, 34], [300, 20], [346, 46], [380, 16], [456, 74], [18, 70]].map((b, i) => C(b[0], b[1], i % 3 ? 1.800 : 2.800, i % 2 ? 'sky' : 'yel')).join('')
    + F('M0 96l80-30 60 20 70-46 90 50 80-24 100 34v60H0z', 'blue', .55)
    // le dôme de la cathédrale
    + '<g fill="#fff"><path d="M292 84a34 34 0 0 1 68 0z"/><rect x="288" y="82" width="76" height="34"/><rect x="321" y="38" width="10" height="16"/></g>' + F('M294 84a32 32 0 0 1 64 0z', 'red') + L('M326 38v-14M321 29h10', 'yel', 3) + [300, 320, 340].map(x => R(x, 92, 12, 16, 'blue')).join('')
    // les maisons blanches
    + blanche(0, 106, 118, 80) + blanche(362, 106, 118, 80) + blanche(262, 114, 100, 72)
    + [16, 78].map(x => R(x, 120, 22, 26, 'ok') + R(x + 3, 123, 7, 20, 'yel') + R(x + 12, 123, 7, 20, 'yel') + R(x - 4, 145, 30, 5, 'navy') + L(`M${x} 138v8M${x + 7} 138v8M${x + 15} 138v8M${x + 22} 138v8M${x - 3} 138h28`, 'navy', 2)).join('')
    + [378, 440].map(x => R(x, 120, 22, 26, 'blue') + R(x + 3, 123, 7, 20, 'yel') + R(x + 12, 123, 7, 20, 'yel') + R(x - 4, 145, 30, 5, 'navy') + L(`M${x} 138v8M${x + 7} 138v8M${x + 15} 138v8M${x + 22} 138v8M${x - 3} 138h28`, 'navy', 2)).join('')
    + F('M46 186v-26a11 11 0 0 1 22 0v26zM410 186v-26a11 11 0 0 1 22 0v26z', 'red') + [274, 304, 334].map(x => F(`M${x} 186v-36a9 9 0 0 1 18 0v36z`, 'navy')).join('') + L('M262 132h100', 'sand', 4)
    // la tour de l'horloge
    + '<path d="M152 186V52h72v134z" fill="#fff"/>' + R(208, 52, 16, 134, 'sand') + F('M144 54l44-34 44 34z', 'red') + L('M146 98h84M150 146h76', 'sand', 5) + L('M188 20V8', 'yel', 3) + C(188, 76, 16, 'navy') + C(188, 76, 12.500, 'sand') + L('M188 76v-8M188 76l6 4', 'navy', 2.500) + F('M180 138v-18a8 8 0 0 1 16 0v18z', 'navy') + F('M176 186v-20a12 12 0 0 1 24 0v20z', 'red')
    // la rue pavée, les lanternes et deux passants
    + R(0, 184, 480, 26, 'grey') + L('M10 194h22M52 194h22M94 194h22M136 194h22M220 194h22M330 194h22M372 194h22M414 194h22M456 194h22M30 204h22M72 204h22M114 204h22M200 204h22M310 204h22M352 204h22M394 204h22M436 204h22', 'navy', 3, 'opacity=".4"')
    + [132, 246].map(x => C(x, 124, 13, 'yel').replace('/>', ' opacity=".25"/>') + L(`M${x} 134v54M${x - 5} 134h10`, 'sand', 3.500) + L(`M${x - 5} 188h10`, 'sand', 5) + F(`M${x - 6} 117h12l-3 15h-6z`, 'yel') + F(`M${x - 9} 118l9-8 9 8z`, 'sand')).join('')
    + [[272, 'yel', 'navy'], [294, 'blue', 'red']].map((m, i) => L(`M${m[0] - 4} 188l-2 13M${m[0] + 4} 188l3 13`, m[2], 5) + `<rect x="${m[0] - 8}" y="161" width="16" height="30" rx="7" fill="var(--${m[1]})"/><circle cx="${m[0]}" cy="152" r="7.500" fill="#9A5F38"/>` + F(`M${m[0] - 8} 153q-1-11 8-11t8 11q-8-6-16 0z`, 'navy')).join('') + '<path d="M278 172l9 0" stroke="#9A5F38" stroke-width="4" stroke-linecap="round"/>',
  nuqui: CIEL + C(78, 56, 28, 'yel')
    // la côte couverte de forêt, jusqu'à la mer
    + F('M260 112q40-50 96-44 50-40 124-30v80H260z', 'ok', .5) + `<g fill="var(--ok)">${[[352, 100], [374, 92], [398, 84], [422, 78], [448, 72], [474, 68]].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="20"/>`).join('')}<path d="M334 116q40-22 146-40v44H334z"/></g>`
    + R(0, 112, 480, 98, 'blue') + F('M324 116q80-12 156-8v16q-80-2-156-8z', 'sand')
    + L('M16 130h60M96 144h40M370 142h70M330 158h40M20 170h70M50 190h50', 'sky', 3, 'opacity=".7"')
    // la baleine à bosse qui jaillit
    + F('M262 122q40-2 60 32-38 4-64-14z', 'navy') + F('M168 178c2-62 40-122 98-138 20-4 34 2 36 16 2 40-24 82-32 122z', 'navy') + '<path d="M301 54c4 42-22 84-31 124h-38c-4-34 4-66 20-90 12-16 30-28 49-34z" fill="#fff"/>' + L('M290 68q-34 32-42 108M297 74q-28 38-36 102M299 92q-18 34-26 76', 'grey', 2, 'opacity=".55"')
    + L('M298 52q-30 8-52 38', 'sky', 2.500) + C(238, 92, 3.500, 'sky') + C(238, 92, 1.800, 'navy') + F('M224 112q-52-12-86 22 46 14 90 4z', 'navy') + L('M222 128q-38 8-76 5', 'sky', 4) + [[262, 50], [274, 46], [286, 44], [248, 58]].map(b => C(b[0], b[1], 2, 'grey')).join('')
    // les éclaboussures
    + `<ellipse cx="222" cy="180" rx="84" ry="12" fill="var(--sky)"/><ellipse cx="222" cy="184" rx="60" ry="7" fill="var(--blue)"/>` + F('M140 180q-8-22-24-28 26 0 40 22zM304 180q10-24 30-28-28-2-46 20z', 'sky') + L('M158 166l-8-20M290 164l10-18', 'sky', 5) + [[122, 138], [140, 130], [318, 138], [304, 128], [340, 144]].map(b => C(b[0], b[1], 3.500, 'sky')).join('')
    // la plage au premier plan
    + F('M356 210q30-26 124-28v28z', 'sand') + cocotier(448, 194, 58) + '<rect x="398" y="172" width="15" height="25" rx="7" fill="var(--red)"/><circle cx="405" cy="163" r="7.500" fill="#9A5F38"/><path d="M401 178l-13-9" stroke="#9A5F38" stroke-width="4" stroke-linecap="round"/>' + L('M402 195v9M409 195v9', 'navy', 5) + F('M397 164q-1-11 8-11t8 11q-8-5-16 0z', 'navy'),
  manizales: CIEL + C(418, 44, 24, 'yel')
    // le volcan du Ruiz, enneigé, avec sa fumée
    + F('M96 124L206 34q22-12 48 0l126 90z', 'grey') + '<path d="M170 64l36-30q22-12 48 0l40 28-16 12-15-10-14 16-19-14-20 16-16-16-12 10z" fill="#fff"/>' + F('M206 34q22-12 48 0-24 8-48 0z', 'navy', .5) + L('M228 26q-12-8 0-14t2-14', 'sand', 7) + L('M150 96l16-14M310 92l-14-14M240 104l6-16', 'navy', 3, 'opacity=".3"')
    // la ville sur sa crête et sa cathédrale
    + F('M0 146q90-34 200-32t280-20v116H0z', 'sky') + F('M0 146q90-34 200-32t280-20v116H0z', 'ok', .6)
    + [[186, 98, 20, 'yel'], [208, 92, 18, 'red'], [228, 98, 18, '-'], [292, 90, 20, '-'], [314, 84, 18, 'red'], [334, 88, 22, 'blue'], [358, 82, 18, 'yel'], [378, 86, 22, '-'], [402, 80, 18, 'red'], [422, 84, 20, 'yel'], [444, 78, 22, '-']].map(b => `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="30" fill="${b[3] === '-' ? '#fff' : `var(--${b[3]})`}"/>` + F(`M${b[0] - 2} ${b[1] + 1}l4-7h${b[2] - 4}l4 7z`, b[3] === 'red' ? 'navy' : 'red') + R(b[0] + 4, b[1] + 7, 4, 6, 'navy') + R(b[0] + b[2] - 8, b[1] + 7, 4, 6, 'navy')).join('')
    + F('M250 118V84h36v34zM262 84l6-44 6 44zM250 84l4-22 4 22zM278 84l4-22 4 22z', 'sand') + F('M264 118v-14a4 4 0 0 1 8 0v14z', 'navy') + C(268, 93, 4, 'blue') + L('M268 40v-8M265 35h6', 'navy', 2) + F('M170 128q120-14 310-24v14q-190 12-310 20z', 'ok')
    // les rangs de caféiers
    + F('M0 150q110-24 240-14t240-22v96H0z', 'ok') + [146, 160, 176].map((y, i) => L(`M${i * -7} ${y + 8}q120-26 246-14t240-20`, 'navy', 8 + i * 1.500, `stroke-dasharray="1 ${14 + i * 3}" opacity=".45"`)).join('')
    // une personne qui récolte le café
    + membre([[96, 152, 20], [94, 200, 18]], 'blue') + membre([[108, 152, 18], [114, 204, 16]], 'blue')
    + membre([[96, 124, 9], [80, 142, 7], [98, 156, 5.500]], '#9A5F38') + F('M90 116q12-7 24 0 6 18 3 42H88q-3-24 2-42z', 'red') + membre([[94, 122, 12], [85, 134, 10]], 'red') + membre([[111, 122, 12], [124, 130, 10]], 'red') + membre([[124, 130, 7.500], [148, 124, 5], [153, 122, 5]], '#9A5F38')
    + L('M92 118l22 40', 'sand', 3.500) + membre([[102, 108, 8], [102, 116, 8]], '#9A5F38') + '<circle cx="103" cy="98" r="11" fill="#9A5F38"/><path d="M113 96l4 6-5 1z" fill="#9A5F38"/>' + F('M91 98q0-10 12-11 9 0 11 6-10 0-13 4l-2 9q-7-2-8-8z', 'navy') + F('M84 92q18-8 38 0l-8-3q-1-13-11-13t-11 13z', 'sand') + L('M85 92q18-6 36 0', 'sand', 4) + L('M93 87q10-3 20 0', 'navy', 3)
    + F('M84 158h44l-6 30q-16 5-32 0z', '-').replace('var(---)', '#C98B4E') + L('M88 168h37M90 178h32M96 160l3 28M106 160v29M116 160l-3 28', 'navy', 1.500, 'opacity=".45"') + [[90, 157], [98, 153], [106, 156], [114, 152], [121, 157], [102, 150], [110, 149]].map(b => C(b[0], b[1], 4.500, 'red')).join('') + L('M84 159h44', 'sand', 4)
    // la branche de caféier au premier plan
    + L('M206 212q-10-60-46-98M192 160q24-12 40-34M176 134q16-2 30-14', 'navy', 4) + [[160, 112, -40], [150, 134, 20], [182, 118, -70], [208, 118, -20], [172, 158, 25], [232, 124, -30], [214, 152, 40], [184, 184, 15], [222, 184, -30], [240, 146, 20]].map(b => `<g transform="translate(${b[0]} ${b[1]}) rotate(${b[2]})">` + F('M-21 0q21-17 42 0-21 17-42 0z', 'navy', .35) + F('M-19 0q19-15 38 0-19 15-38 0z', 'sky') + F('M-19 0q19-15 38 0-19 15-38 0z', 'ok', .72) + L('M-14 0h28', 'sky', 1.500, 'opacity=".8"') + '</g>').join('') + [[164, 126], [172, 130], [165, 136], [196, 150], [203, 156], [195, 160], [222, 134], [228, 140], [204, 178], [198, 186], [208, 188]].map(b => C(b[0], b[1], 5, 'red') + C(b[0] - 1.500, b[1] - 1.500, 1.300, 'rose')).join(''),
  tatacoa: R(0, 0, 480, 210, 'navy')
    // la Voie lactée et les étoiles
    + F('M150 0h110q60 60 180 128H300Q220 80 150 0z', 'blue', .45) + F('M184 0h46q60 64 160 124h-50Q250 84 184 0z', 'sky', .22) + [...Array(70)].map((_, i) => C(i * 137.500 % 480, i * 61.800 % 128 + 3, [.9, 1.300, 1, 2.200, 1.100][i % 5], i % 4 ? 'sky' : 'yel')).join('') + [...Array(34)].map((_, i) => C(196 + i * 5.500 + (i * 29 % 38) - 12, 4 + i * 3.500 + (i * 17 % 24) - 10, [1, 1.600, .9][i % 3], i % 5 ? 'sky' : 'yel')).join('')
    + [[64, 40], [408, 34], [296, 26]].map(b => F(`M${b[0]} ${b[1] - 10}l2.500 7.500 7.500 2.500-7.500 2.500-2.500 7.500-2.500-7.500-7.500-2.500 7.500-2.500z`, 'yel')).join('') + L('M112 24l40 18', 'sky', 2.500) + C(154, 43, 3, 'yel')
    // le désert, rouge d'un côté, gris de l'autre
    + F('M250 134l34-22 26 14 38-32 34 26 30-20 34 24 34-16v90H250z', 'grey') + F('M284 112l-6 40M348 94l-10 50', 'grey') + F('M0 128l30-24 34 18 40-36 38 44 30 8 30-4 36-8 34 30v60H0z', 'red')
    + L('M30 106l-8 40M42 112l4 40M104 88l-12 54M108 90l2 56M114 94l14 48M212 136l4 20', 'navy', 3, 'opacity=".32"') + L('M286 114l-6 34M292 118l6 32M348 96l-10 46M352 98l4 48M358 102l14 40M412 102l-6 40M420 108l8 36M450 126l6 24', 'navy', 3, 'opacity=".4"')
    + F('M0 168q80-22 170-10 60 8 96 2l-20 50H0z', 'red') + F('M0 168q80-22 170-10 60 8 96 2l-20 50H0z', 'yel', .18) + F('M246 164q100-20 234-4v50H232z', 'grey') + F('M246 164q100-20 234-4v50H232z', 'sand', .3) + F('M266 160q-10 24-30 50h16q18-26 26-51z', 'sand', .55)
    // les cactus
    + [[44, 196, 1], [440, 194, 1.150], [390, 178, .6]].map(b => `<g transform="translate(${b[0]} ${b[1]}) scale(${b[2]})">` + L('M0 0v-66M0-22h-17v-22M0-32h17v-20', 'ok', 12) + L('M0-4v-58M-17-28v-12M17-38v-10', 'sky', 1.500, 'opacity=".5" stroke-dasharray="3 5"') + C(0, -73, 4, 'red') + '</g>').join('')
    // une personne regarde dans le télescope
    + L('M216 114l-18 87M216 114l4 90M216 114l24 84', 'sand', 4) + '<g transform="translate(217 112) rotate(-30)">' + '<rect x="-24" y="-7" width="62" height="14" rx="3" fill="#fff"/>' + R(30, -9, 12, 18, 'yel') + R(-32, -4, 10, 8, 'grey') + R(0, -7, 5, 14, 'blue') + '</g>'
    + membre([[146, 162, 14], [158, 180, 10], [148, 201, 7]], 'blue') + membre([[142, 162, 14], [138, 182, 10], [128, 201, 7]], 'blue') + F('M145 198h7l9 5v3h-17zM125 198h7l9 5v3h-17z', 'navy')
    + F('M136 164q-4-22 14-40 8-6 16 0 3 8-3 16-8 12-9 26-10 3-18-2z', 'yel') + membre([[160, 130, 9], [172, 150, 7.500]], 'yel') + membre([[172, 150, 6], [195, 131, 4.500]], '#9A5F38') + membre([[163, 128, 7], [168, 122, 7]], '#9A5F38') + '<circle cx="174" cy="117" r="10" fill="#9A5F38"/>' + F('M163 119q-2-14 11-14 9 0 10 8-9-1-12 4l-2 9q-6-2-7-7z', 'sand') + C(170, 104, 3, 'red'),
  zipaquira: R(0, 0, 480, 210, 'navy')
    // les voûtes creusées dans le sel, l'une derrière l'autre
    + F('M30 210V118Q60 8 240 8t210 110v92z', 'blue', .35) + F('M84 210v-86Q104 28 240 28t156 96v86z', 'blue', .5) + F('M134 210v-80q14-82 106-82t106 82v80z', 'blue')
    + L('M44 128q10-34 34-56M60 166q0-20 6-40M436 128q-10-34-34-56M420 166q0-20-6-40M112 60q30-22 66-30M368 60q-30-22-66-30M98 150q0-24 8-44M382 150q0-24-8-44', 'sky', 2.500, 'opacity=".45"')
    // la grande croix lumineuse
    + `<g fill="var(--sky)"><ellipse cx="240" cy="112" rx="76" ry="66" opacity=".16"/><ellipse cx="240" cy="112" rx="52" ry="52" opacity=".22"/></g>` + '<path d="M231 58h18v24h26v17h-26v62h-18V99h-26V82h26z" fill="#fff"/>' + F('M249 58h4v24h-4zM275 82h4v17h-4zM249 99h4v62h-4z', 'sky', .7)
    // l'autel et l'allée
    + F('M208 160h64l5 14h-74z', 'sand') + F('M203 174h74v5h-74z', 'grey') + F('M134 178h212v32H134z', 'navy', .35) + F('M216 179h48l34 31H182z', 'sky', .35) + L('M206 189h68M196 199h88', 'sky', 2, 'opacity=".5"')
    // les piliers de sel et les cristaux
    + [[92, 1], [388, -1]].map(b => F(`M${b[0] - 20} 210l5-128q15-12 30 0l5 128z`, 'sand') + F(`M${b[0] + (b[1] > 0 ? 6 : -16)} 210l2-130q5 0 8 4l4 126z`, 'grey', .3) + L(`M${b[0] - 12} 104h10M${b[0] + 2} 128h9M${b[0] - 13} 152h10M${b[0] + 1} 176h10`, 'grey', 2.500, 'opacity=".5"')).join('')
    + [[20, 210, 1.100], [50, 210, .7], [430, 210, .8], [462, 210, 1.150]].map(b => `<g transform="translate(${b[0]} ${b[1]}) scale(${b[2]})"><path d="M-18 0l4-26 8-10 8 10 2 26zM0 0l3-16 8-8 7 8 2 16z" fill="#fff"/><path d="M-6-36l8 10 2 26h-8zM11-24l7 8 2 16h-8z" fill="var(--sky)"/></g>`).join('')
    // les bougies
    + [122, 146, 334, 358].map(x => C(x, 174, 12, 'yel').replace('/>', ' opacity=".22"/>') + R(x - 3, 180, 6, 22, 'sand') + F(`M${x} 166q6 7 0 13-6-6 0-13z`, 'yel')).join('')
    // deux visiteurs, de dos, qui lèvent la tête
    + membre([[184, 186, 9], [183, 206, 7]], 'navy') + membre([[195, 186, 9], [197, 206, 7]], 'navy') + '<rect x="177" y="154" width="25" height="36" rx="10" fill="var(--red)"/><circle cx="190" cy="143" r="9" fill="#9A5F38"/>' + F('M180 145q-1-12 10-12t10 12q-2 8-10 8t-10-8z', 'navy') + F('M179 141q11-14 22 0z', 'yel')
    + membre([[215, 188, 8], [214, 206, 6]], 'navy') + membre([[224, 188, 8], [225, 206, 6]], 'navy') + '<rect x="209" y="164" width="21" height="28" rx="9" fill="var(--yel)"/><circle cx="219" cy="155" r="8" fill="#9A5F38"/>' + F('M210 157q-1-11 9-11t9 11q-2 7-9 7t-9-7z', 'navy') + F('M209 153q10-13 20 0z', 'yel') + membre([[200, 164, 6], [209, 178, 5]], 'red'),
  barichara: CIEL + C(420, 42, 24, 'yel')
    // le canyon, au loin
    + F('M0 88l60-34 50 20 66-40 50 34 60-10 50 24 70-30 74 40v60H0z', 'sky') + F('M0 88l60-34 50 20 66-40 50 34 60-10 50 24 70-30 74 40v60H0z', 'blue', .38) + F('M0 104l90-26 70 22 80-22 90 26 80-22 70 24v50H0z', 'sky') + F('M0 104l90-26 70 22 80-22 90 26 80-22 70 24v50H0z', 'ok', .6)
    // l'église de pierre dorée
    + '<g fill="#F5A81C"><path d="M176 158V78h128v80z"/><path d="M170 82V34h36v48zM274 82V34h36v48z"/><path d="M206 80l34-26 34 26z"/></g>' + F('M166 36l22-22 22 22zM270 36l22-22 22 22z', 'red') + L('M188 14V5M184 8h8M292 14V5M288 8h8', 'navy', 2.200) + [188, 292].map(x => F(`M${x - 7} 64V50a7 7 0 0 1 14 0v14z`, 'navy') + C(x, 55, 4, 'yel')).join('')
    + '<g stroke="#9A5F38" stroke-width="1.8" opacity=".5" fill="none"><path d="M176 92h128M176 106h36M268 106h36M176 120h36M268 120h36M176 134h36M268 134h36M176 148h36M268 148h36M188 82v10M210 92v14M196 106v14M186 120v14M202 134v14M276 92v14M290 106v14M278 120v14M296 134v14M170 72h36M274 72h36"/></g>' + C(240, 72, 7, 'sand') + C(240, 72, 4.500, 'blue') + F('M220 158v-34a20 20 0 0 1 40 0v34z', 'sand') + '<path d="M224 158v-33a16 16 0 0 1 32 0v33z" fill="#7A4526"/>' + L('M240 110v48', 'navy', 2) + L('M214 100h52', 'sand', 4)
    // les maisons blanches au pied de pierre
    + [[-4, 88, 'ok'], [86, 84, 'blue'], [312, 84, 'red'], [398, 88, 'ok']].map(b => `<rect x="${b[0]}" y="110" width="${b[1]}" height="50" fill="#fff"/><rect x="${b[0]}" y="146" width="${b[1]}" height="14" fill="#F5A81C"/>` + F(`M${b[0] - 5} 112l9-16h${b[1] - 8}l9 16z`, 'red') + R(b[0] + 14, 120, 16, 40, b[2]) + R(b[0] + 44, 120, 24, 20, b[2]) + L(`M${b[0] + 56} 120v20M${b[0] + 42} 142h28`, 'sand', 2.500)).join('')
    // la rue de pierre et le muret
    + '<path d="M0 158h480v52H0z" fill="#F5A81C"/>' + R(0, 158, 480, 52, 'sand', .6) + '<g stroke="#9A5F38" stroke-width="2" opacity=".4" fill="none" stroke-linecap="round"><path d="M0 170h480M0 184h480M30 158v12M84 158v12M150 158v12M330 158v12M400 158v12M450 158v12M56 170v14M118 170v14M180 170v14M236 170v14M300 170v14M366 170v14M430 170v14"/></g>'
    // la fourmi « culona », au premier plan : six pattes, toutes attachées au thorax
    + `<ellipse cx="232" cy="203" rx="102" ry="5" fill="var(--navy)" opacity=".28"/>`
    + '<g fill="none" stroke="#9A5F38" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M246 174l-10 6-4 16-6 1M262 174l10 6 4 15 6 1M276 170l26 6 10 19 6 1"/></g>'
    + '<g fill="#7A4526"><path d="M129 174c0-22 24-32 50-30 28 2 46 14 48 28-2 16-22 26-50 26s-48-8-48-24z"/><ellipse cx="256" cy="168" rx="32" ry="14"/><ellipse cx="302" cy="158" rx="20" ry="17"/></g>'
    + '<g fill="none" stroke="#9A5F38" stroke-width="4" stroke-linecap="round"><path d="M155 150q-10 22 0 44M177 145q-8 26 0 52M199 148q-6 22 0 46"/></g>' + L('M143 162q8-10 24-12', 'sand', 3.500, 'opacity=".6"')
    + L('M240 174l-16-16-12 44-7 1M256 174l3 12-3 16-7 1M272 174l18 4 7 24 7 1', 'navy', 4.500)
    + L('M306 143q4-16 18-17l12 7M313 146q12-12 24-7l9 10', 'navy', 3) + '<circle cx="308" cy="154" r="4.500" fill="#fff"/>' + C(309.500, 154, 2.200, 'navy') + L('M306 166q6 3 11-3', 'sand', 2.200),
  guatape: CIEL + C(420, 44, 25, 'yel') + '<g fill="#fff"><ellipse cx="62" cy="44" rx="44" ry="8"/><ellipse cx="88" cy="37" rx="28" ry="8"/><ellipse cx="338" cy="30" rx="34" ry="7"/></g>'
    // les collines au loin, puis le lac et ses îles
    + F('M0 104q70-22 140-10t150-6 100 4 90-10v40H0z', 'ok', .5) + R(0, 112, 480, 98, 'blue')
    + [[330, 122, 34], [420, 120, 44], [466, 132, 36], [372, 138, 40], [18, 124, 40], [300, 146, 26], [440, 158, 52], [30, 158, 54], [348, 176, 46]].map((b, i) => { const [x, y, l] = b, k = l / 40; return F(`M${x - l - 4} ${y + 2}q${l + 4} ${7 * k} ${2 * l + 8} 0z`, 'sand') + F(`M${x - l} ${y + 2}q${l * .4}-${17 * k} ${l} -${13 * k}t${l} ${13 * k}z`, 'ok') + [-.45, -.12, .22, .5].map((d, n) => C(x + d * l, y - 7 * k - (n % 2) * 3 * k, 6.500 * k, 'ok')).join(''); }).join('')
    + [[432, 143, 1], [22, 143, 1.100], [368, 128, .7]].map((m, i) => `<g transform="translate(${m[0]} ${m[1]}) scale(${m[2]})"><rect x="0" y="0" width="20" height="13" fill="#fff"/>` + F('M-4 1l14-10 14 10z', 'red') + R(4, 4, 5, 9, 'navy') + R(12, 4, 5, 4, 'blue') + '</g>').join('')
    + L('M380 152h30M256 168h36M400 186h54M150 200h50M270 196h50M10 176h24M440 200h30', 'sky', 3, 'opacity=".7"')
    // la colline et le rocher géant
    + F('M62 172q30-46 128-46t134 46q-60 18-134 18T62 172z', 'sand') + F('M66 168q30-44 124-44t130 44q-60 16-130 16T66 168z', 'ok')
    + F('M106 156C94 74 126 22 188 20c66-2 100 56 88 136-46 12-126 12-170 0z', 'grey') + F('M222 28c44 22 62 74 54 128l-40 7c12-52 10-98-14-135z', 'navy', .3) + L('M130 70q-10 34-6 74M142 52q-4 8-7 14M250 92q6 26 2 54', 'navy', 3, 'opacity=".28"')
    // l'escalier, coincé dans la faille, du pied au sommet
    + F('M180 22h16l22 142h-58z', 'navy', .55) + [...Array(9)].map((_, i) => { const y = 156 - i * 14.500, d = 19 - i * 1.300, g = i % 2 ? 1 : -1, x1 = 188 + g * d, x2 = 188 - g * (d - 1); return `<path d="M${x1} ${y}L${x2} ${y - 13}" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M${x1} ${y}L${x2} ${y - 13}" stroke="var(--grey)" stroke-width="6" stroke-dasharray="1.2 3.2"/>`; }).join('')
    // le belvédère, tout en haut
    + F('M170 25q18-7 36 0v-7h-36z', 'sand') + R(176, 4, 24, 15, 'red') + F('M172 5l16-7 16 7z', 'yel') + R(180, 8, 5, 6, 'sky') + R(191, 8, 5, 6, 'sky') + R(173, 17, 30, 3, 'yel')
    // les arbres et les maisons du pied
    + [[76, 164, 11], [94, 158, 12], [112, 163, 13], [132, 168, 12], [246, 168, 12], [266, 162, 13], [286, 160, 11], [304, 165, 9]].map(b => C(b[0], b[1], b[2], 'ok')).join('')
    + [[116, 156, 'yel', 'blue'], [141, 160, 'blue', 'yel'], [214, 160, '-', 'red'], [239, 156, 'red', 'yel']].map(m => `<rect x="${m[0]}" y="${m[1]}" width="22" height="19" fill="${m[2] === '-' ? '#fff' : `var(--${m[2]})`}"/>` + R(m[0], m[1] + 14, 22, 5, m[3]) + F(`M${m[0] - 2} ${m[1] + 1}l4-7h18l4 7z`, m[2] === 'red' ? 'navy' : 'red') + R(m[0] + 4, m[1] + 5, 5, 14, 'navy') + R(m[0] + 13, m[1] + 5, 5, 5, 'sky')).join('')
    // le chemin qui mène à la première marche, puis le bateau de promenade
    + F('M176 163h26l8 22q-22 1-44 0z', 'sand') + '<g transform="translate(-300 5)">' + F('M308 186h84q-4 16-18 16h-52q-12 0-14-16z', 'red') + L('M314 192h72', 'yel', 2.500) + R(318, 166, 64, 4, 'yel') + L('M322 170v16M350 170v16M378 170v16', 'navy', 2) + L('M300 205q50 6 100 0', 'sky', 2.500) + '</g>',
  medellin: CIEL + C(414, 38, 22, 'yel') + '<g fill="#fff"><ellipse cx="190" cy="26" rx="42" ry="8"/><ellipse cx="216" cy="19" rx="26" ry="7"/></g>'
    + F('M0 78l70-44 80 38 90-46 100 50 70-34 70 38v110H0z', 'sky') + F('M0 78l70-44 80 38 90-46 100 50 70-34 70 38v110H0z', 'ok', .5)
    // le centre, dans la vallée
    + [[196, 18, 44, 'sand'], [218, 16, 62, 'blue'], [262, 20, 50, 'red'], [306, 20, 56, 'sand'], [330, 16, 42, 'blue']].map(b => R(b[0], 146 - b[2], b[1], b[2], b[3]) + [...Array(Math.floor((b[2] - 6) / 9))].map((_, i) => R(b[0] + 3, 146 - b[2] + 5 + i * 9, b[1] - 6, 4, 'navy', .45)).join('')).join('') + F('M284 146V72l7-16 11 8v82z', 'grey') + L('M293 80v60', 'sand', 2.500, 'stroke-dasharray="4 4"')
    // les quartiers sur les pentes
    + F('M0 96q80 6 190 64v50H0zM480 88q-70 10-150 74v48h150z', 'ok') + [[6, 108], [32, 104], [58, 116], [18, 130], [46, 134], [74, 134], [98, 130], [6, 152], [34, 156], [62, 156], [90, 152], [118, 148], [140, 160]].concat([[452, 100], [426, 112], [400, 122], [454, 124], [428, 136], [402, 146], [376, 142], [454, 148], [354, 160], [430, 160]]).map((b, i) => { const c = ['red', 'yel', 'blue', 'sand', '-'][i * 3 % 5]; return `<rect x="${b[0]}" y="${b[1]}" width="23" height="18" fill="${c === '-' ? '#fff' : `var(--${c})`}"/>` + F(`M${b[0] - 2} ${b[1] + 1}l4-6h19l4 6z`, c === 'red' ? 'sand' : 'red') + R(b[0] + 4, b[1] + 6, 5, 5, 'navy') + R(b[0] + 14, b[1] + 6, 5, 12, 'navy'); }).join('')
    + F('M0 178q240-30 480 0v32H0z', 'ok')
    // les câbles, le pylône et les cabines
    + L('M-5 34Q180 74 372 58T490 44', 'navy', 2.500) + L('M372 58v96M358 60h28M364 154l8-60 8 60', 'grey', 5) + [[70, 48, .62], [438, 52, .55]].map(b => `<g transform="translate(${b[0]} ${b[1]}) scale(${b[2]})">` + L('M0 0v14', 'navy', 4) + '<rect x="-24" y="12" width="48" height="36" rx="9" fill="var(--red)"/><path d="M-19 18h17v15h-17zM2 18h17v15H2z" fill="#fff"/></g>').join('')
    // la grande cabine et ses passagers
    + '<g transform="translate(214 62)">' + L('M-10 0h20', 'grey', 7) + L('M0 0v18', 'navy', 5) + '<rect x="-52" y="16" width="104" height="84" rx="16" fill="var(--blue)"/><path d="M-43 30q0-6 6-6h33v38h-39zM4 24h33q6 0 6 6v32H4z" fill="var(--sky)"/>'
    + '<circle cx="-24" cy="41" r="8" fill="#9A5F38"/>' + F('M-33 42q-1-12 9-12t9 12q-9-7-18 0z', 'navy') + F('M-37 62q0-13 13-13t13 13z', 'yel') + '<circle cx="18" cy="42" r="8" fill="#9A5F38"/>' + F('M9 40q9-5 18 0-1-10-9-10t-9 10z', 'sand') + F('M5 62q0-12 13-12t13 12z', 'red') + '<circle cx="35" cy="50" r="5.500" fill="#9A5F38"/>' + F('M29 50q0-8 6-8t6 8q-6-4-12 0z', 'navy') + F('M27 62q0-7 8-7t8 7z', 'ok') + L('M-24 45q2 2 4 1M16 46q2 2 4 0', 'navy', 1.400)
    + R(-52, 68, 104, 7, '-').replace('var(---)', '#fff') + F('M-4 24h8v38h-8z', 'blue') + L('M-34 86h68', 'yel', 5) + '</g>'
    // les fleurs de l'éternel printemps
    + `<g fill="var(--ok)">${[...Array(17)].map((_, i) => `<circle cx="${i * 30}" cy="${204 + i * 5 % 7}" r="17"/>`).join('')}</g>` + [[22, 192, 'red'], [58, 200, 'yel'], [94, 190, 'rose'], [130, 200, 'red'], [166, 194, 'yel'], [282, 194, 'rose'], [318, 200, 'red'], [354, 190, 'yel'], [392, 200, 'rose'], [426, 190, 'red'], [462, 198, 'yel'], [206, 202, 'rose'], [244, 200, 'red']].map((b, i) => [0, 72, 144, 216, 288].map(a => `<ellipse cx="${b[0]}" cy="${b[1] - 7}" rx="5" ry="7" fill="var(--${b[2]})" transform="rotate(${a + i * 20} ${b[0]} ${b[1]})"/>`).join('') + C(b[0], b[1], 3.800, b[2] === 'yel' ? 'red' : 'yel')).join(''),
  mompox: CIEL + C(334, 88, 36, 'yel') + F('M0 112q120-14 240-6t240-10v30H0z', 'ok', .5)
    // les maisons blanches aux fenêtres à grilles
    + [[-6, 62], [150, 96], [246, 90]].map((b, n) => `<rect x="${b[0]}" y="98" width="${b[1]}" height="48" fill="#fff"/>` + F(`M${b[0] - 5} 100l9-18h${b[1] - 8}l9 18z`, 'red') + (n ? [12, b[1] - 30] : [30]).map(d => R(b[0] + d, 108, 18, 28, 'ok') + `<path d="M${b[0] + d - 3} 106h24M${b[0] + d - 3} 138h24" stroke="var(--sand)" stroke-width="4"/>` + L([4, 9, 14].map(q => `M${b[0] + d + q} 108v28`).join(''), '-', 1.600).replace('var(---)', '#fff')).join('') + (n ? F(`M${b[0] + b[1] / 2 - 9} 146v-28a9 9 0 0 1 18 0v28z`, n === 1 ? 'blue' : 'red') : '')).join('')
    // Santa Bárbara et sa tour à balcon
    + F('M100 146V92h48v54z', 'yel') + F('M96 94l28-20 28 20z', 'red') + F('M54 146V66h48v80z', 'yel') + F('M58 66V40h40v26z', 'yel') + F('M88 40h10v106H88z', 'red', .18) + F('M54 42q2-26 24-30 22 4 24 30z', 'red') + L('M78 12V2M74 6h8', 'navy', 2.500) + F('M70 62V52a8 8 0 0 1 16 0v10z', 'navy') + C(78, 55, 4, 'sand')
    + '<path d="M46 66h64v5H46zM46 82h64v5H46z" fill="#7A4526"/>' + [48, 56, 64, 72, 80, 88, 96, 104].map(x => `<path d="M${x} 70v14" stroke="#7A4526" stroke-width="3"/>`).join('') + L('M54 104h48M54 126h48', 'red', 4) + C(78, 96, 4, 'red') + F('M68 146v-14a10 10 0 0 1 20 0v14z', 'red') + F('M114 146v-20a10 10 0 0 1 20 0v20z', '-').replace('var(---)', '#7A4526') + C(124, 104, 5, 'red')
    // le quai et le fleuve Magdalena
    + R(0, 144, 480, 8, 'sand') + R(0, 150, 480, 60, 'blue') + L('M312 158h44M320 166h28M328 174h14', 'yel', 3.500) + L('M16 166h60M110 160h50M60 196h50M196 170h56M210 200h40', 'sky', 3, 'opacity=".7"') + F('M60 152h38v10H60z', 'yel', .3)
    + F('M96 178q46 9 96 0-6 17-24 17h-48q-18 0-24-17z', 'red') + L('M106 185q38 5 76 0', 'yel', 2.500) + membre([[146, 176, 13], [146, 160, 12]], 'navy') + '<circle cx="147" cy="149" r="7.500" fill="#9A5F38"/>' + F('M134 146q13-5 26 0l-6-2q-1-8-7-8t-7 8z', 'sand') + membre([[149, 161, 5], [164, 166, 4]], '#9A5F38') + L('M168 144l-10 58', 'sand', 3)
    // l'artisan dans son fauteuil à bascule, au premier plan
    + F('M300 210q10-16 60-18t120 0v18z', 'sand') + '<g fill="none" stroke="#7A4526" stroke-linecap="round" stroke-width="5"><path d="M350 204q42 10 88-2M364 202l6-34M418 202l-4-34M364 168h54M418 172l12-62M412 150h-44M368 150v18"/></g>' + '<path d="M414 164l10-52" stroke="#C98B4E" stroke-width="7"/>'
    + membre([[404, 160, 15], [372, 160, 12], [366, 198, 8]], 'blue') + membre([[404, 162, 15], [380, 164, 12], [378, 199, 8]], 'navy') + F('M356 197h14v7h-19q0-5 5-7zM368 198h14v7h-19q0-5 5-7z', 'navy') + F('M398 114q12-6 22 4 4 22-2 48h-22q-6-26 2-52z', '-').replace('var(---)', '#fff') + membre([[404, 121, 11], [390, 140, 8]], 'sand') + membre([[390, 140, 7], [364, 132, 5]], '#9A5F38')
    + membre([[406, 104, 8], [408, 114, 8]], '#9A5F38') + '<circle cx="402" cy="95" r="11" fill="#9A5F38"/><path d="M392 94l-4 5 5 1z" fill="#9A5F38"/>' + F('M413 98q3-15-11-15-9 0-11 7 9 0 12 4l3 9q6-1 7-5z', 'grey') + L('M390 95h9', 'navy', 2)
    // la fleur en filigrane d'argent
    + '<g transform="translate(350 122)">' + C(0, 0, 21, 'navy') + [0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a})" d="M0-4q-8-6 0-14 8 8 0 14zM0-7v-7" fill="none" stroke="#fff" stroke-width="1.8"/>`).join('') + '<circle r="3.500" fill="none" stroke="#fff" stroke-width="1.800"/><circle r="19" fill="none" stroke="var(--sky)" stroke-width="2" stroke-dasharray="2 2"/></g>',
  palenque: CIEL + C(70, 34, 25, 'yel')
    + F('M0 104q110-34 240-14t240-16v60H0z', 'sky') + C(70, 34, 25, 'yel') + F('M0 104q110-34 240-14t240-16v60H0z', 'ok', .6) + F('M0 124q120-20 240-8t240-8v60H0z', 'ok')
    // les maisons aux toits de palmes
    + [[20, 'yel', 'blue', 'red'], [362, 'blue', 'yel', 'red']].map(b => R(b[0], 100, 98, 52, b[1]) + R(b[0], 142, 98, 10, b[3]) + '<path d="' + `M${b[0] - 16} 104l30-40h70l30 40-8 4-9-5-9 5-9-5-9 5-9-5-9 5-9-5-9 5-9-5-9 5-9-5-9 5z` + '" fill="#C98B4E"/>' + `<path d="M${b[0] + 8} 72l-12 26M${b[0] + 26} 68l-6 32M${b[0] + 49} 66v34M${b[0] + 72} 68l6 32M${b[0] + 90} 72l12 26" stroke="#7A4526" stroke-width="2" opacity=".5"/>` + R(b[0] + 40, 112, 20, 40, b[2]) + R(b[0] + 11, 114, 18, 16, 'navy') + R(b[0] + 70, 114, 18, 16, 'navy')).join('')
    + F('M0 150q240-10 480 0v60H0z', 'sand') + cocotier(150, 154, 96) + cocotier(336, 152, 82)
    // trois personnes et leurs tambours
    + [[176, 'yel', 'blue', 'red', 1], [240, 'red', 'navy', 'yel', 1.120], [304, 'blue', 'red', 'yel', 1]].map((m, i) => `<g transform="translate(${m[0]} 206) scale(${m[4]})">` + `<ellipse cx="0" cy="-1" rx="40" ry="5" fill="var(--navy)" opacity=".2"/>` + '<g transform="translate(0 -40)">'
      + '<path d="M-16-30q16-8 32 0l-1 36h-30z" fill="var(--' + m[1] + ')"/>' + membre([[-10, 6, 15], [-24, 14, 12], [-22, 34, 8]], m[2]) + membre([[10, 6, 15], [24, 14, 12], [22, 34, 8]], m[2]) + F('M-32 39q0-6 8-6h7v6zM32 39q0-6-8-6h-7v6z', 'navy') + membre([[0, -42, 9], [0, -31, 10]], '#6B3D22') + '<circle cx="0" cy="-51" r="11.5" fill="#6B3D22"/>' + C(-4, -51, 1.500, 'navy') + C(4, -51, 1.500, 'navy') + '<path d="M-5.500-46.500q5.500 6 11 0z" fill="#fff"/>'
      + (i === 1 ? F('M-13-54q-3-15 13-15t13 15q-13-7-26 0z', 'yel') + F('M-3-66q-4-12 5-11 9 1 3 11z', 'yel') + L('M-11-59q11-5 22 0', 'red', 2.500) + C(-12, -45, 2.500, 'yel') + C(12, -45, 2.500, 'yel') : F('M-12-53q-1-11 12-11t12 11q-12-6-24 0z', 'navy'))
      + F('M-15 4h30l-6 34H-9z', m[3]) + L('M-13 12l6 8 6-8 6 8 7-8', '-', 2.500).replace('var(---)', '#fff') + `<ellipse cx="0" cy="4" rx="16" ry="5" fill="#fff"/><ellipse cx="0" cy="4" rx="16" ry="5" fill="none" stroke="#7A4526" stroke-width="2"/>`
      + membre([[-15, -26, 9], [-23, -10, 7], i % 2 ? [-12, -18, 5.500] : [-7, 1, 5.500]], '#6B3D22') + membre([[15, -26, 9], [23, -10, 7], i % 2 ? [7, 1, 5.500] : [11, -16, 5.500]], '#6B3D22') + membre([[-14, -26, 12], [-19, -17, 11]], m[1]) + membre([[14, -26, 12], [19, -17, 11]], m[1]) + '</g></g>').join('')
    + L('M206 122l-8-8M212 114l-3-11M274 122l8-8M268 114l3-11', 'red', 3),
  cartagena: R(0, 0, 480, 210, 'rose') + F('M0 0h480v44q-240 30-480 0z', 'sky') + C(84, 104, 34, 'yel') + L('M10 44h50M96 34h70M150 58h44M196 22h50', '-', 5).replace('var(---)', '#fff')
    // la mer et le reflet du couchant
    + R(0, 112, 250, 98, 'blue') + L('M58 120h54M64 129h40M70 138h28M76 147h16', 'yel', 4) + L('M8 134h34M124 132h40M10 160h50M100 166h40M30 190h50', 'sky', 3, 'opacity=".7"')
    // les coupoles et les maisons aux balcons fleuris
    + '<path d="M268 96V56h26v40z" fill="#F5A81C"/>' + F('M264 58q17-34 34 0z', 'red') + L('M281 40V28M277 32h8', 'navy', 2.200) + F('M275 74v-8a6 6 0 0 1 12 0v8z', 'navy')
    + [[206, 44, 88, 'yel'], [250, 46, 84, 'blue'], [296, 44, 92, '-'], [340, 46, 86, 'red'], [386, 46, 94, 'yel'], [432, 52, 86, 'blue']].map(b => { const y = 164 - b[2]; return `<rect x="${b[0]}" y="${y}" width="${b[1]}" height="${b[2]}" fill="${b[3] === '-' ? '#fff' : `var(--${b[3]})`}"/>` + F(`M${b[0] - 2} ${y + 1}l4-9h${b[1] - 4}l4 9z`, b[3] === 'red' ? 'navy' : 'red') + [8, b[1] - 20].map(d => R(b[0] + d, y + 10, 12, 20, 'navy') + R(b[0] + d + 2, y + 12, 8, 7, 'yel')).join('') + `<path d="M${b[0] + 3} ${y + 30}h${b[1] - 6}v4h-${b[1] - 6}zM${b[0] + 3} ${y + 20}h${b[1] - 6}v3h-${b[1] - 6}z" fill="#7A4526"/>` + [...Array(6)].map((_, i) => `<path d="M${b[0] + 5 + i * (b[1] - 10) / 5} ${y + 21}v10" stroke="#7A4526" stroke-width="2"/>`).join('') + [...Array(6)].map((_, i) => C(b[0] + 6 + i * (b[1] - 12) / 5, y + 34 + i % 2 * 3, 4, 'ok') + C(b[0] + 7 + i * (b[1] - 12) / 5, y + 35 + i % 2 * 4, 2.200, i % 2 ? 'red' : 'rose')).join(''); }).join('')
    // le rempart, ses créneaux et sa guérite
    + F('M172 146h308v64H150z', 'grey') + F('M172 146h308v10H170z', 'sand', .55) + [...Array(9)].map((_, i) => R(214 + i * 31, 134, 19, 14, 'grey')).join('') + L('M168 172h312M160 190h320M206 158v14M260 158v14M320 158v14M380 158v14M440 158v14M184 172v18M236 172v18M292 172v18M350 172v18M410 172v18M464 172v18M210 190v20M264 190v20M322 190v20M382 190v20M440 190v20', 'navy', 2, 'opacity=".32"')
    + F('M150 150V112h40v38l-8 22h-24z', 'grey') + F('M176 112h14v38l-8 22h-10z', 'navy', .25) + F('M146 114q24-40 48 0z', 'red') + C(170, 92, 4, 'yel') + R(165, 122, 9, 17, 'navy') + L('M148 114h44M150 148h40', 'sand', 4)
    // le public du coucher de soleil, assis sur le rempart
    + [[238, 'red'], [256, 'blue'], [352, 'yel'], [424, 'red'], [442, '-']].map((m, i) => `<rect x="${m[0] - 7}" y="118" width="14" height="22" rx="6" fill="${m[1] === '-' ? '#fff' : `var(--${m[1]})`}"/><circle cx="${m[0] - 1}" cy="111" r="6.500" fill="${i % 3 ? '#9A5F38' : '#6B3D22'}"/>` + F(`M${m[0] - 5} 105q12-3 11 9l-4 3q-1-6-7-7z`, 'navy') + membre([[m[0] - 3, 137, 6], [m[0] - 12, 140, 5.500], [m[0] - 13, 150, 4.500]], 'navy')).join('') + F('M20 176h40l-7 10H27z', 'red') + F('M40 174v-34l20 30z', '-').replace('var(---)', '#fff') + L('M40 176v-38', 'navy', 2),
  barranquilla: R(0, 0, 480, 210, 'yel') + [...Array(16)].map((_, i) => F(`M240 130L${240 + 460 * Math.cos(i * Math.PI / 8)} ${130 + 460 * Math.sin(i * Math.PI / 8)}L${240 + 460 * Math.cos((i + .5) * Math.PI / 8)} ${130 + 460 * Math.sin((i + .5) * Math.PI / 8)}z`, '-', .35)).join('').replaceAll('var(---)', '#fff')
    // les fanions et les confettis
    + L('M0 14q120 34 240 8t240-4', 'navy', 2.500) + [...Array(12)].map((_, i) => { const x = 16 + i * 41, y = 14 + [6, 12, 15, 16, 13, 8, 5, 3, 4, 6, 7, 6][i]; return F(`M${x - 11} ${y}h22l-11 20z`, ['red', 'blue', 'ok'][i % 3]); }).join('') + [...Array(46)].map((_, i) => { const x = i * 137.500 % 480, y = 46 + i * 83.300 % 156; return `<rect x="${x}" y="${y}" width="7" height="4" rx="1" fill="var(--${['red', 'blue', 'ok', 'navy'][i % 4]})" transform="rotate(${i * 47 % 180} ${x} ${y})"/>`; }).join('')
    // le Congo, avec son haut turban de fleurs
    + '<g transform="translate(92 0)">' + F('M-44 210q2-44 44-44t44 44z', 'red') + L('M-26 180l26 20 26-20', 'yel', 5) + F('M-28 122V84q0-34 28-34t28 34v38z', 'blue') + L('M-28 112q28 12 56 0', 'yel', 5) + [[-16, 98], [0, 104], [16, 98], [-18, 78], [0, 84], [18, 78], [-10, 62], [10, 62]].map((b, i) => [0, 72, 144, 216, 288].map(a => `<circle cx="${b[0]}" cy="${b[1] - 5}" r="4" fill="var(--${['red', 'yel', 'rose'][i % 3]})" transform="rotate(${a} ${b[0]} ${b[1]})"/>`).join('') + C(b[0], b[1], 2.800, i % 3 === 1 ? 'red' : 'yel')).join('') + F('M26 100q18 20 12 74l-14-6z', 'ok') + L('M30 118l8 0M32 134l8 0M31 150l8 0', 'yel', 3)
      + '<path d="M-23 118q23 9 46 0v20q-3 26-23 28-20-2-23-28z" fill="#fff"/>' + C(-12, 143, 6, 'red') + C(12, 143, 6, 'red') + C(-9, 131, 2.800, 'navy') + C(9, 131, 2.800, 'navy') + L('M-10 151q10 8 20 0', 'red', 3) + '</g>'
    // la marimonda : longues oreilles, long nez et yeux ronds
    + '<g transform="translate(240 0)">' + F('M-62 210q0-46 62-46t62 46z', 'blue') + F('M-14 166h28l8 44h-44z', '-').replace('var(---)', '#fff') + F('M-6 168h12l5 34-11 8-11-8z', 'red') + L('M-4 178l9 6M-7 190l13 8', 'yel', 3)
      + F('M-40 92q-44-26-56 6-6 34 24 44 24 4 34-14zM40 92q44-26 56 6 6 34-24 44-24 4-34-14z', 'red') + F('M-46 102q-28-14-36 4-2 20 16 26 14 0 20-10zM46 102q28-14 36 4 2 20-16 26-14 0-20-10z', 'rose') + F('M-46 172V104q2-50 46-50t46 50v68q-46 16-92 0z', 'ok')
      + C(-20, 98, 16, 'yel') + C(20, 98, 16, 'yel') + C(-20, 98, 10.500, '-').replace('var(---)', '#fff') + C(20, 98, 10.500, '-').replace('var(---)', '#fff') + C(-18, 99, 5, 'navy') + C(18, 99, 5, 'navy') + `<ellipse cx="0" cy="154" rx="26" ry="11" fill="var(--yel)"/><ellipse cx="0" cy="154" rx="18" ry="5.5" fill="var(--navy)"/>` + F('M-9 100q9-8 18 0l5 40q-14 14-28 0z', 'red') + L('M-9 116q9 5 18 0M-10 130q10 6 20 0', 'yel', 2.500) + L('M-34 66l-8-12M0 56V42M34 66l8-12', 'red', 5) + C(-43, 52, 5, 'yel') + C(0, 40, 5, 'yel') + C(43, 52, 5, 'yel') + '</g>'
    // le torito
    + '<g transform="translate(390 0)">' + F('M-40 210q2-34 40-34t40 34z', 'ok') + '<path d="M-30 96q-34-4-34-40 12 22 42 22zM30 96q34-4 34-40-12 22-42 22z" fill="#fff"/>' + F('M-66 62q-1-8 2-8 3 12 10 16l-6 8q-5-6-6-16zM66 62q1-8-2-8-3 12-10 16l6 8q5-6 6-16z', 'navy') + F('M-32 104l-24 6q4 16 24 14zM32 104l24 6q-4 16-24 14z', 'navy') + F('M-32 92q32-26 64 0l-6 56q-4 32-26 34-22-2-26-34z', 'navy') + F('M-10 82h20l-4 62H-6z', 'red') + F('M0 88l6 9-6 9-6-9z', 'yel') + C(-19, 114, 8, 'yel') + C(19, 114, 8, 'yel') + C(-19, 114, 4, 'navy') + C(19, 114, 4, 'navy') + `<ellipse cx="0" cy="160" rx="22" ry="17" fill="var(--rose)"/>` + C(-8, 156, 3.500, 'navy') + C(8, 156, 3.500, 'navy') + L('M-10 167q10 7 20 0', 'red', 3) + [[-20, 134], [20, 134], [-24, 98], [24, 98]].map(b => C(b[0], b[1], 3, 'red')).join('') + '</g>',
  santamarta: CIEL + C(74, 44, 26, 'yel') + '<g fill="#fff"><ellipse cx="410" cy="34" rx="40" ry="8"/><ellipse cx="434" cy="27" rx="26" ry="7"/></g>'
    // la Sierra Nevada enneigée
    + F('M40 128l74-60 40 22 72-72 36 32 40-26 66 58 34-20 78 60v20H40z', 'blue', .62) + F('M226 18l36 32 40-26 66 58-30 46-50-50-40 30-14-40z', 'navy', .25)
    + '<path d="M196 48l30-30 36 32 40-26 34 30-14 6-12-12-14 16-14-14-14 12-12-14-14 14-14-14-14 14-14-12zM98 81l16-13 40 22-14 4-12-8-12 8-8-8z" fill="#fff"/>'
    + '<g fill="#fff" opacity=".85"><ellipse cx="150" cy="106" rx="58" ry="7"/><ellipse cx="350" cy="100" rx="62" ry="7"/><ellipse cx="318" cy="94" rx="32" ry="6"/></g>'
    + F('M0 128q70-34 150-18t130-6 110 0 90-12v50H0z', 'ok', .75) + `<g fill="var(--ok)">${[...Array(20)].map((_, i) => `<circle cx="${i * 25.500}" cy="${128 + i * 5 % 7 - (i > 14 ? (i - 14) * 5 : 0)}" r="15"/>`).join('')}<path d="M0 126h480v18H0z"/></g>`
    // la mer, l'écume et la plage
    + R(0, 138, 480, 72, 'blue') + L('M126 148h50M270 146h60M196 158h36M340 160h54M110 164h30', 'sky', 3, 'opacity=".75"') + F('M0 176q120-14 250-4t230-10v48H0z', 'sky') + F('M0 182q120-14 250-4t230-10v42H0z', 'sand')
    // le voilier
    + '<g transform="translate(-42 0)">' + F('M210 152h66l-9 12h-48z', 'red') + L('M240 152V104', 'navy', 2.500) + '<path d="M243 104v42h30q-6-26-30-42z" fill="#fff"/>' + F('M237 110v36h-20q4-22 20-36z', 'yel') + '</g>'
    // les gros rochers ronds, les cocotiers et le parasol
    + F('M372 172q-4-32 30-34 14-20 38-8 30-4 40 22v26q-60 6-108-6z', 'grey') + F('M402 138q10 12 6 38M440 130q-6 20 4 44', 'navy', .18) + L('M384 156q6-10 16-10M446 140q12-2 18 6', 'sand', 3, 'opacity=".6"')
    + cocotier(40, 196, 104) + cocotier(98, 200, 124) + `<ellipse cx="300" cy="199" rx="40" ry="4" fill="var(--navy)" opacity=".2"/>` + L('M300 198l-8-44', '-', 3.500).replace('var(---)', '#fff') + F('M256 170q4-26 34-29t44 18z', 'red') + F('M273 166q2-20 17-25 6 6 8 21zM315 162q-6-18-25-21 14 0 25 4 12 6 19 14z', '-').replaceAll('var(---)', '#fff') + F('M310 200l42-6 6 5-40 7z', 'yel') + L('M322 198l26-4', 'blue', 2) + F('M176 184l3 6 6 1-5 4 2 6-6-3-6 3 2-6-5-4 6-1z', 'red'),
  valledupar: CIEL + F('M0 96l80-54 80 40 100-60 90 56 60-30 70 42v80H0z', 'sky') + F('M0 96l80-54 80 40 100-60 90 56 60-30 70 42v80H0z', 'blue', .45) + '<path d="M238 35l22-13 24 15-12 5-10-8-10 8z" fill="#fff"/>'
    // la place : maisons coloniales et grand manguier
    + [[-4, 92], [92, 80], [318, 80], [402, 84]].map((b, n) => `<rect x="${b[0]}" y="98" width="${b[1]}" height="62" fill="${n % 2 ? 'var(--yel)' : '#fff'}"/>` + F(`M${b[0] - 5} 100l9-17h${b[1] - 8}l9 17z`, 'red') + R(b[0] + 12, 112, 15, 48, n % 2 ? 'blue' : 'ok') + R(b[0] + b[1] - 34, 112, 20, 24, n % 2 ? 'blue' : 'ok') + L(`M${b[0] + b[1] - 24} 112v24`, 'sand', 2)).join('')
    + '<path d="M410 170q8-30 0-62l-22-20 6-5 22 16 8-20 7 1-4 26q-6 30 6 64z" fill="#7A4526"/>' + `<g fill="var(--ok)"><circle cx="372" cy="70" r="28"/><circle cx="408" cy="48" r="34"/><circle cx="448" cy="60" r="32"/><circle cx="420" cy="80" r="26"/><circle cx="470" cy="84" r="22"/></g>` + [[366, 84], [388, 60], [412, 90], [434, 52], [456, 84], [404, 40]].map(b => L(`M${b[0]} ${b[1] - 9}v5`, 'navy', 1.500) + `<ellipse cx="${b[0]}" cy="${b[1]}" rx="4.5" ry="6" fill="#F5A81C"/>`).join('')
    // la scène
    + F('M0 158h480v52H0z', 'sand') + '<path d="M96 192h288l16 18H80z" fill="#7A4526"/><path d="M96 192h288l4 5H92z" fill="#9A5F38"/>' + L('M20 20q100 36 220 6t220-14', 'navy', 2) + [[52, 30, 'yel'], [102, 38, 'red'], [152, 38, 'blue'], [204, 33, 'yel'], [300, 14, 'red']].map(b => C(b[0], b[1], 5.500, b[2])).join('')
    // le trio vallenato : caja, accordéon, guacharaca
    + musicien(150, 196, 'blue', '#6B3D22', 'navy') + vueltiao(150, 75) + F('M136 142h28l-5 34h-18z', 'red') + L('M137 150l7 8 6-8 6 8 7-8', 'yel', 2.500) + `<ellipse cx="150" cy="142" rx="15" ry="5" fill="#fff"/>` + L('M139 176l-6 18M161 176l6 18', 'grey', 3) + membre([[135, 109, 9], [126, 126, 7], [143, 139, 5.500]], '#6B3D22') + membre([[165, 109, 9], [176, 124, 7], [160, 128, 5.500]], '#6B3D22') + membre([[136, 108, 12], [130, 118, 11]], 'blue') + membre([[164, 108, 12], [171, 117, 11]], 'blue')
    + musicien(330, 196, 'red', '#9A5F38', 'navy') + vueltiao(330, 75) + '<path d="M312 152l48-42 6 7-48 42z" fill="#C98B4E"/>' + L('M322 144l5 7M328 139l5 7M334 134l5 7M340 129l5 7M346 124l5 7', 'navy', 1.800) + membre([[345, 109, 9], [360, 122, 7], [352, 119, 5.500]], '#9A5F38') + membre([[315, 109, 9], [304, 126, 7], [326, 134, 5.500]], '#9A5F38') + membre([[344, 108, 12], [352, 115, 11]], 'red') + membre([[316, 108, 12], [309, 118, 11]], 'red') + L('M322 128l12 12M326 125l11 12', 'sand', 2)
    + '<g transform="translate(240 196) scale(1.1) translate(-240 -196)">' + musicien(240, 196, '-', '#9A5F38', 'blue') + F('M228 85q-2-14 12-14t12 14l-3-5q-9-3-18 0z', 'navy') + F('M226.500 77l-4-19 9 7 8.500-13 8.500 13 9-7-4 19q-13.500 5-27 0z', 'yel') + L('M226.500 77q13.500 5 27 0', '-', 3).replace('var(---)', '#F5A81C') + C(222.500, 57, 2.300, 'red') + C(240, 51, 2.600, 'red') + C(257.500, 57, 2.300, 'red') + C(240, 70, 2.600, 'blue') + C(231.500, 71, 1.700, 'red') + C(248.500, 71, 1.700, 'red') + F('M225 104l-3 40M255 104l3 40', 'navy') + membre([[225, 109, 10], [204, 126, 8], [208, 138, 6]], '#9A5F38') + membre([[255, 109, 10], [276, 126, 8], [272, 138, 6]], '#9A5F38') + membre([[226, 108, 13], [214, 118, 11]], '#ffffff') + membre([[254, 108, 13], [266, 118, 11]], '#ffffff')
      + F('M206 118l15-3v42l-15-3zM274 118l-15-3v42l15-3z', 'red') + [0, 1, 2, 3, 4, 5, 6].map(i => F(`M${221 + i * 5.430} ${i % 2 ? 117 : 114}l5.430 ${i % 2 ? -3 : 3}v${i % 2 ? 44 : 38}l-5.430 ${i % 2 ? -3 : 3}z`, i % 2 ? 'navy' : 'yel')).join('') + [124, 131, 138, 145].map(y => C(211, y, 1.800, 'yel') + C(216, y + 2, 1.800, 'yel')).join('') + [122, 128, 134, 140, 146].map(y => `<rect x="262" y="${y}" width="8" height="3.500" rx="1" fill="#fff"/>`).join('') + membre([[204, 134, 7], [211, 140, 5]], '#9A5F38') + membre([[276, 134, 7], [269, 140, 5]], '#9A5F38') + '</g>',
  cabo: R(0, 0, 480, 210, 'rose') + F('M0 0h480v36q-240 34-480 0z', 'sky') + L('M70 40h64M100 52h40M330 30h70M388 44h44', '-', 5).replace('var(---)', '#fff') + C(446, 104, 30, 'yel')
    // la mer des Caraïbes
    + R(0, 104, 480, 60, 'blue') + L('M424 111h44M432 119h28M439 127h14', 'yel', 4) + L('M190 116h44M330 118h50M200 138h50M320 134h50', 'sky', 3, 'opacity=".7"')
    // le Pilón de Azúcar et le désert qui descend dans l'eau
    + F('M0 118l30-40 36-34q10-8 20 0l30 38 34 24 46 34H0z', 'red') + F('M76 41q6 0 10 3l30 38 34 24 46 34h-70z', 'navy', .22) + F('M0 134l60-16 70 10 66 12 20 14H0z', '-').replace('var(---)', '#C98B4E') + L('M30 92l12 26M52 66l8 36', 'navy', 2.500, 'opacity=".25"') + '<path d="M70 40v-14h12v14z" fill="#fff"/>' + F('M67 27l9-9 9 9z', 'yel') + L('M76 18v-8M73 13h6', 'navy', 2)
    + F('M0 148q130-20 250 2t230-4v64H0z', 'sky') + F('M0 153q130-20 250 2t230-4v59H0z', 'sand') + F('M0 184q160-20 300-4t180-2v32H0z', '-', .35).replace('var(---)', '#C98B4E')
    // les cactus
    + [[30, 202, 1], [448, 186, .7]].map(b => `<g transform="translate(${b[0]} ${b[1]}) scale(${b[2]})">` + L('M0 0v-62M0-20h-15v-20M0-30h15v-18', 'ok', 11) + L('M0-4v-54M-15-26v-10M15-36v-8', 'sky', 1.500, 'opacity=".5" stroke-dasharray="3 5"') + '</g>').join('')
    // le chinchorro wayúu, sous son abri de bois de cactus
    + '<g stroke="#7A4526" stroke-linecap="round"><path d="M108 206V112M404 206V112" stroke-width="8"/><path d="M92 112h328" stroke-width="7"/></g>' + '<path d="M84 108l14-15h316l14 15z" fill="#C98B4E"/>' + `<path d="${[...Array(21)].map((_, i) => `M${100 + i * 15.500} 94l-${3 - i * .3} 13`).join('').replaceAll('l--', 'l')}" stroke="#7A4526" stroke-width="2" opacity=".55"/>`
    + L('M110 124l42 22M110 124l36 30M402 124l-42 22M402 124l-36 30', 'sand', 2.500) + F('M146 144q110 62 220 0l-4 16q-106 62-212 0z', 'red') + F('M150 148q106 60 212 0l-1 5q-105 60-210 0z', 'yel') + F('M151 158q105 60 210 0l-1 4q-104 60-208 0z', 'blue') + [...Array(9)].map((_, i) => { const t = (i + 1) / 10, x = 150 + 212 * t, y = 156 + 4 * 29 * t * (1 - t); return F(`M${x} ${y - 5}l6 5-6 5-6-5z`, i % 2 ? 'yel' : '-').replace('var(---)', '#fff'); }).join('')
    + [...Array(19)].map((_, i) => { const t = (i + .5) / 19, x = 152 + 208 * t, y = 163 + 4 * 30 * t * (1 - t); return L(`M${x} ${y}v9`, ['red', 'yel', 'blue'][i % 3], 3.500); }).join('') + `<ellipse cx="256" cy="206" rx="90" ry="3" fill="var(--navy)" opacity=".2"/>`,
  leticia: CIEL + C(300, 74, 40, 'yel')
    // la jungle, en deux plans, avec deux grands arbres qui dépassent
    + ['sky', 'ok'].map((c, i) => `<g fill="var(--${c})"${i ? ' opacity=".5"' : ''}>${arbres(15, 88, 24)}<rect y="90" width="480" height="40"/></g>`).join('')
    + L('M392 122V58M392 84l18-14M392 92l-16-12', 'navy', 6) + '<g fill="var(--ok)"><ellipse cx="392" cy="50" rx="44" ry="15"/><ellipse cx="418" cy="66" rx="26" ry="10"/><ellipse cx="368" cy="74" rx="22" ry="9"/></g>'
    + `<g fill="var(--ok)">${arbres(19, 112, 17)}<rect y="114" width="480" height="18"/></g>` + R(0, 126, 480, 6, 'navy', .3)
    // le fleuve et le reflet du soleil
    + R(0, 130, 480, 80, 'blue') + L('M272 138h56M282 147h36M291 156h18', 'yel', 4) + L('M176 142h44M372 146h60M150 160h26M404 164h44M342 178h30', 'sky', 3, 'opacity=".7"')
    // la pirogue et la personne qui pagaie
    + F('M190 176q50 10 122 0l-14 8q-46 6-94 0z', 'navy', .35)
    + F('M176 158q14 9 34 9h84q20 0 34-9-6 21-32 23h-88q-26-2-32-23z', 'red') + L('M200 171h104', 'yel', 3)
    + F('M232 168q-2-30 14-31t16 31z', 'yel') + '<circle cx="247" cy="127" r="9" fill="#9A5F38"/>' + '<g transform="translate(264 129) rotate(-27)">' + L('M-5 0h10M0 0v44', 'sand', 3.500) + F('M0 38q7 7 7 20 0 14-7 23-7-9-7-23 0-13 7-20z', 'sand') + L('M0 44v28', 'grey', 1.500, 'opacity=".5"') + '</g>' + F('M272 187q18 5 36 0v20h-36z', 'blue', .72) + L('M274 187q16 6 32 0M267 193q23 9 46 0', 'sky', 2.500) + '<path d="M249 144l21 0M247 151l28 5" stroke="#9A5F38" stroke-width="5" stroke-linecap="round"/>' + F('M228 124q19-7 38 0l-10-3q-2-11-9-11t-9 11z', 'sand') + L('M229 123q18-6 36 0', 'sand', 4)
    // les nénuphars géants
    + [[352, 196, 34], [424, 190, 30], [466, 205, 26]].map(n => `<ellipse cx="${n[0]}" cy="${n[1] + 3}" rx="${n[2]}" ry="9" fill="var(--navy)" opacity=".45"/><ellipse cx="${n[0]}" cy="${n[1]}" rx="${n[2]}" ry="9" fill="var(--ok)"/><ellipse cx="${n[0]}" cy="${n[1]}" rx="${n[2] - 5}" ry="6" fill="none" stroke="var(--sky)" stroke-width="1.5" opacity=".6"/>`).join('')
    + '<path d="M424 191q-13-3-14-13 8 1 11 6-2-9 3-14 5 5 3 14 3-5 11-6-1 10-14 13z" fill="var(--rose)" stroke="var(--red)" stroke-width="1.5" stroke-linejoin="round"/>'
    // l'ara sur sa branche, au premier plan
    + F('M0 0h112q-20 22-52 20-4 26-34 30-8 22-26 26z', 'ok') + L('M0 58Q30 44 52 12M0 26q40 0 84-20', 'sky', 2, 'opacity=".45"')
    + L('M-4 152q60-16 128-8', 'navy', 9) + F('M112 142q8-20 28-18-4 18-28 18zM118 146q16 0 22 14-16 4-22-14z', 'ok')
    + F('M58 136l-12 60 10-6 6 14 14-66z', 'red') + F('M68 138l-4 50 8-8 8-42z', 'blue')
    + F('M52 98q0-30 26-30 22 0 22 24 0 34-20 52-28-6-28-46z', 'red') + F('M52 96q22 0 24 26-2 16-14 32-14-24-10-58z', 'blue') + F('M53 96q18-2 23 20-10-6-24-6z', 'yel')
    + '<path d="M82 74q14-2 16 10-4 10-14 8-8-8-2-18z" fill="#fff"/>' + F('M96 78q17 0 14 22-6-6-15-7-3-8 1-15z', 'navy') + C(88, 81, 3, 'navy') + L('M74 146v5M84 144v6', 'sand', 5),
  cali: R(0, 0, 480, 210, 'navy') + F('M0 100q70-46 140-20t130 0 210-30v160H0z', 'blue', .4) + L('M50 76V56M43 62h14M72 72V46M63 54h18M94 72V56M87 62h14', 'sky', 3)
    // la ville
    + [[0, 44, 74, 'red'], [44, 34, 100, 'yel'], [78, 42, 62, 'blue'], [366, 36, 66, 'blue'], [402, 40, 104, 'red'], [442, 38, 80, 'yel']].map(b => R(b[0], 188 - b[2], b[1], b[2], b[3]) + [...Array(Math.floor((b[2] - 14) / 20))].map((_, i) => R(b[0] + 8, 188 - b[2] + 12 + i * 20, 7, 9, i % 3 === 1 ? 'sky' : 'navy') + R(b[0] + b[1] - 15, 188 - b[2] + 12 + i * 20, 7, 9, i % 3 === 2 ? 'sky' : 'navy')).join('')).join('')
    // la piste et le grand disque
    + F('M0 186h480v24H0z', 'red') + `<ellipse cx="240" cy="196" rx="120" ry="10" fill="var(--yel)" opacity=".9"/>` + C(240, 102, 92, 'blue') + [82, 73, 64].map(q => `<circle cx="240" cy="102" r="${q}" fill="none" stroke="var(--navy)" stroke-width="2" opacity=".6"/>`).join('') + C(240, 102, 50, 'yel') + `<ellipse cx="240" cy="197" rx="96" ry="7" fill="var(--yel)"/>`
    // le couple qui danse la salsa : il lève la main, elle tourne dessous
    + membre([[263, 82, 8], [277, 58, 6.500], [247, 33, 5]], '#9A5F38')
    + membre([[270, 122, 15], [292, 147, 10], [316, 170, 6]], '#9A5F38') + F('M311 169l8-3 10 15-4 3-7-7z', 'navy')
    + membre([[190, 124, 16], [181, 156, 12], [160, 181, 8]], 'navy') + F('M155 180l8-2 13 11-2 4h-7z', 'navy')
    + membre([[262, 124, 15], [255, 154, 10], [262, 185, 6]], '#9A5F38') + F('M258 183h9l1 10h-3l-2-5-12 5h-7q0-4 7-5z', 'navy')
    + F('M254 104q12-5 20 0 5 9 14 14 26 10 42 34-14 0-22-5-8 9-20 4-9 9-21 2-10 6-22-1 0-30 9-48z', 'red') + L('M270 114q18 12 28 33M262 116q8 18 6 35', 'rose', 2, 'opacity=".6"')
    + F('M255 80q8-5 15 1 6 10 4 24-10 5-20 0 2-6-1-12-3-7 2-13z', 'red') + membre([[262, 72, 7], [262, 80, 8]], '#9A5F38')
    + membre([[270, 84, 8], [291, 99, 6.500], [313, 86, 4.500], [319, 81, 4]], '#9A5F38')
    + F('M262 47q14-4 18 8 14 2 22 18-12 0-20-8-1 8-10 8-6-8-10-26z', 'navy') + '<circle cx="260" cy="60" r="10.5" fill="#9A5F38"/><path d="M251 58l-3.500 5 4 1z" fill="#9A5F38"/>' + F('M251 53q4-8 13-6 9 2 8 14-1 7-6 8 1-10-6-13-5 0-9-3z', 'navy') + C(270, 50, 3.500, 'yel')
    + membre([[207, 82, 9], [231, 64, 7], [246, 34, 5]], '#9A5F38') + membre([[207, 82, 12], [219, 73, 11]], 'sand')
    + membre([[198, 124, 17], [217, 152, 12], [208, 184, 8]], 'navy') + F('M203 183h9q3 4 13 6 2 4-1 4h-21z', 'navy')
    + '<path d="M194 77q9-5 17 1 5 14 0 28l-3 20q-13 4-25-1 0-14 5-26 0-16 6-22z" fill="#fff"/>' + L('M184 125q12 4 24 1', 'yel', 3)
    + membre([[201, 68, 8], [201, 78, 8]], '#9A5F38') + '<circle cx="203" cy="58" r="10.5" fill="#9A5F38"/><path d="M212 56l3.500 5-4 1z" fill="#9A5F38"/>' + F('M192 57q-1-11 11-11 8 0 10 7-8-1-12 3l-2 9q-6-2-7-8z', 'navy') + F('M193 52q10-4 22-1l-1-5q-2-8-12-7-9 1-10 9z', 'sand') + L('M189 52q12-7 29-2', 'sand', 3)
    + membre([[200, 85, 9], [214, 107, 7], [243, 107, 5], [257, 106, 5]], '#9A5F38') + membre([[199, 84, 13], [206, 96, 12]], '#ffffff') + L('M206 88l5 6', 'sand', 2)
    // les guirlandes et les notes
    + L('M0 18q60 34 130 14M480 18q-60 34-130 14', 'sky', 2) + [[24, 29, 'yel'], [58, 37, 'red'], [94, 38, 'sky'], [386, 38, 'sky'], [422, 37, 'yel'], [456, 29, 'red']].map(b => C(b[0], b[1], 5.500, b[2])).join('')
    + L('M134 92V68l18-5v24M346 82V58l18-5v24', 'yel', 4) + C(130, 93, 6, 'yel') + C(148, 88, 6, 'yel') + C(342, 83, 6, 'yel') + C(360, 78, 6, 'yel'),
  salento: CIEL + C(66, 44, 24, 'yel')
    + F('M0 92l64-50 70 44 76-66 92 70 70-46 108 60v106H0z', 'sky') + F('M0 92l64-50 70 44 76-66 92 70 70-46 108 60v106H0z', 'blue', .4)
    + '<g fill="#fff" opacity=".9"><ellipse cx="150" cy="84" rx="70" ry="9"/><ellipse cx="200" cy="76" rx="44" ry="9"/><ellipse cx="396" cy="78" rx="66" ry="8"/><ellipse cx="356" cy="71" rx="36" ry="8"/></g>'
    + F('M0 124q90-44 210-8 130-40 270-16v110H0z', 'sky') + F('M0 124q90-44 210-8 130-40 270-16v110H0z', 'ok', .55) + F('M0 158q120-40 250-10t230-16v78H0z', 'ok')
    + F('M0 206q130-30 250-24t230-22v50H0z', 'sand') + F('M0 210q130-26 260-20t220-16v36H0z', 'ok')
    // les palmiers à cire, très hauts et très fins
    + [[34, 176, 120, 1], [96, 156, 104, .75], [150, 164, 136, 1], [214, 150, 82, .7], [262, 168, 138, 1.100], [318, 146, 74, .7], [364, 160, 134, 1], [416, 146, 94, .72], [452, 166, 134, 1.050]].map(b => { const [x, y, h, k] = b, t = y - h;
      return `<path d="M${x - 2.600 * k} ${y}L${x - 1.700 * k} ${t}h${3.400 * k}L${x + 2.600 * k} ${y}z" fill="#fff"/>` + [...Array(Math.floor(h / 13))].map((_, i) => R(x - 2.400 * k, y - 8 - i * 13, 4.800 * k, 1.600, 'grey', .55)).join('')
      + `<g transform="translate(${x} ${t}) scale(${k})">` + L('M0 0q-14-10-24 5M0 0q14-10 24 5M0-1q-16-16-22-10M0-1q16-16 22-10M0 0q-7 5-12 17M0 0q7 5 12 17M0 0v-15M0 0q-6-12-13-16M0 0q6-12 13-16', 'ok', 4.500) + C(0, 1, 3, 'yel') + '</g>'; }).join('')
    // la jeep Willys sur le chemin
    + '<g transform="translate(150 166) rotate(-3)">' + F('M2 26V12h28l3-15h34l2 15h1v14z', 'red') + '<path d="M36 0h13v11H34zM53 0h11l2 11H53z" fill="#fff"/>' + F('M29-6h40v4H28z', 'sand') + L('M4 17h20', 'yel', 2.500) + C(15, 27, 7.500, 'navy') + C(15, 27, 3, 'sand') + C(57, 27, 7.500, 'navy') + C(57, 27, 3, 'sand') + '<circle cx="42" cy="6" r="4" fill="#9A5F38"/><circle cx="58" cy="6" r="4" fill="#9A5F38"/>' + F('M37 4q5-8 10 0z', 'yel') + C(2, 15, 2.500, 'yel') + '</g>',
  bogota: CIEL + '<g fill="#fff"><ellipse cx="76" cy="38" rx="46" ry="9"/><ellipse cx="104" cy="30" rx="30" ry="9"/><ellipse cx="410" cy="30" rx="48" ry="9"/><ellipse cx="380" cy="23" rx="28" ry="8"/></g>'
    // les montagnes, Monserrate et son téléphérique
    + F('M0 128L74 66l64 34 92-72h36l84 74 60-38 70 52v106H0z', 'ok') + F('M248 28h18l84 74-32 22zM74 66l64 34-18 20zM410 64l70 52-40 4z', 'navy', .2)
    + '<path d="M226 32V16h40v16z" fill="#fff"/><path d="M228 18V2h12v16z" fill="#fff"/>' + F('M225 5l9-11 9 11zM240 17l5-6h20l4 6z', 'red') + F('M250 32v-7a4 4 0 0 1 8 0v7z', 'navy') + C(234, 10, 2.500, 'navy') + L('M262 26L404 128', 'navy', 1.800) + `<g transform="translate(322 69)">` + L('M0 0v8', 'navy', 2) + '<rect x="-11" y="7" width="22" height="15" rx="4" fill="var(--red)"/><path d="M-7 11h6v6h-6zM1 11h6v6H1z" fill="#fff"/></g>'
    // les tours du centre
    + [[4, 34, 62, 'red'], [42, 26, 84, 'sand'], [72, 38, 56, 'red'], [276, 30, 60, 'red'], [310, 24, 82, 'blue'], [338, 34, 54, 'sand'], [376, 28, 74, 'red'], [408, 34, 56, 'blue'], [446, 34, 78, 'red']].map((b, n) => R(b[0], 186 - b[2], b[1], b[2], b[3]) + [...Array(Math.floor((b[2] - 8) / 13))].map((_, i) => [0, 1, 2].map(k => R(b[0] + 5 + k * (b[1] - 15) / 2, 186 - b[2] + 7 + i * 13, 5, 7, b[3] === 'sand' ? 'navy' : (i + k + n) % 4 ? 'yel' : 'sky')).join('')).join('')).join('')
    // les maisons colorées de La Candelaria
    + [[0, 66, 'yel', 'ok'], [66, 58, 'blue', 'yel'], [124, 66, 'red', 'sand'], [190, 60, 'yel', 'red'], [250, 66, 'ok', 'yel'], [316, 58, 'sand', 'blue'], [374, 106, 'red', 'yel']].map(b => R(b[0], 146, b[1], 48, b[2]) + F(`M${b[0] - 3} 148l5-11h${b[1] - 4}l5 11z`, b[2] === 'red' ? 'grey' : 'red') + F(`M${b[0] + 8} 194v-30h14v30z`, b[3]) + R(b[0] + 32, 158, 16, 18, 'sky') + L(`M${b[0] + 40} 158v18M${b[0] + 31} 167h18`, 'navy', 1.800) + R(b[0] + 29, 176, 22, 4, b[3])).join('')
    + R(0, 192, 480, 18, 'grey') + L('M6 201h20M46 201h20M86 201h20M126 201h20M286 201h20M326 201h20M366 201h20M446 201h20', 'sand', 2.500, 'opacity=".5"')
    // une personne en ruana, une tasse à la main
    + membre([[214, 170, 13], [212, 200, 9]], 'navy') + membre([[230, 170, 13], [233, 200, 9]], 'navy') + F('M206 198h11v8h-17q0-6 6-8zM228 198h11l6 5v3h-17z', 'navy')
    + F('M208 112q14-8 28 0 14 26 22 58-36 16-72 0 8-32 22-58z', 'sand') + F('M190 156q32 14 64 0l2 8q-34 14-68 0z', 'red') + F('M193 146q29 12 58 0l1 4q-30 12-60 0z', 'blue') + L('M194 172l-1 5M204 175l-1 5M214 177v5M224 177v5M236 176l1 5M246 173l2 5', 'sand', 2.500) + F('M212 110h20l-10 20z', 'red') + L('M222 130v18', 'grey', 1.500, 'opacity=".5"')
    + membre([[246, 142, 7], [254, 132, 5.500]], '#9A5F38') + '<path d="M250 118h15l-2 14h-11z" fill="#fff"/>' + L('M265 121q6 3-1 8', 'sky', 2.500) + L('M255 112q-4-5 0-9M261 112q-4-5 0-9', '-', 2).replaceAll('var(---)', '#fff')
    + membre([[222, 102, 9], [222, 112, 9]], '#9A5F38') + '<circle cx="222" cy="92" r="12" fill="#9A5F38"/>' + F('M210 92q-1-13 12-13t12 13q-5-6-12-6t-12 6z', 'navy') + F('M202 86q20-9 40 0l-8-3q-1-13-12-13t-12 13z', 'navy') + L('M203 86q19-8 38 0', 'navy', 3.500) + L('M211 81q11-4 22 0', 'red', 3) + C(218, 95, 1.400, 'navy') + C(226, 95, 1.400, 'navy') + L('M218 99q4 3 8 0', 'navy', 1.600),
  leyva: CIEL + C(62, 40, 24, 'yel') + '<g fill="#fff"><ellipse cx="386" cy="34" rx="44" ry="8"/><ellipse cx="412" cy="27" rx="28" ry="8"/></g>'
    + F('M0 96l80-44 70 26 90-54 110 50 60-26 70 34v60H0z', 'sky') + F('M0 96l80-44 70 26 90-54 110 50 60-26 70 34v60H0z', 'ok', .55) + F('M0 108l110-28 90 18 130-36 150 42v40H0z', 'ok')
    // les maisons blanches aux balcons de bois
    + [[-6, 96], [92, 92], [298, 92], [392, 96]].map((b, n) => { const [x, l] = b; return `<rect x="${x}" y="92" width="${l}" height="50" fill="#fff"/>` + F(`M${x - 5} 94l9-15h${l - 8}l9 15z`, 'red') + L(`M${x + 2} 87h${l - 4}`, 'navy', 1.500, 'opacity=".3"')
      + [14, l - 32].map(d => R(x + d, 99, 18, 17, 'ok') + R(x + d + 8, 99, 2, 17, 'navy') + `<path d="M${x + d - 5} 108h28v3h-28zM${x + d - 5} 117h28v4h-28z" fill="#7A4526"/>` + [0, 6, 12, 18, 24].map(q => `<path d="M${x + d - 4 + q} 109v9" stroke="#7A4526" stroke-width="2"/>`).join('')).join('') + F(`M${x + l / 2 - 8} 142v-22h16v22z`, n % 2 ? 'blue' : 'ok') + R(x + 12, 126, 12, 10, 'navy') + R(x + l - 24, 126, 12, 10, 'navy'); }).join('')
    // l'église
    + '<path d="M190 142V86l50-26 50 26v56z" fill="#fff"/><path d="M196 88V46h28v42z" fill="#fff"/>' + F('M192 48l18-18 18 18z', 'red') + F('M184 90l56-30 56 30-4 5-52-27-52 27z', 'red') + F('M204 76V62a6 6 0 0 1 12 0v14z', 'navy') + C(210, 66, 4, 'yel') + L('M210 30V18M205 23h10', 'navy', 2.500) + C(240, 92, 8, 'sand') + C(240, 92, 5, 'blue') + '<path d="M226 142v-22a14 14 0 0 1 28 0v22z" fill="#7A4526"/>' + L('M240 108v34', 'navy', 2)
    // l'immense place pavée
    + R(0, 140, 480, 70, 'sand') + [[145, 3, 16], [152, 3.500, 20], [160, 4.500, 25], [170, 5.500, 31], [182, 7, 38], [197, 8.500, 46]].map((r, i) => [...Array(Math.ceil(480 / r[2]) + 2)].map((_, k) => `<rect x="${(k - .5 * (i % 2)) * r[2] - 6}" y="${r[0]}" width="${r[2] - 4}" height="${r[1]}" rx="${r[1] / 2}" fill="var(--grey)" opacity="${.22 + (k * 7 + i * 3) % 4 * .06}"/>`).join('')).join('')
    // la fontaine
    + `<ellipse cx="330" cy="184" rx="48" ry="9" fill="var(--navy)" opacity=".25"/>` + F('M286 164h88l-6 20h-76z', 'grey') + `<ellipse cx="330" cy="164" rx="44" ry="7" fill="var(--sand)"/><ellipse cx="330" cy="164" rx="37" ry="4.5" fill="var(--blue)"/>` + F('M325 162v-20h10v20z', 'grey') + `<ellipse cx="330" cy="142" rx="17" ry="4" fill="var(--sand)"/>` + L('M330 138q-2-8-10-4M330 138q2-8 10-4M315 144q-5 6-5 15M345 144q5 6 5 15', 'blue', 2.500)
    // une personne fait voler son cerf-volant, comme au festival du mois d'août
    + [[140, 30, 1, 12, 'red', 'yel'], [338, 34, .7, -14, 'blue', 'yel']].map(k => `<g transform="translate(${k[0]} ${k[1]}) rotate(${k[3]}) scale(${k[2]})">` + F('M0-22l15 18L0 22z', k[4]) + F('M0-22l-15 18L0 22z', k[5]) + L('M0-22v44M-15-4h30', 'navy', 1.500) + L('M0 22q-8 8 0 15t-2 14', 'navy', 1.500) + F('M-9 31l8 3-8 4zM7 31l-8 3 8 4zM-11 45l8 3-8 4zM5 45l-8 3 8 4z', k[4]) + '</g>').join('') + L('M146 147Q160 92 140 27', 'navy', 1.300)
    + `<ellipse cx="121" cy="203" rx="24" ry="4" fill="var(--navy)" opacity=".22"/>`
    + membre([[117, 147, 7], [131, 160, 5.500], [145, 151, 4.500]], '#9A5F38')
    + membre([[117, 170, 10], [113, 185, 8], [111, 199, 6.500]], 'navy') + membre([[122, 170, 10], [127, 185, 8], [128, 199, 6.500]], 'navy') + F('M107 197h8l5 4v2h-13zM124 197h8l5 4v2h-13z', 'navy')
    + F('M111 144q8-5 16 0 3 14 0 28-8 2-16 0-3-14 0-28z', 'red') + membre([[119, 134, 6], [119, 143, 7]], '#9A5F38')
    + '<circle cx="120" cy="127" r="9" fill="#9A5F38"/><path d="M128.500 124l3 4.500-4 1z" fill="#9A5F38"/>' + F('M111 124h15l-7 4-2 8q-6-3-6-12z', 'navy')
    + `<g transform="rotate(-10 120 123)">` + F('M111.500 125v-4q1-10 8.500-10t8.500 10v4z', 'sand') + L('M104 122q16 4 32 0', 'sand', 3.500) + L('M112.500 118.500h15', 'navy', 2.500) + '</g>'
    + membre([[121, 148, 8], [132, 153, 6.500]], 'red') + membre([[132, 153, 5.500], [146, 146, 4.500]], '#9A5F38'),
};

// Les villes, dans l'ordre du voyage. n : nom ; p : longitude et latitude ; via : points de passage du trajet avant la ville, pour
// rester en Colombie ; c, x, y : place du nom sur la carte (g gauche, d droite, h haut, b bas) ; s : dessin dans SCENES ;
// t : texte de la carte postale ; m : le mot de la ville ; f : son sens (en français), ou son explication (en espagnol).
export const VILLES = [
  {n: 'Leticia', p: [-69.95,-4.05], c: 'g', y: 22, s: 'leticia',
    t: ['On n\'y arrive pas par la route, seulement par avion ou par le fleuve. À pied, on passe au Brésil sans s\'en rendre compte.',
      'No se llega por carretera, solo en avión o por el río. A pie, uno pasa a Brasil sin darse cuenta.'],
    m: 'la selva', f: ['la jungle', 'el bosque tropical, muy espeso']},
  {n: 'Puerto Nariño', p: [-70.38,-3.77], c: 'g', y: -2, s: 'narino',
    t: ['Un village au bord de l\'Amazone où ne circulent ni voitures ni motos. Dans le lac voisin de Tarapoto nagent des dauphins roses.',
      'Un pueblo a orillas del Amazonas por donde no pasan carros ni motos. En el lago de Tarapoto, muy cerca, nadan delfines rosados.'],
    m: 'el delfín rosado', f: ['le dauphin rose', 'un animal de río, muy inteligente']},
  {n: 'Araracuara', p: [-72.38,-0.62], via: [[-69.82,-3.1],[-69.8,-1.9]], c: 'g', s: 'araracuara',
    t: ['En pleine forêt, le large fleuve Caquetá se resserre d\'un coup entre deux falaises. Les bateaux ne passent plus, et il faut continuer à pied.',
      'En plena selva, el ancho río Caquetá se estrecha de repente entre dos paredes de roca. Las lanchas no pueden seguir y hay que continuar a pie.'],
    m: 'el cañón', f: ['le canyon', 'un paso profundo entre dos paredes de roca']},
  {n: 'Mitú', p: [-70.23,1.25], c: 'd', y: -6, s: 'mitu',
    t: ['Autour de la ville, on parle plus de vingt langues indigènes. Chez plusieurs peuples, on se marie avec quelqu\'un qui parle une autre langue que la sienne.',
      'En los alrededores se hablan más de veinte lenguas indígenas. En varios pueblos, la gente se casa con alguien que habla una lengua distinta de la suya.'],
    m: 'la lengua', f: ['la langue', 'el idioma que habla un pueblo']},
  {n: 'San José del Guaviare', p: [-72.64,2.57], c: 'd', s: 'guaviare',
    t: ['Tout près, des parois entières sont couvertes de peintures rouges. Ce sont des animaux, des mains et des danseurs, dessinés il y a des milliers d\'années.',
      'Muy cerca hay paredes enteras cubiertas de pinturas rojas. Son animales, manos y personas que bailan, dibujados hace miles de años.'],
    m: 'la pintura', f: ['la peinture', 'un dibujo hecho con colores']},
  {n: 'La Macarena', p: [-73.79,2.18], c: 'b', x: -34, s: 'macarena',
    t: ['Tout près coule Caño Cristales. Quelques mois par an, une plante aquatique teint la rivière en rouge, entre le jaune du sable et le vert des algues.',
      'Muy cerca corre Caño Cristales. Durante unos meses al año, una planta acuática pinta el río de rojo, entre el amarillo de la arena y el verde de las algas.'],
    m: 'el río', f: ['la rivière, ou le fleuve', 'agua que corre hacia el mar']},
  {n: 'San Agustín', p: [-76.27,1.88], c: 'b', x: -66, s: 'agustin',
    t: ['Des centaines de statues de pierre y gardent des tombes depuis des siècles. On ne sait presque rien du peuple qui les a sculptées.',
      'Cientos de estatuas de piedra cuidan allí las tumbas desde hace siglos. Casi no se sabe nada del pueblo que las esculpió.'],
    m: 'la piedra', f: ['la pierre', 'el material duro de las estatuas']},
  {n: 'Popayán', p: [-76.61,2.44], c: 'g', s: 'popayan',
    t: ['On l\'appelle la ville blanche. Après le tremblement de terre de 1983, ses habitants l\'ont reconstruite presque à l\'identique.',
      'Le dicen la Ciudad Blanca. Después del terremoto de 1983, sus habitantes la reconstruyeron casi igual.'],
    m: 'la cuadra', f: ['le pâté de maisons', 'el espacio entre dos esquinas de una calle']},
  {n: 'Cali', p: [-76.53,3.44], c: 'g', s: 'cali',
    t: ['La capitale de la salsa. La grande Feria de Cali commence le jour de Noël et dure presque une semaine.',
      'La capital de la salsa. La gran Feria de Cali empieza el día de Navidad y dura casi una semana.'],
    m: 'la rumba', f: ['la fête, où l\'on danse', 'la fiesta, con baile']},
  {n: 'Nuquí', p: [-77.27,5.71], c: 'g', s: 'nuqui',
    t: ['Un village entre la forêt et l\'océan Pacifique, sans route pour y aller. De juillet à octobre, les baleines passent devant la plage.',
      'Un pueblo entre la selva y el océano Pacífico, sin carretera para llegar. De julio a octubre, las ballenas pasan frente a la playa.'],
    m: 'la ballena', f: ['la baleine', 'el animal más grande del mar']},
  {n: 'Salento', p: [-75.57,4.64], c: 'g', y: 20, s: 'salento',
    t: ['Dans la vallée de Cocora, juste à côté, poussent les palmiers les plus hauts du monde, qui atteignent 60 mètres.',
      'En el valle de Cocora, justo al lado, crecen las palmas más altas del mundo, que llegan a medir 60 metros.'],
    m: 'la palma de cera', f: ['le palmier à cire, arbre national', 'el árbol nacional de Colombia']},
  {n: 'Manizales', p: [-75.52,5.07], c: 'g', y: -2, s: 'manizales',
    t: ['Une ville construite sur une crête, au milieu du café. Par temps clair, on aperçoit le volcan enneigé du Ruiz.',
      'Una ciudad construida en el filo de una montaña, en medio del café. Cuando está despejado, se ve el nevado del Ruiz.'],
    m: 'el cafetal', f: ['la plantation de café', 'un terreno sembrado de café']},
  {n: 'Villavieja', p: [-75.22,3.22], c: 'd', s: 'tatacoa',
    t: ['La porte du désert de la Tatacoa, rouge d\'un côté, gris de l\'autre. La nuit, on y vient de loin pour regarder les étoiles.',
      'La puerta del desierto de la Tatacoa, rojo por un lado y gris por el otro. De noche, la gente viene de lejos a mirar el cielo.'],
    m: 'la estrella', f: ['l\'étoile', 'una luz en el cielo de la noche']},
  {n: 'Bogotá', p: [-74.07,4.6], c: 'd', y: 20, s: 'bogota',
    t: ['À 2 600 mètres d\'altitude, il fait frais toute l\'année. L\'église de Monserrate veille sur la ville, tout en haut.',
      'A 2.600 metros de altura, hace fresco todo el año. Desde lo más alto, la iglesia de Monserrate cuida la ciudad.'],
    m: 'la ruana', f: ['le poncho de laine', 'una prenda de lana para el frío']},
  {n: 'Zipaquirá', p: [-74,5.02], c: 'd', y: -2, s: 'zipaquira',
    t: ['Sous la montagne, une cathédrale entière est creusée dans une mine de sel. On y descend à près de 180 mètres.',
      'Bajo la montaña hay una catedral entera, excavada en una mina de sal. Se baja hasta casi 180 metros de profundidad.'],
    m: 'la sal', f: ['le sel', 'lo que se le echa a la comida para darle sabor']},
  {n: 'Villa de Leyva', p: [-73.53,5.63], c: 'd', y: -8, s: 'leyva',
    t: ['Sa place pavée est l\'une des plus grandes d\'Amérique du Sud. Tout autour, des maisons blanches aux balcons de bois.',
      'Su plaza empedrada es una de las más grandes de Suramérica. Alrededor, casas blancas con balcones de madera.'],
    m: 'el empedrado', f: ['les pavés', 'un suelo cubierto de piedras']},
  {n: 'Barichara', p: [-73.22,6.64], c: 'd', y: -4, s: 'barichara',
    t: ['Un village de pierre dorée au bord d\'un canyon. La spécialité de la région, ce sont les fourmis grillées, à croquer comme des cacahuètes.',
      'Un pueblo de piedra dorada al borde de un cañón. La especialidad de la región son las hormigas tostadas, que se comen como maní.'],
    m: 'la hormiga', f: ['la fourmi', 'un insecto pequeño y muy trabajador']},
  {n: 'Guatapé', p: [-75.16,6.23], c: 'd', y: 20, s: 'guatape',
    t: ['Un rocher géant domine un lac parsemé d\'îles. Il faut monter plus de 700 marches pour voir le paysage d\'en haut.',
      'Una piedra gigante domina una represa llena de islas. Hay que subir más de 700 escalones para ver el paisaje desde arriba.'],
    m: 'el escalón', f: ['la marche', 'cada parte de una escalera']},
  {n: 'Medellín', p: [-75.57,6.25], c: 'g', s: 'medellin',
    t: ['La ville de l\'éternel printemps. Le téléphérique n\'y sert pas à skier, c\'est un transport en commun relié au métro.',
      'La ciudad de la eterna primavera. Allí el teleférico no es para esquiar, sino un transporte público conectado con el metro.'],
    m: 'la eterna primavera', f: ['l\'éternel printemps', 'un clima agradable todo el año']},
  {n: 'Mompox', p: [-74.43,9.24], c: 'd', s: 'mompox',
    t: ['Un port endormi au bord du fleuve Magdalena. Ses artisans tissent des bijoux avec des fils d\'argent très fins.',
      'Un puerto dormido a orillas del río Magdalena. Sus artesanos tejen joyas con hilos de plata muy finos.'],
    m: 'la filigrana', f: ['le filigrane', 'una joya hecha con hilos de metal']},
  {n: 'Palenque', p: [-75.2,10.1], c: 'd', s: 'palenque',
    t: ['San Basilio de Palenque a été fondé par des esclaves en fuite. On y parle toujours une langue unique, le palenquero.',
      'San Basilio de Palenque fue fundado por esclavizados que se habían escapado. Allí todavía se habla una lengua única, el palenquero.'],
    m: 'el tambor', f: ['le tambour', 'un instrumento que se toca con las manos']},
  {n: 'Cartagena', p: [-75.5,10.42], c: 'g', s: 'cartagena',
    t: ['Des balcons fleuris derrière onze kilomètres de remparts. À la tombée du jour, toute la ville monte dessus.',
      'Balcones llenos de flores detrás de once kilómetros de murallas. Al atardecer, toda la ciudad se sube a ellas.'],
    m: 'la muralla', f: ['le rempart', 'una pared alta para defender la ciudad']},
  {n: 'Barranquilla', p: [-74.8,10.97], c: 'g', s: 'barranquilla',
    t: ['Son carnaval est l\'un des plus grands du monde. Shakira est née ici, et la ville le rappelle volontiers.',
      'Su carnaval es uno de los más grandes del mundo. Shakira nació aquí, y a la ciudad le encanta recordarlo.'],
    m: 'el disfraz', f: ['le déguisement', 'la ropa que uno se pone en carnaval']},
  {n: 'Santa Marta', p: [-74.2,11.24], c: 'h', s: 'santamarta',
    t: ['Ses plages sont au pied de montagnes enneigées. La Sierra Nevada dépasse 5 700 mètres, à une quarantaine de kilomètres de la mer.',
      'Sus playas están al pie de montañas nevadas. La Sierra Nevada pasa de los 5.700 metros, a unos cuarenta kilómetros del mar.'],
    m: 'la nieve', f: ['la neige', 'lo que cubre de blanco las montañas altas']},
  {n: 'Valledupar', p: [-73.25,10.47], c: 'd', s: 'valledupar',
    t: ['La capitale du vallenato. Chaque année, des accordéonistes viennent s\'y affronter pour devenir roi.',
      'La capital del vallenato. Cada año, los acordeoneros vienen a competir para ser el rey.'],
    m: 'el acordeón', f: ['l\'accordéon', 'el instrumento principal del vallenato']},
  {n: 'Cabo de la Vela', p: [-71.98,12.14], via: [[-72.4,11.35]], c: 'h', s: 'cabo',
    t: ['Le désert tombe dans la mer des Caraïbes. Les Wayúu y accueillent les voyageurs dans de grands hamacs tissés à la main.',
      'El desierto cae en el mar Caribe. Los wayúu reciben allí a los viajeros en grandes chinchorros tejidos a mano.'],
    m: 'el chinchorro', f: ['le grand hamac wayúu', 'una hamaca grande wayúu']}
];
