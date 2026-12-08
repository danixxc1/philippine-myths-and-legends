// Paper cut-out pictures for the stories on the island journey (plan 005, item 10).
// Same style as the pop-up scenes in land-scenes.ts: flat paper shapes with a
// light edge and a dark paper shadow, colored by classes (l-* fills, s-* lines)
// from journey.css, so day and night recolor the same drawing.
// Every picture uses a 320 x 180 box with the ground at the bottom.
// Pieces that move are their own layer: the browser then moves a finished
// picture instead of redrawing the drawing every frame (DESIGN.md, motion rules).
// Shown on island pages only; story pages and "Find a story" keep their pictures.

// sway: rocks a little around `origin` (leaves, reeds, a bird).
// ripple: slides a little left and right (water, wind).
// pace: walks to and fro by `pace` percent of the width, turning at each end (the carabao).
// orbit: turns in a full circle around `origin` (the sun and moon).
// drift: floats slowly sideways (clouds, smoke).
// bob: rises and sinks (boats, rafts, things in water or air).
// twinkle: glows brighter and softer (stars, fireflies, spirit light).
// fall: rain sliding down.
// night: shows only in the night part of a day cycle (stars).
export type ArtMotion = 'sway' | 'ripple' | 'pace' | 'orbit' | 'drift' | 'bob' | 'twinkle' | 'fall' | 'night';
export interface ArtLayer { svg: string; motion?: ArtMotion; origin?: [number, number]; delay?: number; pace?: number }
// cycle: the sky runs through a whole day (sunrise, day, sunset, night) in
// step with the sun and moon going round (StoryArt.astro, journey.css).
export interface StoryArt { sky: 'night' | 'dusk' | 'dawn'; cycle?: boolean; layers: ArtLayer[] }

export const ART_BOX = { width: 320, height: 180 };
const H = 180;

