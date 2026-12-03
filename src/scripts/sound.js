// Sound effects and ambience, synthesized with the Web Audio API.
// No audio files are needed: every sound is built from oscillators and noise.
// Browsers only allow sound after the visitor interacts with the page, so the
// context is created lazily and resumed on the first pointer or key press.

const root = document.documentElement;
const storageKey = 'folklore-sound';
let context;
let master;
let sfxBus;
let ambientBus;
let noiseBuffer;
let enabled = readEnabled();
let ambient;
let ambientMode;
let duck = 1;
const listeners = new Set();

function readEnabled() {
  try { return localStorage.getItem(storageKey) !== 'off'; } catch { return true; }
}

export const soundEnabled = () => enabled;
export const onSoundChange = (callback) => { listeners.add(callback); return () => listeners.delete(callback); };

export function setSoundEnabled(value) {
  enabled = value;
  try { localStorage.setItem(storageKey, value ? 'on' : 'off'); } catch { /* Preference lasts for this visit. */ }
  if (master) master.gain.setTargetAtTime(value ? 1 : 0, context.currentTime, .08);
  if (value) syncAmbient();
  listeners.forEach((callback) => callback(value));
}

function ensureContext() {
  if (context) return context;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return undefined;
  context = new Context();
  master = context.createGain();
  master.gain.value = enabled ? 1 : 0;
  master.connect(context.destination);
  sfxBus = context.createGain();
  sfxBus.gain.value = .55;
  sfxBus.connect(master);
  ambientBus = context.createGain();
  ambientBus.gain.value = 0;
  ambientBus.connect(master);
  const length = context.sampleRate * 2;
  noiseBuffer = context.createBuffer(1, length, context.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  return context;
}

export function unlockSound() {
  const ctx = ensureContext();
  if (ctx?.state === 'suspended') ctx.resume().then(syncAmbient, () => {});
  else syncAmbient();
}

const ready = () => enabled && context && context.state === 'running';

function noise(duration, { type = 'bandpass', frequency = 1200, q = 1, gain = .3, attack = .01, release, to, destination = sfxBus, when = 0 } = {}) {
  const t = context.currentTime + when;
  const source = context.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true; // The buffer is 2 s; longer sounds keep going.
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(frequency, t);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, t + duration);
  filter.Q.value = q;
  const amp = context.createGain();
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + attack);
  amp.gain.exponentialRampToValueAtTime(.0001, t + (release ?? duration));
  source.connect(filter).connect(amp).connect(destination);
  source.start(t, Math.random());
  source.stop(t + duration + .1);
}

function tone(frequency, duration, { type = 'sine', gain = .2, attack = .01, when = 0, glide, destination = sfxBus, vibrato = 0 } = {}) {
  const t = context.currentTime + when;
  const osc = context.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, t);
  if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t + duration);
  const amp = context.createGain();
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + attack);
  amp.gain.exponentialRampToValueAtTime(.0001, t + duration);
  if (vibrato) {
    const lfo = context.createOscillator();
    const depth = context.createGain();
    lfo.frequency.value = 5.2;
    depth.gain.value = vibrato;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + duration + .05);
  }
  osc.connect(amp).connect(destination);
  osc.start(t);
  osc.stop(t + duration + .05);
}

// A knobbed gong (kulintang): a few inharmonic partials with a fast metallic decay.
function gong(frequency, when = 0, gain = .16) {
  [[1, 1, 1.6], [2.02, .35, .7], [2.95, .18, .45], [4.1, .08, .3]].forEach(([ratio, level, decay]) =>
    tone(frequency * ratio, decay, { gain: gain * level, when, attack: .004 }));
}

// A bamboo nose flute (kalaleng): breathy triangle tone with gentle vibrato.
function flute(frequency, duration, when = 0, gain = .1) {
  tone(frequency, duration, { type: 'triangle', gain, attack: .09, when, vibrato: frequency * .012 });
  noise(duration * .8, { frequency: frequency * 2, q: 6, gain: gain * .35, attack: .08, when });
}

