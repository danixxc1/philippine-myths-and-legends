// The land under the island journey (plan 005, item 12): one tall map drawn
// in code that changes as you walk down the page, from the mountains at the top
// to the beach at the bottom, where the sea at the end of the trail begins.
// Each band is two drawings: the ground (fields, terraces, a river), which
// stretches to fill its band, and small props (trees, huts, rocks), which keep
// their size and sit at a spot given in percent. Props are <use> copies of one
// shared set of shapes (`landSprite`), so the page carries each shape once.
// Colors come from classes (k-*) in journey.css, so day and night recolor it.
import type { Island } from './catalog.mjs';

export type Prop = 'pine' | 'tree' | 'palm' | 'bush' | 'rock' | 'kubo' | 'tower' | 'hill' | 'cane' | 'rice' | 'boat' | 'carabao' | 'volcano' | 'dock';
export type BandKind = 'peaks' | 'terraces' | 'hills' | 'fields' | 'forest' | 'river' | 'lake' | 'town' | 'beach';
// birds: a small flock that flies across this band now and then and lands in its trees.
export interface Band { kind: BandKind; ground: string; props: string; birds?: boolean }

// Each prop's drawing box. A prop stands with its feet at the bottom middle.
const BOX: Record<Prop, [number, number]> = {
  pine: [40, 64], tree: [48, 60], palm: [60, 80], bush: [40, 24], rock: [40, 26], kubo: [70, 72], tower: [40, 80],
  hill: [60, 34], cane: [30, 50], rice: [24, 18], boat: [90, 34], carabao: [70, 44], volcano: [400, 220], dock: [60, 150],
};

export const landSprite = `<svg class="land-sprite" width="0" height="0" focusable="false"><defs>
<symbol id="lp-pine" viewBox="0 0 40 64"><path class="k-trunk" d="M18 52h4v12h-4z"/><path class="k-canopy" d="M20 2l14 24H6zM20 14l17 26H3zM20 26l19 28H1z"/></symbol>
<symbol id="lp-tree" viewBox="0 0 48 60"><path class="k-trunk" d="M21 60V36h6v24z"/><circle class="k-leaf" cx="24" cy="22" r="16"/><circle class="k-leaf" cx="12" cy="33" r="11"/><circle class="k-leaf" cx="36" cy="33" r="11"/><circle class="k-shine" cx="19" cy="16" r="6"/></symbol>
<symbol id="lp-palm" viewBox="0 0 60 80"><path class="k-trunk" d="M27 80Q30 50 36 24l4 1Q35 52 33 80z"/><path class="k-leaf" d="M38 24q-22-8-36 6 18-10 36-4zM38 24q18-13 20-2-4-5-20 4zM38 24q-8-18-24-21 14 8 22 23zM38 24q11-16 20-16-8 5-18 18zM38 24q-24 5-29 22 10-18 29-20zM38 24q20 2 22 19-9-14-22-17z"/></symbol>
<symbol id="lp-bush" viewBox="0 0 40 24"><path class="k-leaf" d="M2 24q0-14 12-14 4-10 14-6 10-2 10 10 4 2 2 10z"/></symbol>
<symbol id="lp-rock" viewBox="0 0 40 26"><path class="k-rock" d="M2 26l6-16 10-8 12 4 8 12v8z"/><path class="k-rock-top" d="M8 10l10-8 12 4-8 6z"/></symbol>
<symbol id="lp-kubo" viewBox="0 0 70 72"><path class="k-trunk" d="M10 46h4v26h-4zM33 46h4v26h-4zM56 46h4v26h-4zM4 42h62v5H4z"/><path class="k-straw" d="M8 20h54v22H8z"/><path class="k-glow" d="M28 25h14v11H28z"/><path class="k-thatch" d="M-2 22L35-4l37 26-6 2-31-22L4 24z"/><path class="k-thatch" d="M2 23L35 0l33 23z"/></symbol>
<symbol id="lp-tower" viewBox="0 0 40 80"><path class="k-cream" d="M8 80V34h24v46z"/><path class="k-roof" d="M5 34l15-16 15 16z"/><path class="k-cream" d="M15 18V8h10v10z"/><path class="k-glow" d="M16 44a4 4 0 0 1 8 0v10h-8zM17 64h6v16h-6z"/></symbol>
<symbol id="lp-hill" viewBox="0 0 60 34"><path class="k-hill" d="M0 34Q8 4 30 2t30 32z"/><path class="k-hill-top" d="M14 12Q22 4 32 4q-12 4-18 14z"/></symbol>
<symbol id="lp-cane" viewBox="0 0 30 50"><path class="s-cane" d="M6 50Q6 26 2 4M15 50q0-26 3-48M24 50q0-22 5-42M6 26l-6-6M15 20l7-7M24 30l6-5M15 38l-7-5"/></symbol>
<symbol id="lp-rice" viewBox="0 0 24 18"><path class="s-rice" d="M4 18q0-8-4-14M9 18q0-10 2-18M14 18q1-9 6-15M19 18q2-6 5-9"/></symbol>
<symbol id="lp-boat" viewBox="0 0 90 34"><path class="s-wood" d="M10 6l10 16M80 6L70 22M2 8h86"/><path class="k-red" d="M14 20h62q-6 12-26 12H38q-18 0-24-12z"/><path class="k-cream" d="M20 20h50v-3H20z"/><path class="k-cream" d="M44 18V2l14 14z"/></symbol>
<symbol id="lp-carabao" viewBox="0 0 70 44"><path class="k-buffalo" d="M14 18q4-12 26-12h14q12 0 14 12v8h-3v18h-6V28H33v16h-6V28Q4 28 6 20z"/><path class="k-buffalo" d="M16 12Q2 10 0 22q6 6 16 2z"/><path class="s-horn" d="M10 8Q-4 4 2-8M12 8q12-12 24-4"/></symbol>
<symbol id="lp-volcano" viewBox="0 0 400 220"><path class="k-far" d="M0 220C120 200 160 120 186 40q14-14 28 0C240 120 280 200 400 220z"/><path class="k-ridge" d="M186 40q14-14 28 0l5 18q-9-6-19 1-9-7-19-1z"/><path class="s-ridge" d="M196 52q-14 70-60 150M206 54q4 60 40 140"/></symbol>
<symbol id="lp-dock" viewBox="0 0 60 150"><path class="k-post" d="M12 10h5v140h-5zM43 10h5v140h-5z"/><path class="k-plank" d="M8 0h44v126H8z"/><path class="s-plank" d="M8 14h44M8 28h44M8 42h44M8 56h44M8 70h44M8 84h44M8 98h44M8 112h44"/></symbol>
</defs></svg>`;

