import { navigate } from 'astro:transitions/client';
import { mountMusic } from './music.js';

const root = document.documentElement;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motionPreference.matches || root.classList.contains('reading-motion');
const preferences = new Map();
let theme = root.dataset.theme === 'light' ? 'light' : 'dark';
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

function mountPage(signal) {
  mountMusic(signal);

  const settings = document.querySelector('[data-reading-options]');
  const themeButton = document.querySelector('[data-theme-toggle]');
  const applyTheme = () => {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#f7efdb' : '#102b29';
    const label = theme === 'light' ? themeButton.dataset.dark : themeButton.dataset.light;
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
  };
  if (themeButton) {
    applyTheme();
    themeButton.hidden = false;
  }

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

  const motionControl = settings?.querySelector('[data-preference="motion"]');

  const glowRegion = document.querySelector('[data-glow-region]');
  let syncGlow;
  if (glowRegion) {
    const button = glowRegion.querySelector('[data-glow-control]');
    const key = 'folklore-glow-paused';
    let inView = !('IntersectionObserver' in window);
    const restorePause = () => {
      try { glowPaused = localStorage.getItem(key) === 'true'; } catch { /* Storage is optional. */ }
    };

    syncGlow = () => {
      const reduced = reduceMotion();
      const lightsOff = theme === 'light';
      glowRegion.dataset.glow = lightsOff ? 'off'
        : (!reduced && !glowPaused && inView && !document.hidden ? 'playing' : 'paused');
      if (!button) return;
      button.hidden = reduced || lightsOff;
      const label = glowPaused ? button.dataset.resume : button.dataset.pause;
      button.setAttribute('aria-label', label);
      button.title = label;
      button.dataset.paused = String(glowPaused);
    };
    button?.addEventListener('click', () => {
      glowPaused = !glowPaused;
      try { localStorage.setItem(key, String(glowPaused)); } catch { /* The control still works for this visit. */ }
      syncGlow();
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.intersectionRatio >= .01;
        syncGlow();
      }, { threshold: .01 });
      observer.observe(glowRegion.querySelector('[data-glow-view]') ?? glowRegion);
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

  themeButton?.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('folklore-theme', theme); } catch { /* Theme still works for this visit. */ }
    applyTheme();
    syncGlow?.();
  });

  const map = document.querySelector('[data-map]');
  if (map) {
    const destinations = new Map(Array.from(map.querySelectorAll('[data-map-destination]'), (element) => {
      const link = element.querySelector('[data-map-link]');
      const panel = element.querySelector('[data-map-preview]');
      link.setAttribute('aria-controls', panel.id);
      link.setAttribute('aria-expanded', 'false');
      return [element.dataset.mapDestination, { link, panel }];
    }));

    const artwork = map.querySelector('.island-map');
    let active;
    let leaving = false;
    let pointerInside = false;
    let cancelDive;
    let routing = false;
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
      if (reduceMotion()) return;
      event.preventDefault();

      show();
      map.dataset.highlight = island;
      leaving = true;
      const href = link.getAttribute('href');
      const finish = () => {
        cancelDive?.();
        routing = true;
        navigate(href, { sourceElement: link }).then(
          () => { if (!signal.aborted) resetDive(); },
          () => { if (!signal.aborted) location.assign(href); },
        );
      };
      const onAnimationEnd = (event) => {
        if (event.target === artwork && event.animationName === 'map-dive') finish();
      };
      const timeout = setTimeout(finish, 410);
      artwork.addEventListener('animationend', onAnimationEnd);
      cancelDive = () => {
        clearTimeout(timeout);
        artwork.removeEventListener('animationend', onAnimationEnd);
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
      if (event.persisted) resetDive();
    }, { signal });
    signal.addEventListener('abort', () => cancelDive?.(), { once: true });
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

    addEventListener('scroll', schedule, { passive: true, signal });
    addEventListener('resize', schedule, { signal });
    addEventListener('pageshow', schedule, { signal });
    motionPreference.addEventListener('change', schedule, { signal });
    signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true });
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
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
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
    const grade = (answers, focusMissing) => {
      const missing = answers.indexOf(null);
      if (missing >= 0) {
        score.textContent = form.dataset.incomplete;
        if (focusMissing) fieldsets[missing].querySelector('input').focus();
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
    };
    const selected = () => fieldsets.map((field) => field.querySelector(':checked'));
    const rememberQuiz = (answers, submitted) => {
      rememberPageState('quiz', { answers: answers.map((answer) => answer?.value ?? null), submitted });
    };
    form.hidden = false;
    const saved = history.state?.folklore?.quiz;
    if (saved) {
      fieldsets.forEach((field, index) => {
        for (const input of field.querySelectorAll('input[type="radio"]')) {
          input.checked = input.value === saved.answers[index];
        }
      });
      if (saved.submitted) grade(selected(), false);
    }
    form.addEventListener('reset', () => {
      clear();
      rememberPageState('quiz', null);
      fieldsets[0].querySelector('input').focus();
    });
    form.addEventListener('change', () => {
      clear();
      rememberQuiz(selected(), false);
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const answers = selected();
      grade(answers, true);
      rememberQuiz(answers, true);
    });
  }

  for (const audio of document.querySelectorAll('[data-narration]')) {
    audio.addEventListener('error', () => {
      audio.closest('section').querySelector('[data-audio-error]').hidden = false;
    });
  }
}

let page;
let mountedBody;
function mountCurrentPage() {
  if (mountedBody === document.body) return;
  page?.abort();
  mountedBody = document.body;
  page = new AbortController();
  restoreReadingPreferences();
  mountPage(page.signal);
}
document.addEventListener('astro:after-swap', mountCurrentPage);
mountCurrentPage();
