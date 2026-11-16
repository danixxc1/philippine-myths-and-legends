const root = document.documentElement;
const settings = document.querySelector('[data-reading-options]');

if (settings) {
  for (const control of settings.querySelectorAll('[data-preference]')) {
    const name = control.dataset.preference;
    const key = `folklore-${name}`;
    const apply = () => root.classList.toggle(`reading-${name}`, control.checked);
    try {
      control.checked = localStorage.getItem(key) === 'true';
    } catch { /* Preferences still work for this page when storage is unavailable. */ }
    apply();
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

const map = document.querySelector('[data-map]');
if (map) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  for (const link of map.querySelectorAll('[data-map-link]')) {
    const select = () => { map.dataset.highlight = link.dataset.mapLink; };
    const deselect = () => { delete map.dataset.highlight; };
    link.addEventListener('pointerenter', select);
    link.addEventListener('pointerleave', deselect);
    link.addEventListener('focus', select);
    link.addEventListener('blur', deselect);
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
          reduceMotion.matches || root.classList.contains('reading-motion')) return;
      event.preventDefault();
      if (map.classList.contains('map-leaving')) return;
      select();
      map.classList.add('map-leaving');
      setTimeout(() => location.assign(link.getAttribute('href')), 180);
    });
  }
  addEventListener('pageshow', () => {
    delete map.dataset.highlight;
    map.classList.remove('map-leaving');
  });
}

const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const search = document.querySelector('[data-search]');
if (search) {
  const input = search.querySelector('[data-search-input]');
  const items = Array.from(search.querySelectorAll('[data-search-item]'), (element) => ({
    element, text: normalize(element.dataset.searchItem),
  }));
  const status = search.querySelector('[data-result-count]');
  const noResults = search.querySelector('[data-no-results]');
  const filter = () => {
    const query = normalize(input.value).trim().split(/\s+/);
    let count = 0;
    for (const { element, text } of items) {
      const matches = query.every((word) => text.includes(word));
      element.hidden = !matches;
      if (matches) count += 1;
    }
    status.textContent = status.dataset.template.replace('{count}', count);
    noResults.hidden = count !== 0;
  };
  search.querySelector('[data-search-form]').hidden = false;
  input.addEventListener('input', filter);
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
