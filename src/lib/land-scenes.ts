// Pop-up storybook scenes for the island journey (plan 004, item 11).
// They stand between the chapters (LandStage.astro). Each scene is a paper cut-out in three layers (back, middle, front). The
// layers sit at different depths, so they slide past each other as you
// scroll, and the whole scene folds up from the page like a pop-up book.
// Every scene uses the same 320 x 260 box with the ground at the bottom.
// Colors come from classes (l-* fills, s-* lines) set in journey.css, so day
// and night can recolor the same drawing.
import type { Island } from './catalog.mjs';
import type { ArtMotion } from './story-art';

// parts: small pieces that move on their own (motions are listed in story-art.ts).
// pace: how far (percent of the scene's width) a pacing animal walks before it turns around.
export interface LandPart { svg: string; motion: ArtMotion; origin?: [number, number]; delay?: number; pace?: number }
export interface LandLayer { depth: number; svg: string; parts?: LandPart[] }
// at: the section the scene belongs to. part 0 stands after the chapter title,
// part 1 after the chapter's stories.
export interface LandScene { id: string; at: 'island-intro' | 'myths' | 'legends'; part: number; layers: LandLayer[] }


// ---------- Small shared pieces ----------
const hills = (y: number, cls = 'l-far') => `<path class="${cls}" d="M0 260Q6 ${y + 4} 40 ${y - 12}T120 ${y - 16} 200 ${y - 6} 280 ${y - 22}Q314 ${y - 14} 320 260Z"/>`;
const grass = (x: number, y = 252) => `<path class="l-near" d="M${x} ${y + 8}q2-14 -6-22q10 6 9 14q1-16 8-24q-3 14 0 24q4-10 12-12q-8 8-7 20z"/>`;
const palm = (x: number, h: number, lean = 1) => {
  const top = 260 - h;
  const tx = x + lean * 14;
  return `<path class="l-wood" d="M${x - 3} 260Q${x + lean * 4} ${top + h / 2} ${tx} ${top}l4 1Q${x + lean * 10} ${top + h / 2} ${x + 4} 260z"/>`
    + `<path class="l-near" d="M${tx + 2} ${top}q-26-10-44 8q22-12 44-6zM${tx + 2} ${top}q22-16 44-2q-24-6-44 4zM${tx + 2} ${top}q-10-22-30-26q18 10 28 28zM${tx + 2} ${top}q14-20 34-20q-20 6-32 22zM${tx + 2} ${top}q-30 6-36 28q12-22 36-26zM${tx + 2} ${top}q28 2 38 24q-14-18-38-22z"/>`;
};
const waves = (y: number) => {
  let d = `M0 260V${y}`;
  for (let x = 0; x < 320; x += 40) d += `q10-10 20 0t20 0`;
  return `<path class="l-water" d="${d}V260Z"/>`
    + `<path class="s-foam" d="M6 ${y + 10}q8-6 16 0M74 ${y + 16}q8-6 16 0M150 ${y + 8}q8-6 16 0M226 ${y + 18}q8-6 16 0M290 ${y + 10}q8-6 16 0"/>`;
};
const stars = (points: [number, number][]) => points.map(([x, y]) => `<circle class="l-glow twinkle" cx="${x}" cy="${y}" r="1.6"/>`).join('');
const fireflies = (points: [number, number][]) => points.map(([x, y]) => `<circle class="l-glow" cx="${x}" cy="${y}" r="2.2"/>`).join('');

// Rice terraces: stacked bands that curve around the hill, each with a bright lip.
const terraces = () => {
  let out = '<clipPath id="terrace-hill"><path d="M0 260Q10 150 90 128 170 104 240 118 300 130 320 200V260Z"/></clipPath><g clip-path="url(#terrace-hill)">';
  for (let i = 0; i < 6; i += 1) {
    const y = 128 + i * 22;
    const bend = i % 2 ? 12 : -10;
    out += `<path class="${i % 2 ? 'l-mid' : 'l-rice'}" d="M0 ${y}Q90 ${y + bend} 170 ${y - 6}T320 ${y + 4}V260H0Z"/>`;
    out += `<path class="s-straw" d="M0 ${y}Q90 ${y + bend} 170 ${y - 6}T320 ${y + 4}"/>`;
  }
  return `${out}</g>`;
};

