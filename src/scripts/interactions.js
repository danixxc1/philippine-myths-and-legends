import { navigate } from 'astro:transitions/client';
import { mountMusic } from './music.js';
import { mountLantern } from './lantern.js';
import { mountScrollbar } from './scrollbar.js';
import { mountStory } from './story.js';
import { mountJourney } from './journey.js';
import { mountScenery } from './scenery.js';
import { sfx } from './sound.js';
import './tooltips.js';
import { warmPage, warmTrip } from './warm.js';

const root = document.documentElement;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motionPreference.matches || root.classList.contains('reading-motion');
const preferences = new Map();
let glowPaused = false;

function restoreReadingPreferences() {
  for (const name of ['large', 'contrast', 'motion']) {
    try {
      preferences.set(name, localStorage.getItem(`folklore-${name}`) === 'true');
    } catch { /* Preferences remain available for this visit. */ }
    root.classList.toggle(`reading-${name}`, preferences.get(name) === true);
  }
}

function rememberPageState(key, value) {
  const state = history.state;
  try {
    history.replaceState({
      ...state, folklore: { ...state?.folklore, [key]: value },
    }, '');
  } catch { /* Controls still work if the browser limits history writes. */ }
}

// The header stays at the top of the screen. Once the page scrolls it gets a
// solid backing so the tools stay easy to read over the scenery.
function mountHeader(signal) {
  const header = document.querySelector('[data-site-header]');
  if (!header) return;
  let frame = 0;
  let scrolled;
  const update = () => {
    frame = 0;
    const next = scrollY > 24;
    if (next !== scrolled) header.dataset.scrolled = String(scrolled = next);
  };
  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true, signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true });
  update();
}

// Reading options open when the mouse rests on "Aa", and still open with a
// click, tap, Enter or Space. A click while hover-opened keeps it open.
function mountReadingOptions(settings, signal) {
  const summary = settings.querySelector('summary');
  const hoverable = matchMedia('(hover: hover) and (pointer: fine)');
  let openedByHover = false;
  let closeTimer;
  const close = () => {
    settings.open = false;
    openedByHover = false;
  };
  settings.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || !hoverable.matches) return;
    clearTimeout(closeTimer);
    if (!settings.open) {
      settings.open = true;
      openedByHover = true;
    }
  }, { signal });
  settings.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse' || !openedByHover) return;
    closeTimer = setTimeout(() => {
      if (openedByHover && !settings.contains(document.activeElement)) close();
    }, 350);
  }, { signal });
  summary.addEventListener('click', (event) => {
    if (!openedByHover) return;
    event.preventDefault();
    openedByHover = false;
  }, { signal });
  settings.addEventListener('focusout', (event) => {
    if (openedByHover && !settings.contains(event.relatedTarget)) close();
  }, { signal });
  document.addEventListener('pointerdown', (event) => {
    if (settings.open && !settings.contains(event.target)) close();
  }, { signal });
  signal.addEventListener('abort', () => clearTimeout(closeTimer), { once: true });
}

// Sections marked data-pause-offscreen stop their looping decorations while
// they are out of view, so hidden stars and waves cost nothing.
function mountOffscreenPause(signal) {
  const sections = document.querySelectorAll('[data-pause-offscreen]');
  if (!sections.length || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) target.dataset.offscreen = String(!isIntersecting);
  }, { rootMargin: '120px 0px' });
  sections.forEach((section) => observer.observe(section));
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}

// Mist closes in when leaving the map and parts on the island page.
function revealArrival() {
  const mist = document.querySelector('[data-mist]');
  if (!mist) return;
  let arriving = mist.dataset.state === 'closed';
  try {
    if (!arriving && sessionStorage.getItem('folklore-arrival')) arriving = !reduceMotion();
    sessionStorage.removeItem('folklore-arrival');
  } catch { /* Optional. */ }
  if (!arriving) {
    delete mist.dataset.state;
    return;
  }
  mist.dataset.state = 'opening';
  setTimeout(() => { if (mist.dataset.state === 'opening') delete mist.dataset.state; }, 1050);
}

