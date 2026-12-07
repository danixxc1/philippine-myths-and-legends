// Island journey: scroll progress drives the scenery, the glowing trail,
// Sulo walking down the path, the chapter mood, and the side navigation.
import { navigate } from 'astro:transitions/client';
import { sfx } from './sound.js';
import { warmPage, warmTrip } from './warm.js';

const root = document.documentElement;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motionQuery.matches || root.classList.contains('reading-motion');
const clamp = (value) => Math.max(0, Math.min(1, value));
const ease = (value) => 1 - (1 - value) ** 3;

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
    // The trail ends at the shore, where the sea begins, so Sulo stops on the beach just above the waves.
    if (end) {
      const bottom = `${Math.max(0, journey.offsetHeight - end.offsetTop + 64)}px`;
      if (bottom !== last.bottom) { last.bottom = bottom; path.style.bottom = bottom; }
    }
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

  // Elements that follow scroll progress. Writing --p on each of them (not on
  // .journey) keeps every scroll frame from restyling the whole page.
  const drifters = Array.from(journey.querySelectorAll('.journey-backdrop img, .journey-backdrop .day-landscape, .journey-hills'));
  const drift = journey.querySelector('[data-drift]');
  const trailTarget = trail;
  const last = { p: '', trail: '', stop: '', sulo: '', drift: '', bottom: '' };
  const end = journey.querySelector('.journey-end');
  // Pop-up scenes fold up from the page as they scroll into view.
  const plates = Array.from(journey.querySelectorAll('[data-plate]'), (plate) => ({
    plate,
    fold: plate.querySelector('.plate-fold'),
    layers: Array.from(plate.querySelectorAll('[data-depth]'), (layer) => [layer, Number(layer.dataset.depth)]),
    key: '',
  }));
  const sceneState = new Map();

  const update = () => {
    frame = 0;
    // 1. Read every size first. Reading after a write forces the browser to
    //    lay the page out again in the middle of the frame.
    const viewport = root.clientHeight;
    const scrolled = scrollY;
    const box = journey.getBoundingClientRect();
    const progress = clamp(-box.top / Math.max(1, box.height - viewport));
    let current = 'overview';
    for (const [name, element] of sections) {
      if (element.getBoundingClientRect().top < viewport * .55) current = name;
    }
    let reach;
    if (path && trail) {
      const rect = path.getBoundingClientRect();
      reach = clamp((viewport * .6 - rect.top) / Math.max(1, rect.height));
    }
    const still = reduceMotion();
    const sceneValues = [];
    if (!still) {
      for (const scene of scenes) {
        const rect = scene.getBoundingClientRect();
        if (rect.top > viewport || rect.bottom < 0) continue;
        sceneValues.push([
          scene,
          clamp((viewport * .94 - rect.top) / (viewport * .43)).toFixed(3),
          clamp((viewport * .49 - rect.bottom) / (viewport * .38)).toFixed(3),
        ]);
      }
    }

    const plateValues = [];
    for (const entry of plates) {
      const rect = entry.plate.getBoundingClientRect();
      if (rect.top > viewport * 1.2 || rect.bottom < -viewport * .2) {
        if (entry.key !== 'away') plateValues.push([entry, rect.top > 0 ? -.05 : 1.05]);
        continue;
      }
      // 0 when the scene's top reaches the bottom of the screen, 1 when its bottom leaves the top.
      plateValues.push([entry, (viewport - rect.top) / Math.max(1, viewport + rect.height)]);
    }

    // 2. Then write, and only what changed.
    const p = still ? '0' : progress.toFixed(4);
    // The mist drifts at a third of the scroll speed and wraps every screen height.
    const driftY = still ? '0' : (-((scrolled / 3) % viewport)).toFixed(1);
    if (drift && driftY !== last.drift) {
      last.drift = driftY;
      drift.style.transform = `translate3d(0, ${driftY}px, 0)`;
    }
    if (p !== last.p) {
      last.p = p;
      for (const element of drifters) element.style.setProperty('--p', p);
    }
    if (current !== chapter) {
      chapter = current;
      journey.dataset.chapter = current;
      if (current !== 'overview') sfx.chime();
    }
    const navStop = current === 'end' ? 'legends' : current;
    if (navStop !== last.stop) {
      last.stop = navStop;
      for (const [name, link] of stops) {
        if (name === navStop) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      }
    }
    if (reach !== undefined) {
      const value = reach.toFixed(4);
      if (value !== last.trail) {
        last.trail = value;
        trailTarget.style.setProperty('--trail', value);
        if (sulo && pathLength) {
          const point = trail.getPointAtLength(reach * pathLength);
          const ahead = trail.getPointAtLength(Math.min(pathLength, reach * pathLength + 4));
          const angle = Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180 / Math.PI - 90;
          sulo.style.transform = `translate(${point.x}px, ${point.y}px) rotate(${Math.max(-25, Math.min(25, angle))}deg)`;
        }
      }
    }
    for (const [entry, t] of plateValues) {
      let key;
      if (still) {
        key = 'on';
        if (key !== entry.key) {
          entry.plate.dataset.state = key;
          entry.fold.style.transform = '';
          entry.fold.style.opacity = '';
          for (const [layer] of entry.layers) layer.style.transform = '';
        }
      } else {
        const local = Math.max(-.05, Math.min(1.05, t));
        key = local.toFixed(3);
        if (key !== entry.key) {
          // Fold up while it rises into view, stand, then fold back down as it leaves.
          const rise = ease(clamp((local - .04) / .34));
          const fall = clamp((local - .86) / .14) ** 2;
          entry.plate.dataset.state = rise > 0 && fall < 1 ? 'on' : 'off';
          entry.fold.style.transform = `rotateX(${(88 * (1 - rise) + 88 * fall).toFixed(1)}deg)`;
          entry.fold.style.opacity = (clamp(rise * 2) * (1 - fall)).toFixed(3);
          for (const [layer, depth] of entry.layers) layer.style.transform = `translate3d(${((.5 - local) * depth).toFixed(1)}px, 0, ${depth}px)`;
        }
      }
      entry.key = t <= -.05 || t >= 1.05 ? 'away' : key;
    }
    // Story scenes glide in from their bank of the river and drift away after.
    for (const [scene, arrival, departure] of sceneValues) {
      const key = `${arrival}|${departure}`;
      if (sceneState.get(scene) === key) continue;
      sceneState.set(scene, key);
      scene.style.setProperty('--scene-arrival', arrival);
      scene.style.setProperty('--scene-departure', departure);
    }
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

  measurePath();
  if (path) {
    const observer = new ResizeObserver(() => { measurePath(); last.trail = ''; schedule(); });
    observer.observe(path);
    observer.observe(journey);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
  addEventListener('scroll', schedule, { passive: true, signal });
  addEventListener('resize', schedule, { signal });
  addEventListener('pageshow', schedule, { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true });
  update();

  // The map tab pulls out further, then the island page fades into the map.
  const tab = document.querySelector('[data-map-flip]');
  if (tab) {
    tab.addEventListener('pointerenter', () => warmPage(tab.href), { signal });
    tab.addEventListener('focus', () => warmPage(tab.href), { signal });
    tab.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      sfx.pageTurn();
      if (reduceMotion()) return;
      event.preventDefault();
      tab.dataset.pulled = '';
      // The fade class rides into the new page, which runs the view transition.
      const carry = (swap) => swap.newDocument.documentElement.classList.add('map-fade');
      document.addEventListener('astro:before-swap', carry, { once: true });
      document.addEventListener('astro:after-swap', () => setTimeout(() => root.classList.remove('map-fade'), 900), { once: true });
      const from = location.href;
      setTimeout(() => navigate(tab.getAttribute('href')).catch(() => location.assign(tab.href)), 260);
      // Safety net: if the soft move stalls, load the map the plain way.
      setTimeout(() => { if (location.href === from && tab.isConnected) location.assign(tab.href); }, 3000);
    }, { signal });
  }

  // Traveling to another island closes the mist first.
  for (const link of journey.querySelectorAll('[data-travel]')) {
    link.addEventListener('pointerenter', () => warmPage(link.href), { signal });
    link.addEventListener('focus', () => warmPage(link.href), { signal });
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      sfx.islandEnter(link.dataset.travel);
      const mist = document.querySelector('[data-mist]');
      if (reduceMotion() || !mist) return;
      event.preventDefault();
      warmTrip(link.href);
      mist.dataset.state = 'closing';
      setTimeout(() => {
        mist.dataset.state = 'closed';
        try { sessionStorage.setItem('folklore-arrival', link.dataset.travel); } catch { /* Optional. */ }
        navigate(link.getAttribute('href')).catch(() => location.assign(link.href));
      }, 760);
    }, { signal });
  }
}
