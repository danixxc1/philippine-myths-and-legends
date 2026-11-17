const root = document.documentElement;
const settings = document.querySelector('[data-reading-options]');

if (settings) {
  for (const control of settings.querySelectorAll('[data-preference]')) {
    const name = control.dataset.preference;
    const key = `folklore-${name}`;
    const apply = () => root.classList.toggle(`reading-${name}`, control.checked);
    const restore = () => {
      try {
        control.checked = localStorage.getItem(key) === 'true';
      } catch { /* Preferences still work for this page when storage is unavailable. */ }
      apply();
    };
    restore();
    addEventListener('pageshow', (event) => {
      if (event.persisted) restore();
    });
    control.addEventListener('change', () => {
      apply();
      try { localStorage.setItem(key, String(control.checked)); } catch { /* Storage is optional. */ }
    });
  }
  settings.hidden = false;
  settings.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && settings.open) {
      settings.open = false;
      settings.querySelector('summary').focus();
    }
  });
}

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motionPreference.matches || root.classList.contains('reading-motion');
const motionControl = settings?.querySelector('[data-preference="motion"]');

const glowRegion = document.querySelector('[data-glow-region]');
if (glowRegion && 'IntersectionObserver' in window) {
  const button = glowRegion.querySelector('[data-glow-control]');
  const key = 'folklore-glow-paused';
  let paused = false;
  let inView = false;
  const restorePause = () => {
    try { paused = localStorage.getItem(key) === 'true'; } catch { /* Storage is optional. */ }
  };

  const sync = () => {
    const reduced = reduceMotion();
    button.hidden = reduced;
    const label = paused ? button.dataset.resume : button.dataset.pause;
    button.setAttribute('aria-label', label);
    button.title = label;
    button.dataset.paused = String(paused);
    glowRegion.dataset.glow = !reduced && !paused && inView && !document.hidden ? 'playing' : 'paused';
  };
  button.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem(key, String(paused)); } catch { /* The control still works for this visit. */ }
    sync();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .01;
    sync();
  }, { threshold: .01 }).observe(glowRegion.querySelector('[data-glow-view]') ?? glowRegion);
  document.addEventListener('visibilitychange', sync);
  addEventListener('pageshow', () => {
    restorePause();
    sync();
  });
  motionPreference.addEventListener('change', sync);
  motionControl?.addEventListener('change', sync);
  restorePause();
  sync();
}

const map = document.querySelector('[data-map]');
if (map) {
  const destinations = new Map(Array.from(map.querySelectorAll('[data-map-destination]'), (element) => {
    const link = element.querySelector('[data-map-link]');
    const panel = element.querySelector('[data-map-preview]');
    link.setAttribute('aria-controls', panel.id);
    link.setAttribute('aria-expanded', 'false');
    return [element.dataset.mapDestination, { link, panel }];
  }));

  let active;
  let leaving = false;
  let pointerInside = false;
  const show = (island) => {
    if (leaving || active === island) return;
    if (active) {
      const { link, panel } = destinations.get(active);
      link.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
    }
    active = island;
    if (active) {
      const { link, panel } = destinations.get(active);
      link.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      map.dataset.highlight = active;
    } else {
      delete map.dataset.highlight;
    }
  };

  const enter = (event, link, island) => {
    if (leaving) {
      event.preventDefault();
      return;
    }
    if (reduceMotion()) return;
    event.preventDefault();
    show(island);
    leaving = true;
    map.classList.add('map-leaving');
    setTimeout(() => location.assign(link.getAttribute('href')), 350);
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
      // A pointer crossing a neighboring coastline can still reach the open preview.
      if (link instanceof SVGElement && active && active !== island) {
        const previous = active;
        hoverTimer = setTimeout(() => {
          if (active === previous && !destinations.get(previous).panel.contains(document.activeElement)) show(island);
        }, 185);
      } else {
        show(island);
      }
    });
    link.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    link.addEventListener('focus', () => show(island));
    link.addEventListener('click', (event) => {
      const pointer = event.detail > 0 ? activationPointer || event.pointerType : '';
      activationPointer = undefined;
      if (!plainClick(event)) return;
      if (pointer === 'touch' || pointer === 'pen') {
        event.preventDefault();
        show(island);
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

  map.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') pointerInside = true;
  });
  map.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointerInside = false;
    if (!map.contains(document.activeElement)) show();
  });
  map.addEventListener('focusout', (event) => {
    if (!pointerInside && !map.contains(event.relatedTarget)) show();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!map.contains(event.target)) show();
  });
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.key !== 'Escape' || !active || leaving) return;
    const { link, panel } = destinations.get(active);
    if (panel.contains(document.activeElement)) link.focus();
    show();
  });
  addEventListener('pageshow', () => {
    leaving = false;
    pointerInside = false;
    show();
    map.classList.remove('map-leaving');
  });
}