// A small seeded random, so the same island always gets the same land.
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// One prop at (x%, y%) of its band, `scale` times its drawing size.
// `motion` gives it a gentle idle move (sway or bob), paused off screen.
const prop = (kind: Prop, x: number, y: number, scale = 1, motion?: 'sway' | 'bob', flip = false) => {
  const [w, h] = BOX[kind];
  const width = Math.round(w * scale);
  const height = Math.round(h * scale);
  const use = `<use href="#lp-${kind}" x="${x.toFixed(1)}%" y="${y.toFixed(1)}%" width="${width}" height="${height}" transform="translate(${-width / 2} ${-height})"/>`;
  const shape = flip ? `<g class="k-flip">${use}</g>` : use;
  return motion ? `<g class="land-${motion}">${shape}</g>` : shape;
};

const SWAYS = new Set<Prop>(['tree', 'palm', 'pine', 'cane', 'rice', 'bush']);

// Props along both edges of a band, where the page's words and pictures don't sit.
const edges = (seed: number, count: number, kinds: Prop[], scale: [number, number] = [.8, 1.3], from = 6, to = 94) => {
  const next = random(seed);
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const left = i % 2 === 0;
    const x = left ? 1 + next() * 17 : 82 + next() * 17;
    const y = from + (i / count) * (to - from) + next() * 6;
    const kind = kinds[Math.floor(next() * kinds.length)];
    // Leaves and stalks move in the wind; every second one, so the land breathes without busy-ness.
    const moves = SWAYS.has(kind) && i % 2 === 0 ? 'sway' : undefined;
    out += prop(kind, x, y, scale[0] + next() * (scale[1] - scale[0]), moves, next() > .5);
  }
  return out;
};

// ---------- The ground of each band (drawn in a 100 x 100 box that stretches) ----------
const wavy = (y: number, lift: number) => `M0 ${y}Q12.5 ${y - lift} 25 ${y}T50 ${y}T75 ${y}T100 ${y}`;
const terraces = () => {
  let out = '';
  for (let i = 0; i < 9; i += 1) {
    const y = 4 + i * 11;
    out += `<path class="${i % 2 ? 'k-terrace-b' : 'k-terrace-a'}" d="${wavy(y, 3 + (i % 3))}V${y + 12}H0z"/>`;
    out += `<path class="s-terrace" d="${wavy(y, 3 + (i % 3))}"/>`;
  }
  return out;
};
const blobs = (seed: number, count: number, cls: string) => {
  const next = random(seed);
  let out = '';
  for (let i = 0; i < count; i += 1) {
    out += `<ellipse class="${cls}" cx="${(next() * 100).toFixed(1)}" cy="${(next() * 100).toFixed(1)}" rx="${(6 + next() * 12).toFixed(1)}" ry="${(3 + next() * 5).toFixed(1)}"/>`;
  }
  return out;
};
const river = () => `<path class="k-water" d="M8 0C36 14 74 18 64 42S18 74 44 100H58C34 74 84 56 76 40S46 10 24 0z"/>`
  + `<path class="s-foam" d="M30 6q8 5 14 4M62 30q2 6-2 10M40 62q-6 6-4 12M48 88q2 5 6 8"/>`;