// A bahay kubo: a bamboo and nipa hut on stilts, with a glowing window.
const kubo = (x: number, y: number) => `<g transform="translate(${x} ${y})">`
  + `<path class="l-wood" d="M6 40h5v34H6zM34 40h5v34h-5zM62 40h5v34h-5zM-2 36h78v6H-2z"/>`
  + `<path class="l-straw" d="M2 4h70v32H2z"/><path class="s-wood" d="M2 14h70M2 25h70M20 4v32M54 4v32"/>`
  + `<path class="l-glow" d="M28 12h18v14H28z"/>`
  + `<path class="l-thatch" d="M-12 8L37-30 86 8 78 10 37-20-4 10z"/><path class="l-thatch" d="M-6 10L37-24 80 10z"/>`
  + `<path class="s-wood" d="M70 42l14 32M76 42l14 32M72 50h8M75 58h8M78 66h8"/></g>`;

// ---------- Luzon ----------
const luzon: LandScene[] = [
  {
    id: 'luzon-kubo', at: 'island-intro', part: 0,
    layers: [
      { depth: -10, svg: hills(160) + hills(190, 'l-mid') },
      { depth: 8, svg: kubo(104, 166) },
      { depth: 26, svg: `<path class="l-near" d="M8 260q4-60 10-80h6q-2 40 4 80z"/>` + grass(70) + grass(150) + grass(300), parts: [
        // A carabao (water buffalo) with wide curved horns. It walks slowly to and
        // fro in front of the hut and turns around, never leaving the scene.
        { motion: 'pace', origin: [240, 230], pace: -34, svg: `<path class="l-deep" d="M200 214q4-18 34-18h30q18 0 20 18v10h-4v26h-9v-22h-34v22h-9v-24q-28-2-28-12z"/>`
          + `<path class="l-deep" d="M204 204q-16 0-20 16 6 10 20 6z"/><path class="s-horn" d="M196 202q-20-6-14-22M198 202q16-16 32-8"/>`
          + `<path class="l-wood" d="M286 222q10 4 8 22"/>` },
        { motion: 'sway', origin: [21, 181], svg: `<path class="l-leaf" d="M20 182q-30-6-44 18 24-10 44-10zM22 180q4-34 34-40-16 16-28 44zM22 184q34 0 46 26-24-16-46-18zM20 178q-18-28-6-52 0 24 10 50z"/>` },
      ] },
    ],
  },
  {
    id: 'luzon-terraces', at: 'myths', part: 0,
    layers: [
      { depth: -12, svg: `<path class="l-far" d="M0 260L18 110L50 70 92 96 150 48 214 92 262 64 302 100L320 260Z"/>`, parts: [
        { motion: 'drift', svg: `<path class="l-cloud" d="M40 108q10-12 28-6 10-10 24 0 14-2 16 8H40zM196 96q8-10 22-4 10-8 20 2h-42z"/>` },
      ] },
      { depth: 6, svg: terraces() },
      { depth: 24, svg:
        // An Ifugao house (bale): a tall pyramid roof on four posts, with a ladder.
        `<g transform="translate(212 150)"><path class="l-wood" d="M10 44h6v56h-6zM48 44h6v56h-6zM4 40h56v8H4z"/><path class="l-thatch" d="M-10 44L32-14 74 44z"/><path class="s-straw" d="M32-14V44M10 26l22-26 22 26"/><path class="s-wood" d="M-4 100l12-50M4 100l12-50M0 88h10M3 76h10M6 64h10"/></g>`, parts: [
        // Rice stalks that sway in the wind, two clumps a little apart in time.
        { motion: 'sway', origin: [38, 260], svg: `<path class="s-rice" d="M20 260q-4-26 4-44M30 260q0-24 10-38M40 260q4-22 16-30M54 260q2-20 12-28"/>`
          + `<path class="l-glow" d="M24 214l4-6 3 7zM40 222l5-5 2 7zM56 230l5-4 2 6z"/>` },
        { motion: 'sway', origin: [106, 260], delay: -2.6, svg: `<path class="s-rice" d="M98 260q-2-20 8-34M110 260q2-20 12-26"/><path class="l-glow" d="M106 226l4-5 3 6z"/>` },
      ] },
    ],
  },
  {
    id: 'luzon-mayon', at: 'legends', part: 0,
    layers: [
      { depth: -12, svg:
        // Mount Mayon: the near-perfect cone, with a ribbon of smoke and a thin glowing line of lava.
        `<path class="l-far" d="M0 260Q110 212 146 86q14-18 28 0 36 126 146 174z"/>`
        + `<path class="l-snow" d="M146 86q14-18 28 0l6 22q-10-6-20 2-10-8-20-2z"/>`
        + `<path class="s-lava" d="M160 92q-2 30 6 54t-4 52"/>`, parts: [
        { motion: 'drift', svg: `<path class="l-smoke" d="M156 80q-6-14 6-22 12-6 14-18 4-12 20-14 14 0 22 8-12-4-18 4-4 14-18 18-12 4-14 14-2 8-12 10z"/>` },
      ] },
      { depth: 8, svg: hills(206, 'l-mid') + palm(60, 96, -1) + palm(258, 110, 1) },
      { depth: 26, svg: `<path class="l-near" d="M0 260L18 232q40-18 90-8t110-4 120 6V260Z"/>` + grass(30, 240) + grass(130, 244) + grass(230, 242) + `<path class="l-red" d="M108 236l6-10 6 10-6 4zM196 232l6-10 6 10-6 4z"/>` },
    ],
  },
  {
    id: 'luzon-makiling', at: 'legends', part: 1,
    layers: [
      // Mount Makiling, whose ridge is said to look like a woman lying down.
      { depth: -12, svg: `<path class="l-far" d="M0 260L18 170q30-4 46-22 10-14 24-12 10 2 12 12 4 14 22 10 30-8 50-34 20-24 44-14 20 10 34 30 26 30 88 32V260Z"/>` + stars([[30, 40], [90, 24], [250, 30], [296, 60], [180, 18]]) },
      { depth: 6, svg: `<path class="l-mid" d="M0 260L18 196q20-30 44-14 16-26 40-8 18-24 44-4 20-20 40 0 24-22 46-2 24-18 46 4 22-10 60 10V260Z"/><path class="l-deep" d="M34 260v-50h8v50zM120 260v-56h8v56zM272 260v-52h8v52z"/>` },
      { depth: 28, svg:
        // Maria Makiling: long hair blowing, a white camisa with wide sleeves and a red saya.
        `<path class="l-hair" d="M150 138q-18 8-18 36 0 34-14 72 34-4 46-50 6-30 2-52z"/>`
        + `<path class="l-red" d="M142 186l-16 70h70l-16-70z"/><path class="s-cream" d="M136 214h50M131 234h60"/>`
        + `<path class="l-cream" d="M144 160h34l4 30h-42z"/><path class="l-cream" d="M146 162l-22 18 8 8 16-10zM176 162l20-22 8 6-18 26z"/>`
        + `<path class="l-skin" d="M156 150h10v12h-10z"/><circle class="l-skin" cx="161" cy="142" r="11"/><circle class="l-skin" cx="203" cy="138" r="4"/>`
        + `<path class="l-hair" d="M149 142q0-18 14-18t12 16q-8-10-26 2z"/><path class="l-red" d="M171 132l6-2-1 6z"/>`
        + grass(40, 244) + grass(250, 246), parts: [
        { motion: 'twinkle', svg: fireflies([[214, 124], [230, 106], [196, 112], [248, 132], [222, 90]]) },
      ] },
    ],
  },
];