const scrollHero = document.querySelector('[data-scroll-hero]');
if (scrollHero) {
  const scenes = Array.from(document.querySelectorAll('.story-scene[data-scene]'));
  const lastScene = scenes.at(-1);
  const clamp = (value) => Math.max(0, Math.min(1, value));
  let frame = 0;

  const update = () => {
    frame = 0;
    if (reduceMotion()) return;
    const height = root.clientHeight;
    const remaining = Math.max(0, root.scrollHeight - height - scrollY);
    const hero = scrollHero.getBoundingClientRect();
    const visible = scenes.map((scene) => [scene, scene.getBoundingClientRect()])
      .filter(([, rect]) => rect.top < height && rect.bottom > 0);

    scrollHero.style.setProperty('--hero-travel', clamp(-hero.top / (height * .68)));
    for (const [scene, rect] of visible) {
      const arrival = clamp((height * .94 - rect.top) / (height * .43));
      const passedTop = Math.max(0, -rect.top);
      // The final scene also eases out on the way to the footer.
      const ending = scene === lastScene ? .7 * clamp(passedTop / Math.max(height * .1, remaining + passedTop)) : 0;
      const departure = Math.max(ending, clamp((height * .49 - rect.bottom) / (height * .38)));
      scene.style.setProperty('--scene-arrival', arrival);
      scene.style.setProperty('--scene-departure', departure);
    }
  };
  const schedule = () => {
    if (!frame && !reduceMotion()) frame = requestAnimationFrame(update);
  };

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  motionPreference.addEventListener('change', schedule);
  motionControl?.addEventListener('change', schedule);
  schedule();
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (!reduceMotion() && location.hash !== '#' + target.id) target.classList.add('scene-arrived');
      observer.unobserve(target);
    }
  });
  document.querySelectorAll('.collection-link[data-scene]').forEach((scene) => observer.observe(scene));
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
  search.querySelector('[data-search-form]').hidden = false;
  input.addEventListener('input', filter);
  island.addEventListener('change', filter);
  category.addEventListener('change', filter);
  clear.addEventListener('click', () => {
    input.value = '';
    input.focus();
    filter();
  });
  search.querySelector('[data-search-reset]').addEventListener('click', () => {
    input.value = '';
    island.value = '';
    category.value = '';
    input.focus();
    filter();
  });
  addEventListener('pageshow', filter);
}

for (const form of document.querySelectorAll('[data-quiz]')) {
  const fieldsets = Array.from(form.querySelectorAll('fieldset'));
  const score = form.querySelector('[data-quiz-score]');
  const retry = form.querySelector('[data-reset]');
  const clear = () => {
    score.textContent = '';
    retry.hidden = true;
    for (const field of fieldsets) {
      delete field.dataset.result;
      field.querySelector('[data-feedback]').hidden = true;
    }
  };
  form.hidden = false;
  form.addEventListener('reset', () => {
    clear();
    fieldsets[0].querySelector('input').focus();
  });
  form.addEventListener('change', clear);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const answers = fieldsets.map((field) => field.querySelector(':checked'));
    const missing = answers.indexOf(null);
    if (missing >= 0) {
      score.textContent = form.dataset.incomplete;
      fieldsets[missing].querySelector('input').focus();
      return;
    }
    let correctCount = 0;
    fieldsets.forEach((field, index) => {
      const feedback = field.querySelector('[data-feedback]');
      const correct = answers[index].value === field.dataset.answer;
      if (correct) correctCount += 1;
      field.dataset.result = correct ? 'correct' : 'incorrect';
      feedback.textContent = `${correct ? form.dataset.correct : form.dataset.incorrect} ${feedback.dataset.explanation}`;
      feedback.hidden = false;
    });
    score.textContent = form.dataset.scoreTemplate.replace('{correct}', correctCount).replace('{total}', fieldsets.length);
    retry.hidden = false;
  });
}

for (const audio of document.querySelectorAll('[data-narration]')) {
  audio.addEventListener('error', () => {
    audio.closest('section').querySelector('[data-audio-error]').hidden = false;
  });
}
