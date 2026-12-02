// Island journey: scroll progress drives the scenery, the glowing trail,
// Sulo walking down the path, the chapter mood, and the side navigation.
import { navigate } from 'astro:transitions/client';
import { sfx } from './sound.js';

const root = document.documentElement;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motionQuery.matches || root.classList.contains('reading-motion');
const clamp = (value) => Math.max(0, Math.min(1, value));

export function mountJourney(signal) {
  const journey = document.querySelector('[data-journey]');
  if (!journey) return;
  const path = journey.querySelector('.journey-path');
  const trail = journey.querySelector('[data-trail] .trail-glow');
  const sulo = journey.querySelector('[data-trail-sulo]');
  const stops = new Map(Array.from(journey.querySelectorAll('[data-stop]'), (link) => [link.dataset.stop, link]));
  const sections = [
    ['overview', journey.querySelector('#overview')],
    ['overview', journey.querySelector('#island-intro')],
    ...Array.from(journey.querySelectorAll('[data-chapter-section]'), (section) => [section.dataset.chapterSection, section]),
    ['end', journey.querySelector('.journey-end')],
  ].filter(([, element]) => element);
  const scenes = Array.from(journey.querySelectorAll('.story-scene[data-scene]'));
  let frame = 0;
  let chapter = journey.dataset.chapter;
  let pathLength = 0;

  // Draw a winding path that fits the trail box, one bend every ~520px.
  const measurePath = () => {
    if (!path || !trail) return;
    const svg = trail.ownerSVGElement;
    const width = path.clientWidth;
    const height = path.clientHeight;
    if (!width || !height) return;
    const bends = Math.max(2, Math.round(height / 520));
    const step = height / bends;
    const mid = width / 2;
    const swing = width * .36;
    let d = `M${mid} 0`;
    for (let i = 0; i < bends; i += 1) {
      const side = i % 2 ? -1 : 1;
      const y0 = i * step;
      d += ` C${mid + side * swing} ${y0 + step * .3}, ${mid + side * swing} ${y0 + step * .7}, ${mid} ${y0 + step}`;
    }
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    for (const line of svg.querySelectorAll('path')) line.setAttribute('d', d);
    pathLength = trail.getTotalLength();
  };

  const update = () => {
    frame = 0;
    const viewport = root.clientHeight;
    const box = journey.getBoundingClientRect();
    const progress = clamp(-box.top / Math.max(1, box.height - viewport));
    journey.style.setProperty('--p', progress.toFixed(4));

    // Which chapter fills the middle of the screen?
    let current = 'overview';
    for (const [name, element] of sections) {
      if (element.getBoundingClientRect().top < viewport * .55) current = name;
    }
    if (current !== chapter) {
      chapter = current;
      journey.dataset.chapter = current;
      if (current !== 'overview') sfx.chime();
    }
    const navStop = current === 'end' ? 'legends' : current;
    for (const [name, link] of stops) {
      if (name === navStop) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }

    // The trail lights up to a point just below the middle of the screen.
    if (path && trail) {
      const rect = path.getBoundingClientRect();
      const reach = clamp((viewport * .6 - rect.top) / Math.max(1, rect.height));
      journey.style.setProperty('--trail', reach.toFixed(4));
      if (sulo && pathLength) {
        const point = trail.getPointAtLength(reach * pathLength);
        const ahead = trail.getPointAtLength(Math.min(pathLength, reach * pathLength + 4));
        const angle = Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180 / Math.PI - 90;
        sulo.style.setProperty('--sulo-x', `${point.x}px`);
        sulo.style.setProperty('--sulo-y', `${point.y}px`);
        sulo.style.setProperty('--sulo-r', `${Math.max(-25, Math.min(25, angle))}deg`);
      }
    }

    if (reduceMotion()) return;
    // Story scenes glide in from their bank of the river and drift away after.
    for (const scene of scenes) {
      const rect = scene.getBoundingClientRect();
      if (rect.top > viewport || rect.bottom < 0) continue;
      const arrival = clamp((viewport * .94 - rect.top) / (viewport * .43));
      const departure = clamp((viewport * .49 - rect.bottom) / (viewport * .38));
      scene.style.setProperty('--scene-arrival', arrival);
      scene.style.setProperty('--scene-departure', departure);
    }
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

  measurePath();
  if (path) {
    const observer = new ResizeObserver(() => { measurePath(); schedule(); });
    observer.observe(path);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
  addEventListener('scroll', schedule, { passive: true, signal });
  addEventListener('resize', schedule, { signal });
  addEventListener('pageshow', schedule, { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true });
  update();

  // Traveling to another island closes the mist first.
  for (const link of journey.querySelectorAll('[data-travel]')) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      sfx.islandEnter(link.dataset.travel);
      const mist = document.querySelector('[data-mist]');
      if (reduceMotion() || !mist) return;
      event.preventDefault();
      mist.dataset.state = 'closing';
      setTimeout(() => {
        mist.dataset.state = 'closed';
        try { sessionStorage.setItem('folklore-arrival', link.dataset.travel); } catch { /* Optional. */ }
        navigate(link.getAttribute('href')).catch(() => location.assign(link.href));
      }, 760);
    }, { signal });
  }
}