// ---------- Small shared pieces ----------
const hills = (y: number, cls = 'l-far') => `<path class="${cls}" d="M0 ${H}V${y - 2}Q14 ${y - 8} 40 ${y - 10}T120 ${y - 12} 200 ${y - 4} 280 ${y - 16}Q310 ${y - 18} 320 ${y - 12}V${H}Z"/>`;
const ground = (y: number, cls = 'l-near') => `<path class="${cls}" d="M0 ${H}V${y}q80-10 160 0t160-4V${H}Z"/>`;
const grass = (x: number, y = 174) => `<path class="l-near" d="M${x} ${y + 6}q2-12 -5-18q8 5 8 12q1-14 7-20q-3 12 0 20q3-8 10-10q-7 7-6 16z"/>`;
const water = (y: number) => {
  let d = `M-20 ${H}V${y}`;
  for (let x = -20; x < 340; x += 40) d += 'q10-7 20 0t20 0';
  return `<path class="l-water" d="${d}V${H}Z"/>`;
};
const foam = (y: number) => `<path class="s-foam" d="M10 ${y}q8-5 16 0M80 ${y + 6}q8-5 16 0M150 ${y - 2}q8-5 16 0M222 ${y + 5}q8-5 16 0M288 ${y}q8-5 16 0"/>`;
const stars = (points: [number, number][]) => points.map(([x, y]) => `<circle class="l-glow" cx="${x}" cy="${y}" r="1.5"/>`).join('');
const glows = (points: [number, number][], r = 2.2) => points.map(([x, y]) => `<circle class="l-glow" cx="${x}" cy="${y}" r="${r}"/>`).join('');
const cloud = (x: number, y: number, w = 60) => `<path class="l-cloud" d="M${x} ${y}q${w * .15}-${w * .22} ${w * .4}-${w * .1}q${w * .18}-${w * .18} ${w * .38}0q${w * .26}-${w * .02} ${w * .22} ${w * .1}z"/>`;
const tree = (x: number, h: number, cls = 'l-leaf') => `<path class="l-wood" d="M${x - 3} ${H}V${H - h + 14}h6V${H}z"/><circle class="${cls}" cx="${x}" cy="${H - h + 10}" r="${h * .3}"/><circle class="${cls}" cx="${x - h * .22}" cy="${H - h + 20}" r="${h * .22}"/><circle class="${cls}" cx="${x + h * .22}" cy="${H - h + 20}" r="${h * .22}"/>`;
const palmTrunk = (x: number, h: number, lean = 1) => {
  const top = H - h;
  const tx = x + lean * 10;
  return `<path class="l-wood" d="M${x - 3} ${H}Q${x + lean * 3} ${top + h / 2} ${tx} ${top}l4 1Q${x + lean * 8} ${top + h / 2} ${x + 4} ${H}z"/>`;
};
const palmLeaves = (x: number, h: number, lean = 1) => {
  const tx = x + lean * 10 + 2;
  const top = H - h;
  return `<path class="l-leaf" d="M${tx} ${top}q-22-8-36 6q18-10 36-4zM${tx} ${top}q18-13 36-2q-20-5-36 4zM${tx} ${top}q-8-18-24-21q14 8 22 23zM${tx} ${top}q11-16 28-16q-16 5-26 18zM${tx} ${top}q-24 5-29 22q10-18 29-20zM${tx} ${top}q22 2 30 19q-11-14-30-17z"/>`;
};
// A paper doll: feet at (x, y), about h tall.
const person = (x: number, y: number, h = 40, dress = 'l-red', top = 'l-cream', flip = 1) => {
  const s = h / 44;
  return `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})"><path class="${dress}" d="M-9 0l4-20h10l4 20z"/><path class="${top}" d="M-7-20l1-12h12l1 12z"/>`
    + `<path class="l-skin" d="M-2-34h4v3h-4z"/><circle class="l-skin" cx="0" cy="-38" r="5"/><path class="l-hair" d="M-5.5-37q0-8 5.5-8t6 8q-3-4-11.5 0z"/></g>`;
};
// A bahay kubo (nipa hut on stilts) with a glowing window; (x, y) is its left foot.
const kubo = (x: number, y: number, s = .62) => `<g transform="translate(${x} ${y}) scale(${s}) translate(0 -74)">`
  + `<path class="l-wood" d="M6 40h5v34H6zM34 40h5v34h-5zM62 40h5v34h-5zM-2 36h78v6H-2z"/>`
  + `<path class="l-straw" d="M2 4h70v32H2z"/><path class="s-wood" d="M2 14h70M2 25h70M20 4v32M54 4v32"/>`
  + `<path class="l-glow" d="M28 12h18v14H28z"/>`
  + `<path class="l-thatch" d="M-12 8L37-30 86 8 78 10 37-20-4 10z"/><path class="l-thatch" d="M-6 10L37-24 80 10z"/></g>`;
const cone = (cx: number, top: number, half: number, cls = 'l-far') => `<path class="${cls}" d="M${cx - half} ${H}Q${cx - half * .3} ${top + 40} ${cx - 10} ${top}q10-8 20 0Q${cx + half * .3} ${top + 40} ${cx + half} ${H}z"/>`;
const smoke = (x: number, y: number) => `<path class="l-smoke" d="M${x} ${y}q-6-12 6-18 10-5 12-15 4-10 18-11 12 0 18 7-10-3-15 3-4 12-15 15-10 3-12 12-2 7-12 7z"/>`;
const rain = (x0: number, x1: number, y: number) => {
  let d = '';
  for (let x = x0; x <= x1; x += 16) d += `M${x} ${y + (x % 3) * 6}l-6 22`;
  return `<path class="s-rain" d="${d}"/>`;
};
const reeds = (x: number, flip = 1) => `<path class="s-reed" d="M${x} ${H}q${-2 * flip}-26 ${6 * flip}-42M${x + 9 * flip} ${H}q0-22 ${9 * flip}-34M${x + 18 * flip} ${H}q${2 * flip}-18 ${-4 * flip}-30"/><path class="l-wood" d="M${x + 4 * flip} ${H - 40}q2-9 5-5v9zM${x + 16 * flip} ${H - 32}q2-9 5-5v9z"/>`;
const sun = (cx: number, cy: number, r = 16) => `<circle class="l-sun" cx="${cx}" cy="${cy}" r="${r}"/><path class="s-sun" d="M${cx} ${cy - r - 8}v-6M${cx} ${cy + r + 8}v6M${cx - r - 8} ${cy}h-6M${cx + r + 8} ${cy}h6M${cx - r * .9} ${cy - r * .9}l-5-5M${cx + r * .9} ${cy - r * .9}l5-5M${cx - r * .9} ${cy + r * .9}l-5 5M${cx + r * .9} ${cy + r * .9}l5 5"/>`;
const moon = (cx: number, cy: number, r = 14) => `<circle class="l-moon" cx="${cx}" cy="${cy}" r="${r}"/>`;
// Soft light around a spirit or a visitor from the sky: rings that fade out, and thin rays.
const aura = (cx: number, cy: number, r: number) => [1, .74, .5].map((k) => `<circle class="l-spirit" cx="${cx}" cy="${cy}" r="${(r * k).toFixed(1)}"/>`).join('')
  + `<path class="s-ray" d="${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
    const c = Math.cos(a * Math.PI / 180);
    const n = Math.sin(a * Math.PI / 180);
    return `M${(cx + c * r * 1.15).toFixed(1)} ${(cy + n * r * 1.15).toFixed(1)}L${(cx + c * r * 1.5).toFixed(1)} ${(cy + n * r * 1.5).toFixed(1)}`;
  }).join('')}"/>`;