// ---------- Visayas ----------
const visayas: LandScene[] = [
  {
    id: 'visayas-stilts', at: 'island-intro', part: 0,
    layers: [
      { depth: -12, svg: `<path class="l-far" d="M0 200q40-40 90-30 30-30 70-6 50-20 90 10 40-8 70 10v76H0z"/><path class="l-water" d="M0 260Q2 206 44 206H276Q318 206 320 260Z"/>` },
      { depth: 6, svg:
        // Houses on stilts over the water, joined by a plank walk.
        `<g transform="translate(40 124)"><path class="l-wood" d="M6 50h5v80H6zM46 50h5v80h-5zM-4 46h66v6H-4z"/><path class="l-straw" d="M0 14h58v32H0z"/><path class="l-glow" d="M20 22h16v14H20z"/><path class="l-thatch" d="M-12 18L29-14 70 18z"/></g>`
        + `<g transform="translate(150 140)"><path class="l-wood" d="M6 40h5v80H6zM40 40h5v80h-5zM-4 36h56v6H-4z"/><path class="l-straw" d="M0 8h48v28H0z"/><path class="l-thatch" d="M-10 12L24-14 58 12z"/></g>`
        + `<path class="l-wood" d="M100 172h56v4h-56zM104 176h3v40h-3zM150 176h3v40h-3z"/>` },
      { depth: 26, svg: '', parts: [
        // A bangka with bamboo outriggers, rocking on the waves.
        { motion: 'bob', svg: `<path class="s-wood" d="M196 214h108M210 214v-14M290 214v-14M200 200h104"/>`
          + `<path class="l-cream" d="M206 218q44 14 94 0l12-14q-8 4-16 4H214q-10 0-16-6z"/><path class="l-red" d="M210 214h90l-4 4h-82z"/>` },
        { motion: 'ripple', svg: waves(226) },
      ] },
    ],
  },
  {
    id: 'visayas-bakunawa', at: 'myths', part: 0,
    layers: [
      { depth: -14, svg: `<circle class="l-moon" cx="226" cy="64" r="34"/><circle class="l-moonshade" cx="240" cy="58" r="8"/>` + stars([[30, 30], [80, 60], [140, 20], [290, 120], [180, 90], [300, 24]]) },
      { depth: 6, svg: '', parts: [{ motion: 'bob', svg:
        // The Bakunawa, a great sea serpent, rising to swallow the moon.
        `<path class="s-serpent" d="M30 250q10-60 60-50t40 50q-10 30 30 14t30-80q-10-46 40-74"/>`
        + `<path class="s-belly" d="M36 246q12-50 54-42t34 44q-6 20 28 8t26-74q-8-42 34-66"/>`
        + `<path class="l-teal" d="M220 64q20-14 40-4l-6 10 14 2q-10 18-34 14l-8-6z"/><path class="l-deep" d="M240 68l18 4-16 4z"/>`
        + `<circle class="l-glow" cx="236" cy="62" r="3"/>`
        + `<path class="l-fin" d="M66 204l6-20 8 18zM104 208l10-18 4 20zM176 186l14-14 0 20zM186 140l16-10-4 20z"/>` }] },
      { depth: 26, svg: `<path class="l-water" d="M0 236q30-14 60 0t60 0 60 0 60 0 60 0 20 0V260H0z"/>`, parts: [{ motion: 'ripple', svg: waves(222) }] },
    ],
  },
  {
    id: 'visayas-kanlaon', at: 'legends', part: 0,
    layers: [
      { depth: -12, svg:
        // Mount Kanlaon on Negros: a wide volcano with a broken crater and a thin smoke trail.
        `<path class="l-far" d="M0 260Q70 220 112 112l14 6 10-10 14 8 12-6q40 100 158 150z"/>`
, parts: [
        { motion: 'drift', svg: `<path class="l-smoke" d="M130 102q-4-14 10-16 2-14 18-10 10-8 20 2-8 10-20 8-8 12-18 8-6 10-10 8z"/>` },
      ] },
      { depth: 6, svg: hills(204, 'l-mid') },
      { depth: 26, svg:
        // Sugarcane fields at the foot of the mountain.
        `<path class="s-cane" d="M14 260V196M28 260V188M42 260V198M56 260V186M250 260V196M264 260V186M278 260V194M292 260V184M306 260V198"/>`
        + `<path class="l-leaf" d="M14 200q-14-6-18-18 12 4 18 14zM28 192q14-8 16-20-12 6-16 16zM56 190q-14-8-16-20 12 6 16 16zM264 190q14-8 16-20-12 6-16 16zM292 188q-14-8-16-20 12 6 16 16zM306 202q14-6 16-18-12 6-16 14z"/>`
        + `<path class="l-near" d="M0 260v-12h320v12z"/>` },
    ],
  },
  {
    id: 'visayas-danao', at: 'legends', part: 1,
    layers: [
      { depth: -12, svg: `<path class="l-far" d="M0 260Q6 160 40 150q30-20 58-6 40-36 90-6 40-24 76 2 34-8 50 14 6 40 6 106z"/>` },
      { depth: 6, svg:
        // Lake Danao in Leyte, with its guitar shape.
        `<path class="l-mid" d="M0 260L18 178q160-24 302 0L320 260z"/><path class="l-water" d="M60 214q-10-20 20-24 30-4 50 6 20 6 40-6 40-10 60 6 22 18-10 30-30 10-60 0-20-8-46 4-26 4-34-16z"/>`
        + `<path class="s-foam" d="M96 206q10-4 20 0M196 202q10-4 20 0"/><path class="l-cream" d="M140 206q16 6 34 0l4-5h-42z"/><path class="s-wood" d="M156 201v-16"/><path class="l-red" d="M157 186l12 7-12 5z"/>` },
      { depth: 26, svg: `<path class="s-reed" d="M20 260q-2-30 6-50M30 260q0-28 10-44M290 260q2-30-6-48M300 260q0-26-8-40"/><path class="l-wood" d="M24 208q2-10 6-6v10zM34 214q2-10 6-6v10zM282 210q2-10 6-6v10z"/>` + `<path class="l-near" d="M0 260v-14q60-10 120 0t200-2v16z"/>` + `<circle class="l-lily" cx="140" cy="236" r="5"/><circle class="l-lily" cx="176" cy="240" r="4"/>` },
    ],
  },
];