function mountMap(signal) {
  const map = document.querySelector('[data-map]');
  if (!map) return;
  const destinations = new Map(Array.from(map.querySelectorAll('[data-map-destination]'), (element) => {
    const link = element.querySelector('[data-map-link]');
    const panel = element.querySelector('[data-map-preview]');
    link.setAttribute('aria-controls', panel.id);
    link.setAttribute('aria-expanded', 'false');
    panel.hidden = false;
    panel.inert = true;
    return [element.dataset.mapDestination, { link, panel }];
  }));
  map.dataset.ready = 'true';

  const mist = document.querySelector('[data-mist]');
  let active;
  let leaving = false;
  let pointerInside = false;
  let cancelDive;
  let routing = false;
  let lastSound = 0;
  let lastSoundIsland;
  const show = (island, { sound = false } = {}) => {
    if (leaving || active === island) return;
    if (active) {
      const { link, panel } = destinations.get(active);
      link.setAttribute('aria-expanded', 'false');
      panel.dataset.open = 'false';
      panel.inert = true;
    }
    active = island;
    if (active) {
      const { link, panel } = destinations.get(active);
      link.setAttribute('aria-expanded', 'true');
      panel.dataset.open = 'true';
      warmPage(link.getAttribute('href'));
      panel.inert = false;
      map.dataset.highlight = active;
      const now = performance.now();
      if (sound && (lastSoundIsland !== island || now - lastSound > 1500)) {
        sfx.islandHover(island);
        lastSound = now;
        lastSoundIsland = island;
      }
    } else {
      delete map.dataset.highlight;
    }
  };

  const resetDive = () => {
    cancelDive?.();
    leaving = false;
    routing = false;
    pointerInside = false;
    show();
    delete map.dataset.highlight;
    map.classList.remove('map-leaving');
  };
  const enter = (event, link, island) => {
    if (leaving) {
      event.preventDefault();
      return;
    }
    sfx.islandEnter(island);
    if (reduceMotion()) return;
    event.preventDefault();
    warmTrip(link.getAttribute('href'));

    show();
    map.dataset.highlight = island;
    leaving = true;
    const href = link.getAttribute('href');
    const timers = [];
    const finish = () => {
      cancelDive?.();
      routing = true;
      if (mist) mist.dataset.state = 'closed';
      try { sessionStorage.setItem('folklore-arrival', island); } catch { /* Optional. */ }
      navigate(href, { sourceElement: link }).then(
        () => { if (!signal.aborted) resetDive(); },
        () => { if (!signal.aborted) location.assign(href); },
      );
    };
    timers.push(setTimeout(() => { if (mist) mist.dataset.state = 'closing'; }, 380));
    timers.push(setTimeout(finish, 1120));
    cancelDive = () => {
      timers.forEach(clearTimeout);
      cancelDive = undefined;
    };
    map.classList.add('map-leaving');
  };
  const plainClick = (event) => !event.defaultPrevented && event.button === 0 &&
    !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;

  for (const link of map.querySelectorAll('[data-map-link]')) {
    const island = link.dataset.mapLink;
    let activationPointer;
    let hoverTimer;
    link.addEventListener('pointerdown', (event) => { activationPointer = event.pointerType; });
    link.addEventListener('pointercancel', () => { activationPointer = undefined; });
    link.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || destinations.get(active)?.panel.contains(document.activeElement)) return;
      clearTimeout(hoverTimer);
      // A brief grace period lets the pointer cross a neighbouring coastline on the way to an open preview.
      if (link instanceof SVGElement && active && active !== island) {
        const previous = active;
        hoverTimer = setTimeout(() => {
          if (active === previous && !destinations.get(previous).panel.contains(document.activeElement)) show(island, { sound: true });
        }, 90);
      } else {
        show(island, { sound: true });
      }
    });
    link.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) show(island);
    });
    signal.addEventListener('abort', () => clearTimeout(hoverTimer), { once: true });
    link.addEventListener('click', (event) => {
      const pointer = event.detail > 0 ? activationPointer || event.pointerType : '';
      activationPointer = undefined;
      if (!plainClick(event)) return;
      if (pointer === 'touch' || pointer === 'pen') {
        event.preventDefault();
        show(island, { sound: true });
        destinations.get(island).panel.querySelector('[data-map-explore]').focus();
        return;
      }
      enter(event, link, island);
    });
  }

  for (const link of map.querySelectorAll('[data-map-explore]')) {
    link.addEventListener('click', (event) => {
      if (plainClick(event)) enter(event, link, link.dataset.mapExplore);
    });
  }

  // The map tilts gently toward the cursor.
  let tiltFrame = 0;
  map.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || reduceMotion() || leaving) return;
    const rect = map.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    cancelAnimationFrame(tiltFrame);
    tiltFrame = requestAnimationFrame(() => {
      map.style.setProperty('--tilt-x', `${(-y * 4).toFixed(2)}deg`);
      map.style.setProperty('--tilt-y', `${(x * 5).toFixed(2)}deg`);
    });
  }, { signal });
  map.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') pointerInside = true;
  });
  map.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointerInside = false;
    map.style.setProperty('--tilt-x', '0deg');
    map.style.setProperty('--tilt-y', '0deg');
    if (!map.contains(document.activeElement)) show();
  });
  map.addEventListener('focusout', (event) => {
    if (!pointerInside && !map.contains(event.relatedTarget)) show();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!map.contains(event.target)) show();
  }, { signal });
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.key !== 'Escape' || !active || leaving) return;
    const { link, panel } = destinations.get(active);
    if (panel.contains(document.activeElement)) link.focus();
    show();
  }, { signal });
  document.addEventListener('astro:before-preparation', () => {
    if (!routing) resetDive();
  }, { signal });
  addEventListener('pageshow', (event) => {
    if (event.persisted) {
      resetDive();
      if (mist) delete mist.dataset.state;
    }
  }, { signal });
  signal.addEventListener('abort', () => { cancelDive?.(); cancelAnimationFrame(tiltFrame); }, { once: true });
}