// A torogan (Maranao royal house) with sweeping roof ends; (x, y) is its left foot.
const torogan = (x: number, y: number, s = .55) => `<g transform="translate(${x} ${y}) scale(${s}) translate(0 -140)">`
  + `<path class="l-wood" d="M14 74h10v66H14zM60 74h10v66H60zM106 74h10v66h-10z"/>`
  + `<path class="l-straw" d="M6 40h118v34H6z"/><path class="s-gold" d="M12 58q6-10 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0 12 0"/>`
  + `<path class="l-red" d="M0 74h130v8H0z"/><path class="l-gold" d="M-6 82q-10 4-12-6 6-8 14-2zM136 82q10 4 12-6-6-8-14-2z"/>`
  + `<path class="l-thatch" d="M-26 4Q-10 30 10 42h110q20-12 36-38-20 12-40 10L65-8 14 14Q-6 16-26 4z"/></g>`;
// A carabao (water buffalo) walking, facing right; (x, y) is where its feet stand.
const carabao = (x: number, y: number, s = .8) => `<g transform="translate(${x} ${y}) scale(${-s} ${s}) translate(-290 -250)">`
  + `<path class="l-deep" d="M200 214q4-18 34-18h30q18 0 20 18v10h-4v26h-9v-22h-34v22h-9v-24q-28-2-28-12z"/>`
  + `<path class="l-deep" d="M204 204q-16 0-20 16 6 10 20 6z"/><path class="s-horn" d="M196 202q-20-6-14-22M198 202q16-16 32-8"/>`
  + `<path class="l-wood" d="M286 222q10 4 8 22"/></g>`;
const bird = (x: number, y: number, s = 1, cls = 'l-cream') => `<path class="${cls}" transform="translate(${x} ${y}) scale(${s})" d="M-16 0q8-10 16-2 8-8 16 2-8-4-16 4-8-8-16-4z"/>`;

