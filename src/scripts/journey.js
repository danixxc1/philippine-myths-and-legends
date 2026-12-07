// Island journey: scrolling drives the mist, the lit footpath,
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
  let walkTimer = 0;
  // Sulo walks toward the spot that matches the scroll at a steady pace, so on
  // the paths that run sideways (long for little scroll) he doesn't dash.
  let suloAt = -1;
  let suloGoal = 0;
  let suloFrame = 0;

  // Sulo's footpath winds down the page around every word and picture,
  // keeping well clear of them (measurePath plans the whole route at once).
  const land = journey.querySelector('[data-land]');
  const dock = journey.querySelector('[data-dock]');
  let lengthAtY = [];
  const textBox = (element) => {
    // Headings and lines of words: only the words block the path, not the empty width beside them.
    const range = document.createRange();
    range.selectNodeContents(element);
    const rect = range.getBoundingClientRect();
    return rect.width ? rect : element.getBoundingClientRect();
  };
  const obstacles = () => {
    const boxes = [];
    for (const element of journey.querySelectorAll('.journey-hero > *, .chapter-head > *, .trail-empty')) boxes.push(textBox(element));
    for (const element of journey.querySelectorAll('.land-stage, .island-intro-grid > *')) boxes.push(element.getBoundingClientRect());
    // Story rows: their two columns, read from the row (the art slides sideways as it arrives).
    for (const row of scenes) {
      const rect = row.getBoundingClientRect();
      const parts = Array.from(row.children, (child) => child.getBoundingClientRect());
      const top = Math.min(...parts.map((part) => part.top));
      const bottom = Math.max(...parts.map((part) => part.bottom));
      const columns = getComputedStyle(row).gridTemplateColumns.split(' ').map(parseFloat);
      if (columns.length === 2) {
        const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
        boxes.push({ left: rect.left, right: rect.left + columns[0], top, bottom });
        boxes.push({ left: rect.left + columns[0] + gap, right: rect.right, top, bottom });
      } else boxes.push({ left: rect.left, right: rect.right, top, bottom });
    }
    return boxes;
  };
  const measurePath = () => {
    if (!path || !trail) return;
    const box = journey.getBoundingClientRect();
    // The path ends on the dock at the shore; the land ends where the sea begins.
    if (dock) {
      const rect = dock.getBoundingClientRect();
      const bottom = `${Math.round(box.bottom - rect.top - 10)}px`;
      if (bottom !== last.bottom) { last.bottom = bottom; path.style.bottom = bottom; }
    }
    const svg = trail.ownerSVGElement;
    const area = path.getBoundingClientRect();
    const width = area.width;
    const height = area.height;
    if (!width || !height) return;
    const phone = width < 600;
    // hard: the path never comes closer than this to a word or picture.
    // soft: closer than this costs extra, so the path keeps to the middle of gaps.
    const hard = phone ? 10 : 40;
    const soft = phone ? 34 : 150;
    const blocks = obstacles().map((rect) => ({
      left: rect.left - area.left, right: rect.right - area.left,
      top: rect.top - area.top, bottom: rect.bottom - area.top,
    })).filter((block) => block.bottom > -soft && block.top < height + soft);
    // Keep clear of the page edges. On big screens the side stops sit on the
    // left, so the path pays extra to walk near them (but may, if it must).
    const edge = phone ? Math.min(18, width * .04) : 40;
    const navZone = phone ? 0 : 170;
    const step = 40;
    const cell = phone ? 6 : 12;
    const cols = Math.max(2, Math.floor((width - edge * 2) / cell) + 1);
    const xAt = (col) => edge + col * cell;
    const rows = Math.max(1, Math.floor((height - step * 2) / step));
    const endX = dock ? dock.getBoundingClientRect().left + dock.getBoundingClientRect().width / 2 - area.left : width / 2;
    // The path is planned over the whole page at once (a shortest route over a
    // grid): each row picks a spot, and a move sideways runs along a row. Spots
    // near words or pictures cost more, so it turns where the gap is widest
    // and walks down the middle of gaps instead of along an edge.
    const NO = 1e9;
    const costs = [];
    const sums = [];
    let near = [];
    for (let row = 0; row < rows; row += 1) {
      const y = (row + 1) * step;
      if (!row || row % 5 === 0) near = blocks.filter((block) => block.top - soft - step * 5 < y && block.bottom + soft + step * 5 > y);
      const cost = new Float64Array(cols);
      const sum = new Float64Array(cols + 1);
      const wander = width / 2 + Math.sin(y / 620) * width * .18;
      for (let col = 0; col < cols; col += 1) {
        const x = xAt(col);
        let dist = Infinity;
        for (const block of near) {
          const dx = Math.max(block.left - x, 0, x - block.right);
          const dy = Math.max(block.top - y, 0, y - block.bottom);
          dist = Math.min(dist, Math.hypot(dx, dy));
        }
        const close = Math.max(0, (soft - dist) / soft);
        // Too close: allowed only as a last resort, at a cost far above any detour.
        const tooClose = dist < hard ? 400 + (hard - dist) * 40 : 0;
        cost[col] = tooClose + close * close * 8 + Math.abs(x - wander) * .012 + Math.max(0, navZone - x) * .04;
        sum[col + 1] = sum[col] + cost[col];
      }
      costs.push(cost);
      sums.push(sum);
    }
    // A move sideways along a row from one spot to another: each step costs a
    // little, and every spot it crosses must be free.
    const along = (row, a, b) => {
      const low = Math.min(a, b);
      const high = Math.max(a, b);
      const total = sums[row][high + 1] - sums[row][low];
      return total * .25 + (high - low) * cell * .012;
    };
    let best = Float64Array.from({ length: cols }, (_, col) => Math.abs(xAt(col) - width / 2) * .02 + costs[0][col]);
    const from = [];
    for (let row = 1; row < rows; row += 1) {
      const next = new Float64Array(cols).fill(NO);
      const back = new Int32Array(cols);
      for (let to = 0; to < cols; to += 1) {
        const here = costs[row][to];
        for (let at = 0; at < cols; at += 1) {
          const total = best[at] + here + (at === to ? 0 : along(row, at, to));
          if (total < next[to]) { next[to] = total; back[to] = at; }
        }
      }
      from.push(back);
      best = next;
    }
    let col = 0;
    for (let at = 1; at < cols; at += 1) if (best[at] + Math.abs(xAt(at) - endX) * .02 < best[col] + Math.abs(xAt(col) - endX) * .02) col = at;
    const chosen = [col];
    for (let row = rows - 1; row > 0; row -= 1) { col = from[row - 1][col]; chosen.unshift(col); }
    const points = [[xAt(chosen[0]), 0]];
    for (let row = 0; row < rows; row += 1) {
      const y = (row + 1) * step;
      const x = xAt(chosen[row]);
      const before = points[points.length - 1][0];
      // A long move sideways runs along this row (where the planner checked it is free).
      if (row && Math.abs(x - before) > step * .6) points.push([before, y]);
      points.push([x, y]);
    }
    points.push([endX, height]);
    // A smooth curve through the points (Catmull-Rom as cubic Béziers).
    let d = `M${points[0][0].toFixed(1)} 0`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)}, ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    for (const line of svg.querySelectorAll('path')) line.setAttribute('d', d);
    pathLength = trail.getTotalLength();
    // A table from height on the page to distance along the path, so Sulo
    // can find his spot in a scroll frame without searching the curve.
    lengthAtY = [];
    for (let length = 0; length <= pathLength; length += 12) lengthAtY.push([trail.getPointAtLength(length).y, length]);
    lengthAtY.push([height, pathLength]);
  };
  const lengthFor = (y) => {
    let low = 0;
    let high = lengthAtY.length - 1;
    if (high < 0) return 0;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (lengthAtY[mid][0] < y) low = mid + 1; else high = mid;
    }
    return lengthAtY[low][1];
  };

  const drift = journey.querySelector('[data-drift]');
  const trailTarget = trail;
  const last = { trail: '', stop: '', sulo: '', drift: '', bottom: '' };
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
    let current = 'overview';
    for (const [name, element] of sections) {
      if (element.getBoundingClientRect().top < viewport * .55) current = name;
    }
    let reach;
    if (path && trail && pathLength) {
      const rect = path.getBoundingClientRect();
      reach = clamp(lengthFor(viewport * .6 - rect.top) / pathLength);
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
    // The mist drifts at a third of the scroll speed and wraps every screen height.
    const driftY = still ? '0' : (-((scrolled / 3) % viewport)).toFixed(1);
    if (drift && driftY !== last.drift) {
      last.drift = driftY;
      drift.style.transform = `translate3d(0, ${driftY}px, 0)`;
    }
    if (current !== chapter) {
      chapter = current;
      journey.dataset.chapter = current;
    }
    const navStop = current === 'end' ? 'legends' : current;
    if (navStop !== last.stop) {
      last.stop = navStop;
      for (const [name, link] of stops) {
        if (name === navStop) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
      }
    }
    if (reach !== undefined && pathLength) {
      suloGoal = reach * pathLength;
      // First frame, a big jump (a stop link, a resize) or reduced motion: go straight there.
      if (suloAt < 0 || still || Math.abs(suloGoal - suloAt) > viewport * 1.5) placeSulo(suloGoal, still);
      else if (!suloFrame) suloFrame = requestAnimationFrame(walkSulo);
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

  // Put Sulo (and the lit path behind him) at a distance along the path.
  const placeSulo = (length, still) => {
    suloAt = length;
    const value = (length / pathLength).toFixed(4);
    if (value === last.trail) return;
    last.trail = value;
    trailTarget.style.setProperty('--trail', value);
    if (!sulo) return;
    const point = trail.getPointAtLength(length);
    const ahead = trail.getPointAtLength(Math.min(pathLength, length + 6));
    const dx = ahead.x - point.x;
    const lean = Math.max(-12, Math.min(12, dx * 2));
    sulo.style.transform = `translate(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px) rotate(${still ? 0 : lean.toFixed(1)}deg)`;
    const face = dx < -.5 ? 'left' : dx > .5 ? 'right' : sulo.dataset.face;
    if (face && face !== sulo.dataset.face) sulo.dataset.face = face;
  };
  // One step of his walk: ease toward the goal, never faster than a steady stride.
  const walkSulo = () => {
    suloFrame = 0;
    const gap = suloGoal - suloAt;
    if (Math.abs(gap) < .5) {
      placeSulo(suloGoal, false);
      clearTimeout(walkTimer);
      walkTimer = setTimeout(() => delete sulo?.dataset.walking, 160);
      return;
    }
    // Closes most of the gap each frame so he keeps up with the scroll; the cap
    // only stops a blink-fast dash on long sideways stretches.
    const stride = Math.sign(gap) * Math.min(Math.abs(gap), Math.max(Math.abs(gap) * .35, 2), 48);
    placeSulo(suloAt + stride, false);
    if (sulo && !('walking' in sulo.dataset)) sulo.dataset.walking = '';
    suloFrame = requestAnimationFrame(walkSulo);
  };

  measurePath();
  if (path) {
    const observer = new ResizeObserver(() => { measurePath(); last.trail = ''; suloAt = -1; schedule(); });
    observer.observe(journey);
    if (land) observer.observe(land);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
  addEventListener('scroll', schedule, { passive: true, signal });
  addEventListener('resize', schedule, { signal });
  addEventListener('pageshow', schedule, { signal });
  signal.addEventListener('abort', () => { cancelAnimationFrame(frame); cancelAnimationFrame(suloFrame); clearTimeout(walkTimer); }, { once: true });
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
