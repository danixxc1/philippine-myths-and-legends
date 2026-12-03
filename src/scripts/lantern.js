// Sulo the lantern: swings with the cursor, follows it with its eyes,
// and switches the site between day (lantern out) and night (lantern lit).
import { sfx } from './sound.js';

const root = document.documentElement;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motionQuery.matches || root.classList.contains('reading-motion');
let theme = root.dataset.theme === 'light' ? 'light' : 'dark';
let shifting = false;

export const currentTheme = () => theme;

// Carry the theme into the next page before it is shown, so it never flashes.
document.addEventListener('astro:before-swap', (event) => {
  event.newDocument.documentElement.dataset.theme = theme;
  event.newDocument.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f7efdb' : '#102b29');
});

function applyTheme(next) {
  theme = next;
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f7efdb' : '#102b29');
  try { localStorage.setItem('folklore-theme', theme); } catch { /* Theme still works for this visit. */ }
  syncButton();
  dispatchEvent(new CustomEvent('folklore:theme', { detail: theme }));
}

function syncButton() {
  const button = document.querySelector('[data-sulo]');
  if (!button) return;
  const label = theme === 'light' ? button.dataset.dark : button.dataset.light;
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-pressed', String(theme === 'dark'));
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function shiftTheme(next, button) {
  if (shifting || next === theme) return;
  const veil = document.querySelector('[data-sky-veil]');
  if (reduceMotion() || !document.startViewTransition || !veil) {
    applyTheme(next);
    return;
  }
  shifting = true;
  const rect = button.getBoundingClientRect();
  root.style.setProperty('--sky-x', `${rect.left + rect.width / 2}px`);
  root.style.setProperty('--sky-y', `${rect.top + rect.height * .7}px`);
  // First the sky turns: dusk when the lantern is lit, dawn when it goes out.
  veil.dataset.phase = next === 'dark' ? 'dusk' : 'dawn';
  button.dataset.shifting = next === 'dark' ? 'lighting' : 'dousing';
  await wait(560);
  root.classList.add('theme-shift', `to-${next}`);
  try {
    const transition = document.startViewTransition(() => {
      applyTheme(next);
      veil.dataset.phase = `${veil.dataset.phase}-out`;
    });
    await transition.finished;
  } catch {
    applyTheme(next);
  } finally {
    root.classList.remove('theme-shift', 'to-dark', 'to-light');
    delete button.dataset.shifting;
    await wait(250);
    delete veil.dataset.phase;
    shifting = false;
  }
}

export function mountLantern(signal) {
  // Page swaps replace the <html> attributes, so restore the saved theme.
  let stored;
  try { stored = localStorage.getItem('folklore-theme'); } catch { /* Optional. */ }
  const saved = stored === 'light' ? 'light' : stored === 'dark' ? 'dark' : root.dataset.theme === 'light' ? 'light' : 'dark';
  if (root.dataset.theme !== saved) applyTheme(saved);
  else theme = saved;
  const button = document.querySelector('[data-sulo]');
  if (!button) return;
  const swing = button.querySelector('[data-sulo-swing]');
  const face = button.querySelector('[data-sulo-face]');
  syncButton();
  button.hidden = false;

  // A damped pendulum, nudged by nearby cursor movement.
  let angle = 0;
  let velocity = 0;
  let frame = 0;
  let lastX;
  let lastTime = 0;
  const step = () => {
    velocity += -angle * .045;
    velocity *= .94;
    angle += velocity;
    swing.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    if (Math.abs(angle) > .05 || Math.abs(velocity) > .05) frame = requestAnimationFrame(step);
    else {
      angle = 0;
      velocity = 0;
      swing.style.transform = '';
      frame = 0;
    }
  };
  const nudge = (force) => {
    if (reduceMotion()) return;
    velocity = Math.max(-6, Math.min(6, velocity + force));
    if (!frame) frame = requestAnimationFrame(step);
  };

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const rect = button.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    const distance = Math.hypot(dx, dy);
    // Eyes look toward the cursor.
    const reach = Math.min(1, distance / 160);
    face.style.setProperty('--look-x', `${(dx / (distance || 1)) * reach * .9}px`);
    face.style.setProperty('--look-y', `${(dy / (distance || 1)) * reach * .7}px`);
    const now = performance.now();
    if (lastX !== undefined && distance < 130 && now - lastTime < 80) {
      const speed = (event.clientX - lastX) / Math.max(8, now - lastTime);
      nudge(speed * (1 - distance / 130) * 1.6);
    }
    lastX = event.clientX;
    lastTime = now;
  }, { signal, passive: true });

  button.addEventListener('pointerenter', () => {
    nudge(Math.random() > .5 ? 1.8 : -1.8);
    sfx.tick();
  }, { signal });
  button.addEventListener('click', () => {
    nudge(theme === 'dark' ? -3.5 : 3.5);
    const next = theme === 'dark' ? 'light' : 'dark';
    if (next === 'dark') sfx.ignite(); else sfx.extinguish();
    shiftTheme(next, button);
    try { localStorage.setItem('folklore-sulo-met', 'true'); } catch { /* Optional. */ }
    button.classList.add('sulo-met');
  }, { signal });

  // The big Sulo in the About section calls the header Sulo: "I'm here!"
  let shakeTimer = 0;
  addEventListener('folklore:sulo-call', () => {
    sfx.hereIAm();
    nudge(Math.random() > .5 ? 4 : -4);
    button.dataset.calling = reduceMotion() ? 'still' : 'shake';
    clearTimeout(shakeTimer);
    shakeTimer = setTimeout(() => delete button.dataset.calling, 1400);
  }, { signal });

  // First-time visitors get a small "Tap me!" hint.
  let met = false;
  try { met = localStorage.getItem('folklore-sulo-met') === 'true'; } catch { /* Optional. */ }
  button.classList.toggle('sulo-met', met);
  if (!met) setTimeout(() => nudge(2.5), 1400);

  signal.addEventListener('abort', () => { cancelAnimationFrame(frame); clearTimeout(shakeTimer); }, { once: true });
}