// ---------- The 15 pictures ----------
export const storyArt: Record<string, StoryArt> = {
  // Luzon, myths
  'sun-and-moon': {
    sky: 'night',
    cycle: true,
    layers: [
      { svg: stars([[20, 20], [60, 48], [110, 16], [250, 30], [296, 58], [210, 12], [36, 84], [282, 96]]), motion: 'night' },
      // The Sun and the Moon chase each other around the sky; the Moon still carries its mark.
      // They turn round a point low in the sky, so each rises from the hills, climbs to the
      // top of the picture without touching its edge, and sets on the other side.
      { svg: sun(52, 156, 15) + moon(268, 156, 13) + `<path class="l-moonshade" d="M262 152q4-6 10-2-2 6-10 2zM270 160q3-4 7-1-2 4-7 1z"/>`, motion: 'orbit', origin: [160, 156] },
      { svg: hills(150) },
      { svg: hills(166, 'l-mid') + kubo(214, 172, .45) },
      { svg: ground(172) + grass(30) + grass(120) + grass(290) },
    ],
  },
  'dayapan-and-the-first-crops': {
    sky: 'dawn',
    layers: [
      { svg: hills(110) + cloud(30, 46, 70) },
      { svg: cloud(200, 34, 64), motion: 'drift' },
      { svg: hills(138, 'l-mid') },
      // Rice and taro, the crops the spirit brings.
      { svg: `<path class="s-rice" d="M178 ${H}q-3-24 4-40M190 ${H}q0-22 8-36M202 ${H}q3-20 12-28M214 ${H}q2-22 10-32M226 ${H}q-2-20 6-30M238 ${H}q4-18 12-26"/><path class="l-glow" d="M182 140l4-6 3 7zM198 144l4-5 3 6zM214 152l4-6 2 7zM224 148l4-5 3 6zM250 154l4-5 3 6z"/>`, motion: 'sway', origin: [210, 180] },
      { svg: `<path class="l-leaf" d="M262 ${H}q-14-30 6-44 6 20-6 44zM274 ${H}q8-36 30-38-6 22-30 38zM270 ${H}q-26-14-30-34 22 6 30 34z"/>`, motion: 'sway', origin: [270, 180], delay: -2 },
      // Dayapan with her basket, and the spirit's light beside her.
      { svg: ground(170) + person(110, 172, 46, 'l-teal', 'l-cream') + `<path class="l-straw" d="M118 140h16l-3 12h-10z"/><path class="s-wood" d="M117 140q9-10 18 0"/>` + grass(30) + grass(300) },
      { svg: aura(74, 120, 12) + glows([[72, 112], [66, 124], [80, 128]], 2.6), motion: 'bob', delay: -1 },
    ],
  },
  'lumawig-on-earth': {
    sky: 'dawn',
    layers: [
      { svg: `<path class="l-far" d="M0 ${H}V96L16 90 52 62 90 84 140 44 196 80 240 54 290 84 320 76V${H}z"/>` },
      { svg: cloud(70, 40, 80) + cloud(214, 56, 56), motion: 'drift' },
      // Lumawig, the visitor from the sky, coming down on a cloud in a soft light,
      // with a beam reaching down to the people he came to see.
      { svg: `<path class="l-beam" d="M232 104L196 ${H}H296L258 104z"/>` },
      { svg: aura(244, 80, 22) + cloud(222, 104, 62) + person(244, 96, 34, 'l-purple', 'l-gold'), motion: 'bob' },
      { svg: hills(150, 'l-mid') + kubo(26, 170, .5) },
      // A bean vine with one magic pod.
      { svg: `<path class="s-vine" d="M128 ${H}q-10-30 4-52t-2-48"/><path class="l-leaf" d="M132 140q-18-8-20 6 12 4 20-6zM134 112q18-10 22 4-14 6-22-4zM130 86q-16-10-20 2 12 6 20-2z"/><path class="l-rice" d="M136 126q14 2 18 22 2 12-6 12-8-6-12-34z"/><path class="s-straw" d="M140 134l6 4M142 142l6 4M144 150l5 3"/>`, motion: 'sway', origin: [128, 180] },
      { svg: ground(172) + person(166, 174, 34, 'l-red', 'l-cream') + person(186, 174, 30, 'l-teal', 'l-cream', -1) + grass(250) + grass(300) },
    ],
  },

  // Luzon, legends
  'daragang-magayon': {
    sky: 'dusk',
    layers: [
      { svg: cone(170, 34, 170) + `<path class="l-snow" d="M160 34q10-8 20 0l5 16q-8-5-15 1-7-6-15-1z"/>` },
      { svg: smoke(172, 28), motion: 'drift' },
      { svg: hills(150, 'l-mid') + palmTrunk(36, 74, -1) + palmTrunk(292, 82, 1) },
      { svg: palmLeaves(36, 74, -1), motion: 'sway', origin: [24, 106] },
      { svg: palmLeaves(292, 82, 1), motion: 'sway', origin: [304, 98], delay: -3 },
      // The Yawa river, where Magayon met Panganoron.
      { svg: `<path class="l-water" d="M-20 ${H}q100-30 160-20t200-8V${H}z"/>` + foam(172), motion: 'ripple' },
      { svg: `<path class="l-near" d="M0 ${H}v-12q40-8 70 2t40 10H0z"/>` + person(196, 166, 44, 'l-red', 'l-cream') + `<path class="l-gold" d="M190 126l6-4 6 4-6 3z"/>` + grass(30, 170) },
    ],
  },
  'mariang-makiling': {
    sky: 'night',
    layers: [
      // Mount Makiling, whose ridge looks like a woman lying down.
      { svg: `<path class="l-far" d="M0 ${H}V112L12 110q24-4 36-18 8-10 18-8 8 2 10 10 4 10 18 8 24-6 40-26 16-18 34-10 16 8 26 22 22 22 70 24 28 4 56-10V${H}z"/>` + stars([[30, 24], [96, 14], [240, 20], [296, 40], [180, 30]]) },
      { svg: hills(140, 'l-mid') + tree(270, 70, 'l-leaf') },
      { svg: kubo(150, 160, .55) },
      // The carabao walks to and fro in front of the hut, turning at each end.
      { svg: carabao(96, 172, .5), motion: 'pace', origin: [124, 160], pace: 30 },
      { svg: ground(166) + `<path class="l-near" d="M8 ${H}q4-46 8-62h5q-2 30 3 62z"/>` + grass(70, 168) + grass(250, 170) },
      { svg: `<path class="l-leaf" d="M18 120q-24-4-34 14 18-8 34-8zM20 118q3-26 26-30-12 12-22 33zM20 122q26 0 36 20-18-12-36-14z"/>`, motion: 'sway', origin: [18, 122] },
      { svg: glows([[214, 96], [236, 80], [196, 70], [262, 104], [120, 90], [96, 112]]), motion: 'twinkle' },
    ],
  },

  // Visayas, myths
  'bakunawa-seven-moons': {
    sky: 'night',
    layers: [
      { svg: stars([[24, 24], [70, 50], [130, 18], [292, 30], [200, 70], [300, 92], [44, 96]]), motion: 'twinkle' },
      { svg: moon(232, 40, 18) + `<circle class="l-moonshade" cx="244" cy="36" r="5"/>` },
      // The Bakunawa rises out of the sea toward the last moon.
      { svg: `<path class="s-serpent" d="M30 170q10-40 50-34t30 34q-6 20 24 8t24-56q-6-32 38-58"/><path class="s-belly" d="M36 168q10-34 44-28t26 30q-4 14 22 6t20-50q-6-32 44-58"/><path class="l-teal" d="M184 60q18-12 34-2l-6 8 12 2q-8 14-28 10l-6-4z"/><circle class="l-glow" cx="198" cy="60" r="2.4"/><path class="l-fin" d="M62 138l5-16 7 14zM96 142l8-14 3 16zM150 126l11-11v16zM160 92l13-8-3 16z"/>`, motion: 'bob' },
      { svg: water(150) + foam(160), motion: 'ripple' },
      // People on the shore beat pots and drums to make the serpent let go.
      { svg: `<path class="l-near" d="M0 ${H}v-16q40-6 90-2l30 18z"/>` + person(26, 166, 30, 'l-red', 'l-cream') + person(48, 166, 26, 'l-teal', 'l-cream', -1) + `<path class="l-wood" d="M66 166v-12h14v12z"/><path class="l-straw" d="M64 154h18v-3H64z"/>` },
    ],
  },
  'sicalac-and-sicavay': {
    sky: 'dawn',
    layers: [
      { svg: sun(250, 56, 14) },
      { svg: cloud(30, 50, 70), motion: 'drift' },
      { svg: water(132) + foam(144), motion: 'ripple' },
      { svg: bird(110, 40, 1, 'l-cream') + bird(132, 54, .7, 'l-cream'), motion: 'bob', delay: -2 },
      { svg: `<path class="l-near" d="M0 ${H}v-24q80-14 170-4t150 8v20z"/>` + reeds(30) + reeds(290, -1) },
      // The great bamboo reed splits open, and the first man and woman step out.
      { svg: `<path class="l-rice" d="M146 166V62h10v104zM164 166V62h10v104z"/><path class="s-straw" d="M146 92h10M146 124h10M164 92h10M164 124h10"/><path class="l-leaf" d="M156 64q-20-10-26-24 16 6 26 18zM164 64q18-12 22-26-14 8-22 20z"/><path class="l-glow" d="M156 70h8v94h-8z"/>`, motion: 'sway', origin: [160, 166] },
      { svg: person(124, 168, 40, 'l-wood', 'l-wood') + person(198, 168, 38, 'l-teal', 'l-cream', -1) },
    ],
  },
  'tungkung-langit-and-alunsina': {
    sky: 'night',
    layers: [
      { svg: stars([[20, 30], [52, 16], [90, 40], [130, 20], [172, 34], [210, 14], [250, 40], [290, 20], [306, 60], [36, 64], [270, 74], [150, 60]]) },
      { svg: glows([[40, 44], [120, 50], [196, 24], [236, 60], [296, 40], [76, 82], [262, 96]], 2.6), motion: 'twinkle' },
      { svg: moon(70, 110, 12) },
      { svg: cloud(-10, 156, 120) + cloud(200, 160, 140), motion: 'drift' },
      // Tungkung Langit stands on the clouds and hangs lights in the sky for Alunsina.
      { svg: `<path class="l-cloud" d="M90 ${H}q10-30 50-24 20-20 50-6 30-10 44 14 20 0 26 16z"/>` + person(168, 154, 48, 'l-purple', 'l-gold') + `<path class="s-cream" d="M178 112l20-22"/><circle class="l-glow" cx="200" cy="88" r="4"/>` },
    ],
  },

  // Visayas, legends
  'lake-danao': {
    sky: 'dawn',
    layers: [
      { svg: `<path class="l-far" d="M0 ${H}V86Q20 80 40 82q30-16 58-4 40-30 90-4 40-20 76 2 34-6 50 14 6 30 6 90z"/>` },
      { svg: cloud(40, 54, 60) + cloud(220, 40, 70), motion: 'drift' },
      { svg: `<path class="l-mid" d="M0 ${H}V129L10 128q150-22 310 0V${H}z"/>` },
      // The blue lake on Mount Cabalian.
      { svg: `<path class="l-water" d="M40 156q-10-18 20-22 30-4 50 6 20 6 40-6 40-10 60 6 22 16-10 28-30 10-60 0-20-8-46 4-26 4-34-16z"/>` + `<path class="s-foam" d="M80 150q10-4 20 0M180 146q10-4 20 0M130 160q8-4 16 0"/>`, motion: 'ripple' },
      { svg: `<path class="l-cream" d="M140 150q14 5 30 0l4-4h-38z"/><path class="s-wood" d="M154 146v-14"/><path class="l-red" d="M155 133l11 6-11 4z"/>`, motion: 'bob' },
      { svg: reeds(16), motion: 'sway', origin: [24, 180] },
      { svg: reeds(296, -1), motion: 'sway', origin: [288, 180], delay: -2 },
      { svg: `<path class="l-near" d="M0 ${H}v-8h320v8z"/>` + person(268, 174, 40, 'l-teal', 'l-cream', -1) },
    ],
  },
  'mount-kanlaon': {
    sky: 'dusk',
    layers: [
      { svg: `<path class="l-far" d="M0 ${H}Q60 150 100 52l12 5 9-9 12 7 11-5q36 80 176 130z"/>` },
      { svg: smoke(118, 44), motion: 'drift' },
      // The seven-headed serpent looms behind the hills.
      { svg: `<path class="s-serpent-thin" d="M210 150q-6-40 10-60M224 150q0-46 22-64M238 150q8-40 32-52M196 150q-14-34-6-56M252 152q16-30 42-34M182 152q-22-24-20-46M266 154q24-20 46-16"/><g class="l-teal"><circle cx="220" cy="88" r="6"/><circle cx="247" cy="84" r="6"/><circle cx="271" cy="96" r="6"/><circle cx="190" cy="92" r="6"/><circle cx="295" cy="117" r="6"/><circle cx="162" cy="104" r="6"/><circle cx="312" cy="137" r="6"/></g>`, motion: 'bob' },
      { svg: hills(150, 'l-mid') },
      { svg: `<path class="s-cane" d="M14 ${H}V128M26 ${H}V120M38 ${H}V130M50 ${H}V118M274 ${H}V130M286 ${H}V120M298 ${H}V128M310 ${H}V118"/><path class="l-leaf" d="M14 132q-12-5-16-16 10 4 16 12zM26 124q12-7 14-18-10 5-14 14zM50 122q-12-7-14-18 10 5 14 14zM286 124q12-7 14-18-10 5-14 14zM310 122q-12-7-14-18 10 5 14 14z"/>`, motion: 'sway', origin: [160, 180] },
      // Kan, the young hero, with his allies: a bird and a dog.
      { svg: ground(170) + person(124, 172, 44, 'l-wood', 'l-red') + `<path class="l-deep" d="M148 172v-10q0-6 8-6h12l6-6 4 2-2 8v12h-4v-8h-14v8z"/>` + bird(96, 112, .8, 'l-gold') },
    ],
  },

  // Mindanao, myths
  'blaan-creation': {
    sky: 'dawn',
    layers: [
      { svg: aura(176, 50, 24) + cloud(130, 76, 110) + person(176, 70, 36, 'l-cream', 'l-gold') },
      { svg: cloud(10, 60, 80) + cloud(240, 40, 70), motion: 'drift' },
      { svg: rain(20, 300, 70), motion: 'fall' },
      { svg: hills(140, 'l-far') },
      { svg: hills(156, 'l-mid') + tree(40, 56) + tree(286, 62) },
      // The first people, shaped by Melu.
      { svg: ground(170) + person(140, 172, 34, 'l-wood', 'l-wood') + person(166, 172, 32, 'l-wood', 'l-wood', -1) + grass(70) + grass(230) },
    ],
  },
  'bukidnon-flood': {
    sky: 'night',
    layers: [
      { svg: `<path class="l-far" d="M0 ${H}V96L16 90l50-40 26 24 40-48 42 40 34-24 60 56L320 112V${H}z"/>` },
      { svg: rain(10, 310, 40), motion: 'fall' },
      // The giant crab that sent the sea over the land.
      { svg: `<path class="l-red" d="M232 140q2-22 32-22t32 22z"/><path class="s-crab" d="M236 136l-14 10M240 140l-12 14M290 136l14 10M286 140l12 14M246 120l-10-20M282 120l10-20"/><path class="l-red" d="M228 94q-12-8-4-18 6 6 12 2 2 10-8 16zM296 94q12-8 4-18-6 6-12 2-2 10 8 16z"/><circle class="l-deep" cx="256" cy="124" r="2.4"/><circle class="l-deep" cx="272" cy="124" r="2.4"/>`, motion: 'bob', delay: -1.5 },
      { svg: water(140) + foam(152), motion: 'ripple' },
      // The raft of three layers of logs, with people and animals.
      { svg: `<path class="l-wood" d="M70 152h110l-6 6H76zM74 146h102v6H74zM78 140h94v6H78z"/><path class="s-wood" d="M90 140v-26M90 116l22 5-22 5"/>` + person(118, 140, 28, 'l-teal', 'l-cream') + person(138, 140, 24, 'l-red', 'l-cream', -1) + `<path class="l-deep" d="M150 140v-8q0-5 6-5h10l4-4 3 2-2 6v9h-3v-6h-12v6z"/>`, motion: 'bob' },
      { svg: water(162), motion: 'ripple', delay: -2 },
    ],
  },
  'children-of-the-limokon': {
    sky: 'dawn',
    layers: [
      { svg: hills(110) + sun(56, 60, 12) },
      { svg: cloud(160, 40, 70), motion: 'drift' },
      { svg: hills(140, 'l-mid') + tree(260, 80) + tree(296, 64) },
      // The Mayo River winding past.
      { svg: `<path class="l-water" d="M-20 ${H}q60-36 140-30t220-20V${H}z"/>` + foam(166), motion: 'ripple' },
      // The limokon (dove) flies over its two eggs.
      { svg: `<path class="l-near" d="M0 ${H}v-10q60-14 110-4l20 14z"/><ellipse class="l-cream" cx="60" cy="166" rx="6" ry="8"/><ellipse class="l-cream" cx="76" cy="168" rx="6" ry="8"/>` + reeds(20) },
      { svg: `<path class="l-moon" d="M140 88q16-18 34-8l8-8q4 4 0 10l14 2q-8 8-22 8-18 10-34-4z"/><path class="l-cream" d="M152 86q10-18 26-20-6 14-14 22z"/><circle class="l-deep" cx="186" cy="78" r="1.6"/>`, motion: 'bob', delay: -1 },
    ],
  },

  // Mindanao, legends
  'lake-lanao': {
    sky: 'dusk',
    layers: [
      // The eclipse: the moon slides over the sun.
      { svg: `<circle class="l-sun" cx="230" cy="44" r="20"/><circle class="l-eclipse" cx="238" cy="40" r="19"/>` },
      { svg: `<path class="s-wind" d="M20 60q20-12 40 0t40 0M40 84q16-10 32 0t32 0M210 92q16-10 32 0t32 0"/>`, motion: 'ripple' },
      { svg: `<path class="l-far" d="M0 ${H}V118q50-30 110-14 40-28 90-6 60-20 120 10V${H}z"/>` },
      { svg: `<path class="l-water" d="M-20 ${H}Q2 136 44 136H276Q318 136 340 ${H}Z"/>` + foam(152), motion: 'ripple', delay: -1 },
      { svg: torogan(40, 150, .45) },
      { svg: `<path class="l-cream" d="M196 162q32 8 72 0l7-7H192z"/><path class="s-wood" d="M222 155V100M192 160h86"/><path class="l-red" d="M224 102l38 16-38 14z"/><path class="l-gold" d="M224 132l38-14 1 7-39 13z"/>`, motion: 'bob' },
    ],
  },
  'sarimanok': {
    sky: 'night',
    layers: [
      { svg: moon(244, 34, 14) + stars([[120, 20], [190, 30], [270, 18], [300, 60], [20, 90]]) },
      { svg: hills(140) },
      { svg: torogan(200, 172, .5) },
      // Banners (pandala) on tall poles, moving in the wind.
      { svg: `<path class="s-wood" d="M30 ${H}V70M290 ${H}V80"/><path class="l-red" d="M31 72q14 4 24 14-12 2-24-2zM291 82q-14 4-24 14 12 2 24-2z"/><path class="l-gold" d="M31 90q12 4 20 12-10 2-20-2z"/>`, motion: 'sway', origin: [30, 180] },
      // The Sarimanok with a fish in its beak.
      { svg: `<g transform="translate(32 3) scale(.7)"><path class="l-purple" d="M150 200q-60 10-96-30 30 16 54 6-30-10-40-40 24 26 52 22-20-16-20-44 16 32 48 40z"/><path class="l-gold" d="M152 196q-40 2-70-26 26 12 46 2-18-12-22-34 18 24 40 26z"/><path class="l-red" d="M146 150q20-30 50-20 16 8 16 30 0 34-34 44-30 6-40-14-8-20 8-40z"/><path class="s-gold" d="M156 168q10-10 20 0t20 0M150 184q12-10 24 0t24-2"/><path class="l-gold" d="M186 132q-4-24 12-30 14-4 18 10-4 14-14 20z"/><circle class="l-deep" cx="204" cy="114" r="2.6"/><path class="l-gold" d="M216 112l18 6-18 6z"/><path class="l-teal" d="M232 114q14-10 28 0-14 10-28 0zM258 114l8-6v12z"/><path class="l-red" d="M192 104q-10-22 4-30-2 14 8 20 0-20 14-22-6 12 0 26z"/><path class="s-wood" d="M170 206v24M184 204v26"/></g>`, motion: 'bob' },
      { svg: ground(170) + grass(140) + grass(250) },
    ],
  },
};