// Home About section: the big Sulo points to the header Sulo, and the three
// step cards play a soft note on mouse hover (only once sound is unlocked).
function mountAbout(signal) {
  const call = document.querySelector('[data-sulo-call]');
  call?.addEventListener('click', () => dispatchEvent(new CustomEvent('folklore:sulo-call')), { signal });
  for (const card of document.querySelectorAll('[data-step-sound]')) {
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') sfx.card(Number(card.dataset.stepSound));
    }, { signal });
  }
}

function mountPage(signal) {
  mountScrollbar();
  mountHeader(signal);
  mountMusic(signal);
  mountLantern(signal);
  mountAbout(signal);
  mountStory(signal);
  mountJourney(signal);
  mountScenery(signal);
  mountOffscreenPause(signal);
  revealArrival();

  const settings = document.querySelector('[data-reading-options]');
  if (settings) {
    for (const control of settings.querySelectorAll('[data-preference]')) {
      const name = control.dataset.preference;
      const key = `folklore-${name}`;
      const syncControl = () => { control.checked = preferences.get(name) === true; };
      syncControl();
      addEventListener('pageshow', (event) => {
        if (event.persisted) {
          restoreReadingPreferences();
          syncControl();
        }
      }, { signal });
      control.addEventListener('change', () => {
        preferences.set(name, control.checked);
        root.classList.toggle(`reading-${name}`, control.checked);
        try { localStorage.setItem(key, String(control.checked)); } catch { /* Storage is optional. */ }
        dispatchEvent(new Event('folklore:preferences'));
      });
    }
    settings.hidden = false;
    mountReadingOptions(settings, signal);
    settings.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && settings.open) {
        settings.open = false;
        settings.querySelector('summary').focus();
      }
    });
  }

  const motionControl = settings?.querySelector('[data-preference="motion"]');

  const glowRegions = new Map(Array.from(document.querySelectorAll('[data-glow-region]'), (region) => [
    region.querySelector('[data-glow-view]') ?? region,
    { region, button: region.querySelector('[data-glow-control]'), inView: !('IntersectionObserver' in window) },
  ]));
  const syncGlow = () => {
    const reduced = reduceMotion();
    const lightsOff = root.dataset.theme === 'light';
    for (const { region, button, inView } of glowRegions.values()) {
      region.dataset.glow = lightsOff ? 'off'
        : (!reduced && !glowPaused && inView && !document.hidden ? 'playing' : 'paused');
      if (!button) continue;
      button.hidden = reduced || lightsOff;
      const label = glowPaused ? button.dataset.resume : button.dataset.pause;
      button.setAttribute('aria-label', label);
      button.dataset.paused = String(glowPaused);
    }
  };
  addEventListener('folklore:theme', syncGlow, { signal });
  if (glowRegions.size) {
    const key = 'folklore-glow-paused';
    const restorePause = () => {
      try { glowPaused = localStorage.getItem(key) === 'true'; } catch { /* Storage is optional. */ }
    };

    const toggleGlow = () => {
      glowPaused = !glowPaused;
      try { localStorage.setItem(key, String(glowPaused)); } catch { /* The control still works for this visit. */ }
      syncGlow();
    };
    for (const { button } of glowRegions.values()) button?.addEventListener('click', toggleGlow);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          glowRegions.get(entry.target).inView = entry.intersectionRatio >= .01;
        }
        syncGlow();
      }, { threshold: .01 });
      for (const target of glowRegions.keys()) observer.observe(target);
      signal.addEventListener('abort', () => observer.disconnect(), { once: true });
    }
    document.addEventListener('visibilitychange', syncGlow, { signal });
    addEventListener('pageshow', () => {
      restorePause();
      syncGlow();
    }, { signal });
    motionPreference.addEventListener('change', syncGlow, { signal });
    motionControl?.addEventListener('change', syncGlow);
    restorePause();
    syncGlow();
  }

  mountMap(signal);

  // Elements marked data-reveal rise into view once as the visitor scrolls.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('revealed');
        observer.unobserve(target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  } else {
    document.querySelectorAll('[data-reveal]').forEach((element) => element.classList.add('revealed'));
  }

  const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const search = document.querySelector('[data-search]');
  if (search) {
    const input = search.querySelector('[data-search-input]');
    const island = search.querySelector('[data-search-island]');
    const category = search.querySelector('[data-search-category]');
    const clear = search.querySelector('[data-search-clear]');
    const items = Array.from(search.querySelectorAll('[data-search-item]'), (element) => ({
      element, text: normalize(element.dataset.searchItem),
    }));
    const status = search.querySelector('[data-result-count]');
    const noResults = search.querySelector('[data-no-results]');
    const filter = () => {
      const query = normalize(input.value).trim().split(/\s+/);
      let count = 0;
      for (const { element, text } of items) {
        const matches = (!island.value || element.dataset.island === island.value) &&
          (!category.value || element.dataset.category === category.value) && query.every((word) => text.includes(word));
        element.hidden = !matches;
        if (matches) count += 1;
      }
      const message = count === 1 ? status.dataset.single : status.dataset.template.replace('{count}', count);
      if (status.textContent !== message) status.textContent = message;
      noResults.hidden = count !== 0;
      clear.hidden = input.value.length === 0;
    };
    const restoreSearch = () => {
      const saved = history.state?.folklore?.search;
      if (saved) {
        input.value = saved.query;
        island.value = saved.island;
        category.value = saved.category;
      }
      filter();
    };
    const updateSearch = () => {
      filter();
      rememberPageState('search', { query: input.value, island: island.value, category: category.value });
    };
    search.querySelector('[data-search-form]').hidden = false;
    input.addEventListener('input', updateSearch);
    island.addEventListener('change', updateSearch);
    category.addEventListener('change', updateSearch);
    clear.addEventListener('click', () => {
      input.value = '';
      input.focus();
      updateSearch();
    });
    search.querySelector('[data-search-reset]').addEventListener('click', () => {
      input.value = '';
      island.value = '';
      category.value = '';
      input.focus();
      updateSearch();
    });
    restoreSearch();
    addEventListener('pageshow', restoreSearch, { signal });
  }
}

// The CSP (style-src 'self') blocks style="…" attributes, so per-element
// values such as star positions and letter delays ride in data-style and are
// set here through the CSSOM, which the CSP allows.
function applyDataStyles() {
  for (const element of document.querySelectorAll('[data-style]')) {
    for (const rule of element.dataset.style.split(';')) {
      const split = rule.indexOf(':');
      if (split > 0) element.style.setProperty(rule.slice(0, split).trim(), rule.slice(split + 1).trim());
    }
    element.removeAttribute('data-style');
  }
}

let page;
let mountedBody;
function mountCurrentPage() {
  if (mountedBody === document.body) return;
  page?.abort();
  mountedBody = document.body;
  applyDataStyles();
  page = new AbortController();
  restoreReadingPreferences();
  mountPage(page.signal);
}
document.addEventListener('astro:after-swap', mountCurrentPage);
mountCurrentPage();