// ---------- Mindanao ----------
const mindanao: LandScene[] = [
  {
    id: 'mindanao-torogan', at: 'island-intro', part: 0,
    layers: [
      { depth: -12, svg: `<path class="l-far" d="M0 196q50-46 110-24 40-40 90-10 60-30 120 8v90H0z"/><path class="l-water" d="M0 260Q2 200 44 200H276Q318 200 320 260Z"/>` },
      { depth: 6, svg:
        // A Maranao torogan by Lake Lanao: thick posts, okir carving, carved beam
        // ends (panolong) and a roof that sweeps up at both ends.
        `<g transform="translate(70 96)"><path class="l-wood" d="M14 74h10v66H14zM60 74h10v66H60zM106 74h10v66h-10z"/>`
        + `<path class="l-straw" d="M6 40h118v34H6z"/><path class="s-gold" d="M12 58q6-10 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0 12 0"/>`
        + `<path class="l-red" d="M0 74h130v8H0z"/><path class="l-gold" d="M-6 82q-10 4-12-6 6-8 14-2zM136 82q10 4 12-6-6-8-14-2z"/>`
        + `<path class="l-thatch" d="M-26 4Q-10 30 10 42h110q20-12 36-38-20 12-40 10L65-8 14 14Q-6 16-26 4z"/></g>` },
      { depth: 26, svg: '', parts: [
        // A vinta with its striped sail, rocking on the waves.
        { motion: 'bob', svg: `<path class="l-cream" d="M196 226q44 10 100 0l10-10H190z"/><path class="s-wood" d="M232 216V138M190 222h120"/>`
          + `<path class="l-red" d="M234 140l52 22-52 20z"/><path class="l-gold" d="M234 182l52-20 2 10-54 18z"/><path class="l-teal" d="M234 200l54-28 2 10-56 26z"/>` },
        { motion: 'ripple', svg: waves(230) },
      ] },
    ],
  },
  {
    id: 'mindanao-flood', at: 'myths', part: 0,
    layers: [
      { depth: -12, svg: `<path class="l-far" d="M0 260L18 130l60-50 30 30 50-60 50 50 40-30 72 70L320 260z"/><path class="l-cloud" d="M30 70q10-18 34-10 14-16 34 0 22-4 24 14H30zM180 46q10-14 28-8 12-12 28 0 18-2 20 12h-76z"/>` },
      { depth: 6, svg: `<path class="s-rain" d="M50 84l-10 40M80 84l-10 40M110 84l-10 40M200 60l-10 40M230 60l-10 40M260 60l-10 40M68 140l-8 30M222 116l-8 30"/>` + `<path class="l-mid" d="M0 260v-70q40-20 80 0 40-30 80 0t80-6 80 6v70z"/>` },
      { depth: 26, svg:
        // The rising water of the Bukidnon flood story, with a bamboo raft.
        '', parts: [
        { motion: 'bob', svg: `<path class="l-wood" d="M110 214h86l-6 8h-74z"/><path class="s-wood" d="M124 214v-30M124 186l26 6-26 6"/>` },
        { motion: 'ripple', svg: waves(214) },
      ] },
    ],
  },
  {
    id: 'mindanao-sarimanok', at: 'legends', part: 0,
    layers: [
      { depth: -12, svg: `<circle class="l-moon" cx="80" cy="70" r="26"/>` + hills(200) + stars([[160, 30], [220, 50], [280, 26], [30, 120]]) },
      { depth: 6, svg: hills(222, 'l-mid') },
      { depth: 28, svg: '', parts: [{ motion: 'bob', svg:
        // The Sarimanok: a bright bird with a curled crest and okir-patterned
        // tail feathers, holding a fish in its beak.
        `<path class="l-purple" d="M150 200q-60 10-96-30 30 16 54 6-30-10-40-40 24 26 52 22-20-16-20-44 16 32 48 40z"/>`
        + `<path class="l-gold" d="M152 196q-40 2-70-26 26 12 46 2-18-12-22-34 18 24 40 26z"/>`
        + `<path class="l-teal" d="M150 192q-24-4-40-22 20 10 34 2z"/>`
        + `<path class="l-red" d="M146 150q20-30 50-20 16 8 16 30 0 34-34 44-30 6-40-14-8-20 8-40z"/>`
        + `<path class="s-gold" d="M156 168q10-10 20 0t20 0M150 184q12-10 24 0t24-2"/>`
        + `<path class="l-gold" d="M186 132q-4-24 12-30 14-4 18 10-4 14-14 20z"/><circle class="l-deep" cx="204" cy="114" r="2.6"/>`
        + `<path class="l-gold" d="M216 112l18 6-18 6z"/><path class="l-teal" d="M232 114q14-10 28 0-14 10-28 0zM258 114l8-6v12z"/>`
        + `<path class="l-red" d="M192 104q-10-22 4-30-2 14 8 20 0-20 14-22-6 12 0 26z"/>`
        + `<path class="s-gold" d="M190 82q-10-6-8-16M204 80q2-10 10-14"/>`
        + `<path class="s-wood" d="M170 206v30M184 204v32M160 238h36"/>` }] },
    ],
  },
  {
    id: 'mindanao-apo', at: 'legends', part: 1,
    layers: [
      { depth: -12, svg:
        // Mount Apo, the highest mountain in the Philippines.
        `<path class="l-far" d="M0 260Q80 200 130 96l14-8 12 6 10-4q30 90 154 170z"/><path class="l-cloud" d="M60 150q10-14 28-8 12-10 26 0 16-2 18 10H60zM200 132q10-12 24-6 10-8 22 2h-46z"/>` },
      { depth: 8, svg:
        // A Philippine eagle gliding past.
        `<path class="l-deep" d="M50 92q20-12 42-6l10-8q8-5 16 0l10 8q22-6 42 6-20 4-36 12l-6 12-7-3-3 9-5-9-7 3-6-12q-18-8-36-12z"/><path class="l-cream" d="M104 78q6-6 12 0l-2 8h-8z"/><path class="l-gold" d="M116 82l6 2-6 2z"/><path class="s-cream" d="M66 92l10 4M144 92l-10 4"/>` },
      { depth: 26, svg: hills(224, 'l-mid') + `<path class="l-near" d="M0 260v-14q80-14 160 0t160-4v18z"/>` + grass(40, 244) + grass(280, 244) },
    ],
  },
];

export const landScenes: Record<Island, LandScene[]> = { luzon, visayas, mindanao };
