// Background music dock. The small "Music" pill morphs into the full player
// on hover, focus, or tap. Music starts off, so it never talks over a screen
// reader or startles a sound-sensitive child. It plays only after the visitor
// presses play, and that choice is remembered.
import { setAmbientDuck, setSoundEnabled, soundEnabled } from './sound.js';

const preferenceKey = 'folklore-music';
const introKey = 'folklore-music-intro';
let audio;
let panel;
let menu;
let tracks;
let narration;
let index = 0;
let enabled = readPreference();
let failed = false;
let blocked = false;
let playRequest = 0;
let introShown = false;
let fadeFrame = 0;

function readPreference() {
  try { return localStorage.getItem(preferenceKey) === 'on'; } catch { return false; }
}
function savePreference() {
  try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch { /* Preference lasts for this visit. */ }
}

function renderMusic() {
  if (!panel) return;
  const button = panel.querySelector('[data-music-toggle]');
  const title = panel.querySelector('[data-music-title]');
  const status = panel.querySelector('[data-music-status]');
  const playing = enabled && !narration && !blocked && !failed;
  const label = enabled ? panel.dataset.pause : panel.dataset.play;
  menu.dataset.enabled = String(enabled);
  menu.dataset.playing = String(playing);
  button.setAttribute('aria-label', label);
  button.title = label;
  const trackTitle = tracks[index].title;
  if (title.textContent !== trackTitle) title.textContent = trackTitle;
  title.title = trackTitle;
  let message = '';
  if (failed) message = panel.dataset.error;
  else if (enabled && narration) message = panel.dataset.waiting;
  else if (enabled && blocked) message = panel.dataset.tapToStart;
  else if (menu.dataset.state === 'intro') message = enabled ? panel.dataset.nowPlaying : panel.dataset.offHint;
  if (status.textContent !== message) status.textContent = message;
  const sfxButton = panel.querySelector('[data-sound-toggle]');
  sfxButton?.setAttribute('aria-pressed', String(soundEnabled()));
}

function fadeTo(target, then) {
  cancelAnimationFrame(fadeFrame);
  const start = audio.volume;
  const began = performance.now();
  const tick = (now) => {
    const progress = Math.min(1, (now - began) / 900);
    audio.volume = start + (target - start) * progress;
    if (progress < 1) fadeFrame = requestAnimationFrame(tick);
    else then?.();
  };
  fadeFrame = requestAnimationFrame(tick);
}

function showIntro() {
  if (introShown || !menu) return;
  introShown = true;
  try {
    if (sessionStorage.getItem(introKey)) return;
    sessionStorage.setItem(introKey, '1');
  } catch { /* Show it anyway. */ }
  // Let first-time visitors see where the music controls live.
  setState('intro');
  setTimeout(() => { if (menu?.dataset.state === 'intro') setState('closed'); }, 4200);
}

function updatePlayback() {
  const request = ++playRequest;
  renderMusic();
  setAmbientDuck(narration ? .25 : enabled && !blocked ? .55 : 1);
  if (!enabled || narration) {
    if (!audio.paused) fadeTo(0, () => { if (request === playRequest) audio.pause(); });
    return;
  }
  if (!audio.getAttribute('src')) audio.src = tracks[index].src;
  if (audio.paused) audio.volume = 0;
  audio.play().then(() => {
    if (request !== playRequest) return;
    blocked = false;
    fadeTo(.42);
    renderMusic();
    showIntro();
  }, (error) => {
    if (request !== playRequest) return;
    if (error.name === 'NotAllowedError') {
      blocked = true;
      renderMusic();
      waitForGesture();
    } else if (error.name !== 'AbortError') musicUnavailable();
  });
}

let gestureArmed = false;
function waitForGesture() {
  if (gestureArmed) return;
  gestureArmed = true;
  const start = (event) => {
    if (event.target instanceof Element && event.target.closest('[data-music-toggle]')) return;
    for (const type of ['pointerdown', 'keydown']) removeEventListener(type, start, true);
    gestureArmed = false;
    if (enabled && blocked) updatePlayback();
  };
  for (const type of ['pointerdown', 'keydown']) addEventListener(type, start, true);
}

function musicUnavailable() {
  enabled = false;
  failed = true;
  renderMusic();
}

function changeTrack(step) {
  index = (index + step + tracks.length) % tracks.length;
  failed = false;
  audio.src = tracks[index].src;
  updatePlayback();
}

let closeTimer;
function setState(state) {
  if (!menu) return;
  clearTimeout(closeTimer);
  menu.dataset.state = state;
  const pill = menu.querySelector('[data-music-pill]');
  pill.setAttribute('aria-expanded', String(state !== 'closed'));
  panel.inert = state === 'closed';
  renderMusic();
}

export function mountMusic(signal) {
  menu = document.querySelector('[data-music-menu]');
  const player = document.querySelector('[data-music-player]');
  const element = document.querySelector('[data-background-music]');
  if (!menu || !player || !element) return;

  panel = player;
  tracks = JSON.parse(panel.dataset.tracks);
  const firstMount = audio !== element;
  if (firstMount) {
    audio = element;
    audio.addEventListener('ended', () => changeTrack(1));
    audio.addEventListener('error', musicUnavailable);
  }
  setState('closed');

  const pill = menu.querySelector('[data-music-pill]');
  const fine = matchMedia('(hover: hover)');
  menu.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && fine.matches) setState('open');
  }, { signal });
  menu.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse' || menu.contains(document.activeElement)) return;
    closeTimer = setTimeout(() => setState('closed'), 320);
  }, { signal });
  pill.addEventListener('click', () => {
    setState(menu.dataset.state === 'closed' ? 'open' : 'closed');
    if (menu.dataset.state === 'open') panel.querySelector('[data-music-toggle]').focus();
  }, { signal });
  menu.addEventListener('focusin', () => setState('open'), { signal });
  menu.addEventListener('focusout', (event) => {
    if (!menu.contains(event.relatedTarget)) setState('closed');
  }, { signal });
  document.addEventListener('pointerdown', (event) => {
    if (menu.dataset.state !== 'closed' && !menu.contains(event.target)) setState('closed');
  }, { signal });
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.dataset.state === 'closed') return;
    event.preventDefault();
    setState('closed');
    pill.focus();
  }, { signal });

  const toggle = panel.querySelector('[data-music-toggle]');
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    if (failed && enabled) audio.load();
    failed = false;
    blocked = false;
    savePreference();
    updatePlayback();
  }, { signal });
  panel.querySelector('[data-music-previous]').addEventListener('click', () => changeTrack(-1), { signal });
  panel.querySelector('[data-music-next]').addEventListener('click', () => changeTrack(1), { signal });
  panel.querySelector('[data-sound-toggle]').addEventListener('click', () => {
    setSoundEnabled(!soundEnabled());
    renderMusic();
  }, { signal });

  for (const reader of document.querySelectorAll('[data-narration]')) {
    reader.addEventListener('play', () => {
      narration = reader;
      updatePlayback();
    }, { signal });
    const resume = () => {
      if (narration !== reader) return;
      narration = undefined;
      updatePlayback();
    };
    for (const event of ['pause', 'ended', 'error']) reader.addEventListener(event, resume, { signal });
  }

  if (narration && !narration.isConnected) {
    narration.pause();
    narration = undefined;
  }
  menu.hidden = false;
  if (firstMount || (enabled && audio.paused)) updatePlayback();
  else renderMusic();
  // With music off, still show first-time visitors where the play button is.
  if (firstMount && !enabled) showIntro();
}