const lake = () => `<path class="k-water" d="M14 40C14 18 46 12 66 18S94 44 86 64 52 92 30 80 14 58 14 40z"/>`
  + `<path class="s-foam" d="M30 34q10-6 20-4M60 44q8 2 12 8M36 64q10 4 18 2"/>`;
const rows = (angle: number) => {
  let out = '';
  for (let i = -4; i < 14; i += 1) out += `M${i * 9} 100L${i * 9 + angle} 0`;
  return `<path class="s-row" d="${out}"/>`;
};
const roads = () => `<path class="s-road" d="M0 30Q30 40 50 34T100 46M50 34Q46 66 58 100M22 100Q30 70 50 66"/>`;

// ---------- Bands ----------
const bandBuilders: Record<BandKind, (seed: number, island: Island) => Band> = {
  peaks: (seed, island) => ({
    kind: 'peaks',
    ground: `<path class="k-far" d="M0 100V62L8 52 16 58 26 40 34 50 44 36 56 52 66 44 78 56 88 42 100 54V100z"/>`
      + `<path class="k-mid" d="M0 100V78Q10 66 22 72T44 68 70 74 100 66V100z"/>`,
    // The volcano stands on the far ridge, low enough to stay clear of the island's name above it.
    props: prop('volcano', island === 'visayas' ? 22 : 80, 84, island === 'luzon' ? .85 : .75)
      + edges(seed, 10, ['pine', 'pine', 'tree'], [.7, 1.1], 72, 92),
    birds: true,
  }),
  terraces: (seed) => ({ kind: 'terraces', ground: terraces(), props: edges(seed, 12, ['rice', 'rice', 'kubo', 'tree']) + prop('carabao', 14, 58, 1, undefined, true) }),
  hills: (seed) => {
    const next = random(seed);
    let hills = '';
    for (let i = 0; i < 26; i += 1) hills += prop('hill', next() * 100, 6 + (i / 26) * 92, .8 + next() * .9);
    return { kind: 'hills', ground: blobs(seed, 10, 'k-patch'), props: hills };
  },
  fields: (seed, island) => ({
    kind: 'fields',
    ground: rows(island === 'mindanao' ? -24 : 24),
    props: edges(seed, 14, island === 'visayas' ? ['cane', 'cane', 'kubo'] : ['rice', 'rice', 'kubo', 'carabao']),
  }),
  forest: (seed) => ({ kind: 'forest', ground: blobs(seed, 18, 'k-shade'), props: edges(seed, 22, ['tree', 'tree', 'pine', 'bush'], [.9, 1.5]), birds: true }),
  river: (seed) => ({ kind: 'river', ground: river(), props: edges(seed, 12, ['tree', 'bush', 'palm', 'rock']) + prop('boat', 40, 22, .8, 'bob') }),
  lake: (seed) => ({ kind: 'lake', ground: lake(), props: edges(seed, 12, ['tree', 'bush', 'palm', 'kubo']) + prop('boat', 30, 46, .8, 'bob') + prop('boat', 62, 70, .7, 'bob', true) }),
  town: (seed) => ({ kind: 'town', ground: roads(), props: edges(seed, 14, ['kubo', 'kubo', 'palm', 'tree', 'bush']) + prop('tower', 88, 44, 1.2) }),
  beach: (seed) => ({
    kind: 'beach',
    ground: `<path class="k-sand" d="M0 100V58Q20 50 40 56T80 52 100 56V100z"/>`,
    props: edges(seed, 12, ['palm', 'palm', 'rock', 'bush'], [.9, 1.4], 30, 94),
  }),
};

// Top to bottom, the land each island's trail walks through.
const routes: Record<Island, BandKind[]> = {
  luzon: ['peaks', 'terraces', 'forest', 'river', 'town', 'beach'],
  visayas: ['peaks', 'hills', 'fields', 'forest', 'town', 'beach'],
  mindanao: ['peaks', 'forest', 'lake', 'fields', 'town', 'beach'],
};
const seeds: Record<Island, number> = { luzon: 11, visayas: 23, mindanao: 37 };

export const journeyLand = (island: Island): Band[] => routes[island].map((kind, index) => bandBuilders[kind](seeds[island] * 100 + index, island));
