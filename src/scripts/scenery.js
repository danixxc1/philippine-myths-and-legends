// Home hero wind: now and then a gust moves the lantern and palm leaves, with a
// soft wind sound. Gusts rest while the hero is off screen, while the tab is
// hidden, and always with reduced motion.
import { sfx } from './sound.js';

const root = document.documentElement;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => motionQuery.matches || root.classList.contains('reading-motion');

export function mountScenery(signal) {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  let timer = 0;
  let calm = 0;

  const gust = () => {
    timer = setTimeout(gust, 9000 + Math.random() * 9000);
    if (still() || document.hidden || hero.dataset.offscreen === 'true' || hero.dataset.gust) return;
    const strong = Math.random() < .35;
    hero.dataset.gust = strong ? '2' : '1';
    sfx.wind(strong);
    calm = setTimeout(() => { delete hero.dataset.gust; }, 3500);
  };
  // The first gust comes soon, so visitors see the scenery is alive.
  timer = setTimeout(gust, 2500 + Math.random() * 2000);
  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    clearTimeout(calm);
    delete hero.dataset.gust;
  }, { once: true });
}