// A conch shell horn (budyong): low, buzzy, swelling note.
function conch(frequency, duration, when = 0, gain = .09) {
  const t = context.currentTime + when;
  const osc = context.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(frequency * .94, t);
  osc.frequency.linearRampToValueAtTime(frequency, t + .25);
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(380, t);
  filter.frequency.linearRampToValueAtTime(900, t + duration * .5);
  filter.Q.value = 3;
  const amp = context.createGain();
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + .3);
  amp.gain.setTargetAtTime(.0001, t + duration * .6, duration * .18);
  osc.connect(filter).connect(amp).connect(sfxBus);
  osc.start(t);
  osc.stop(t + duration + .4);
}

const islandSounds = {
  // Luzon: a Cordillera-style bamboo flute phrase, like wind in the rice terraces.
  luzon: (big) => {
    const notes = big ? [587, 659, 784, 880, 784] : [659, 784];
    notes.forEach((note, i) => flute(note, big ? .5 : .42, i * (big ? .17 : .14)));
    noise(big ? 1.4 : .7, { type: 'lowpass', frequency: 500, gain: .05, attack: .3 });
  },
  // Visayas: a budyong conch call over a rolling wave.
  visayas: (big) => {
    conch(big ? 196 : 220, big ? 1.5 : .8);
    noise(big ? 1.8 : 1.1, { type: 'lowpass', frequency: 300, to: 1400, gain: .12, attack: .5 });
  },
  // Mindanao: a quick kulintang gong pattern.
  mindanao: (big) => {
    const pattern = big ? [523, 587, 523, 698, 784, 698, 523] : [523, 698, 587];
    pattern.forEach((note, i) => gong(note, i * (big ? .12 : .11)));
    if (big) gong(131, .1, .12);
  },
};

export const sfx = {
  islandHover(island) { if (ready()) islandSounds[island]?.(false); },
  islandEnter(island) {
    if (!ready()) return;
    islandSounds[island]?.(true);
    noise(1.1, { frequency: 300, to: 2600, q: .7, gain: .14, attack: .45, release: 1.1 });
  },
  ignite() {
    if (!ready()) return;
    noise(.5, { frequency: 400, to: 2000, q: .8, gain: .18, attack: .04 });
    tone(196, 1.1, { type: 'triangle', gain: .07, attack: .2, when: .1 });
    [784, 988, 1175].forEach((note, i) => tone(note, .6, { gain: .05, when: .2 + i * .08 }));
  },
  extinguish() {
    if (!ready()) return;
    noise(.35, { type: 'lowpass', frequency: 1600, to: 200, gain: .16, attack: .01 });
    [1175, 988, 784].forEach((note, i) => tone(note, .5, { gain: .035, when: .25 + i * .09 }));
  },
  pageTurn() {
    if (!ready()) return;
    noise(.32, { frequency: 2400, to: 900, q: .6, gain: .1, attack: .05 });
    noise(.16, { type: 'highpass', frequency: 3500, gain: .05, when: .2 });
  },
  pop() { if (ready()) tone(660, .16, { type: 'triangle', gain: .07, glide: 990 }); },
  tick() { if (ready()) tone(1400, .05, { type: 'square', gain: .015 }); },
  chime() {
    if (!ready()) return;
    [784, 1047, 1319].forEach((note, i) => tone(note, .7, { gain: .06, when: i * .09 }));
  },
  correct() {
    if (!ready()) return;
    [523, 659, 784, 1047].forEach((note, i) => tone(note, .45, { type: 'triangle', gain: .08, when: i * .07 }));
  },
  incorrect() {
    if (!ready()) return;
    tone(311, .25, { type: 'triangle', gain: .07 });
    tone(262, .35, { type: 'triangle', gain: .07, when: .14 });
  },
  // Sulo calling "I'm here!": two bright little bells, high then higher.
  hereIAm() {
    if (!ready()) return;
    gong(1047, 0, .07);
    gong(1319, .13, .07);
    noise(.25, { type: 'highpass', frequency: 5000, gain: .025, when: .05 });
  },
  // A soft wooden pluck for each About card, one note per card, rising.
  card(index = 0) {
    if (!ready()) return;
    const note = [523, 659, 784][index] ?? 523;
    tone(note, .35, { type: 'triangle', gain: .035, attack: .015 });
    tone(note * 2, .18, { gain: .012, attack: .01 });
  },
  whoosh() { if (ready()) noise(.9, { frequency: 250, to: 3000, q: .6, gain: .14, attack: .35, release: .9 }); },
  // A soft gust: low air that swells and fades, with a little leaf rustle on top.
  wind(strong = false) {
    if (!ready()) return;
    const gain = strong ? .05 : .035;
    noise(3, { frequency: 320, to: 760, q: .5, gain, attack: 1.1, release: 3 });
    noise(1.6, { type: 'highpass', frequency: 4200, gain: gain * .3, attack: .5, release: 1.6, when: .5 });
  },
};

// Ambient beds: crickets and soft waves at night, birds and breeze by day.
function stopAmbient() {
  if (!ambient) return;
  const { nodes, timers } = ambient;
  timers.forEach(clearTimeout);
  const t = context.currentTime;
  nodes.forEach((node) => { try { node.stop(t + .8); } catch { /* Already stopped. */ } });
  ambient = undefined;
}

function waves(nodes) {
  const source = context.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const swell = context.createGain();
  swell.gain.value = .05;
  const lfo = context.createOscillator();
  lfo.frequency.value = .11;
  const depth = context.createGain();
  depth.gain.value = .04;
  lfo.connect(depth).connect(swell.gain);
  source.connect(filter).connect(swell).connect(ambientBus);
  source.start();
  lfo.start();
  nodes.push(source, lfo);
}

function startAmbient(mode) {
  stopAmbient();
  const nodes = [];
  const timers = [];
  ambient = { nodes, timers };
  waves(nodes);
  const schedule = (fn, min, max) => {
    const run = () => {
      if (!ambient || ambient.timers !== timers) return;
      if (context.state === 'running') fn();
      timers.push(setTimeout(run, min + Math.random() * (max - min)));
    };
    timers.push(setTimeout(run, Math.random() * min));
  };
  if (mode === 'night') {
    // Crickets: short bursts of a high tone, pulsed quickly.
    schedule(() => {
      const base = 4200 + Math.random() * 700;
      const pulses = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < pulses; i += 1) tone(base, .045, { gain: .012, when: i * .065, destination: ambientBus, attack: .005 });
    }, 700, 2100);
    schedule(() => tone(1900 + Math.random() * 200, .9, { gain: .006, destination: ambientBus, attack: .3, vibrato: 40 }), 5000, 11000);
  } else {
    // Birds: quick upward and downward chirps.
    schedule(() => {
      const start = 2200 + Math.random() * 1500;
      const count = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i += 1) {
        tone(start, .09, { gain: .02, glide: start * (Math.random() > .5 ? 1.45 : .7), when: i * .13, destination: ambientBus, attack: .008 });
      }
    }, 1800, 5200);
    schedule(() => noise(2.6, { type: 'bandpass', frequency: 600, to: 900, q: .4, gain: .03, attack: 1.1, release: 2.6, destination: ambientBus }), 6000, 12000);
  }
}

function syncAmbient() {
  if (!context || context.state !== 'running') return;
  const mode = root.dataset.theme === 'light' ? 'day' : 'night';
  if (mode !== ambientMode || !ambient) {
    ambientMode = mode;
    startAmbient(mode);
  }
  ambientBus.gain.setTargetAtTime(enabled && !document.hidden ? .9 * duck : 0, context.currentTime, .6);
}

export function setAmbientDuck(value) {
  duck = value;
  syncAmbient();
}

export function refreshAmbient() { syncAmbient(); }

document.addEventListener('visibilitychange', () => {
  if (!context) return;
  if (document.hidden) context.suspend();
  else context.resume().then(syncAmbient, () => {});
});

for (const type of ['pointerdown', 'keydown', 'touchend']) {
  addEventListener(type, unlockSound, { capture: true, passive: true });
}
addEventListener('folklore:theme', syncAmbient);
