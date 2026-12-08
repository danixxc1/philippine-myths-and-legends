// Story page: the 3D storybook, read-along narration, the quiz host, and the ruin.
import { sfx, setAmbientDuck } from './sound.js';

const root = document.documentElement;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const reduceMotion = () => motionPreference.matches || root.classList.contains('reading-motion');

function rememberPageState(key, value) {
  const state = history.state;
  try {
    history.replaceState({ ...state, folklore: { ...state?.folklore, [key]: value } }, '');
  } catch { /* Controls still work if the browser limits history writes. */ }
}

/* ---------------- The book ---------------- */
function mountBook(section, signal) {
  const book = section.querySelector('[data-book]');
  const spread = section.querySelector('[data-book-spread]');
  const source = section.querySelector('[data-story-text]');
  const controls = section.querySelector('[data-story-page-controls]');
  const previousButton = controls.querySelector('[data-story-page-previous]');
  const nextButton = controls.querySelector('[data-story-page-next]');
  const status = controls.querySelector('[data-story-page-status]');
  const titleTemplate = section.querySelector('[data-title-page]');
  const cornerPrevious = book.querySelector('[data-book-corner="previous"]');
  const cornerNext = book.querySelector('[data-book-corner="next"]');
  const cover = book.querySelector('[data-book-cover]');
  const endTemplate = section.querySelector('[data-end-page]');
  const listeners = new Set();

  let pages = []; // Each page is a list of nodes for its .page-inner.
  let wordPage = []; // Word index -> page index.
  let words = []; // Word index -> rendered span.
  let current = 0; // Spread index.
  let perSpread = 2;
  let animating = null;
  let measuredWidth = 0;
  // On a two-page spread the book opens like a real one: the inside of the
  // cover (an endpaper) on the left, the title page on the right.
  let lead = 0; // Pages before the title page (1 on a spread, 0 on one page).
  let coverTimer = 0;

  const spreadCount = () => Math.ceil(pages.length / perSpread);
  const spreadOfPage = (page) => Math.floor(page / perSpread);
  const firstWordOn = (spreadIndex) => {
    const firstPage = spreadIndex * perSpread;
    return wordPage.findIndex((page) => page >= firstPage);
  };

  function makePage(index, side) {
    const page = document.createElement('div');
    page.className = `page page-${side}`;
    const inner = document.createElement('div');
    inner.className = 'page-inner';
    page.append(inner);
    if (index === undefined || index >= pages.length) {
      page.classList.add('page-blank');
      return page;
    }
    inner.append(...pages[index]);
    if (index < lead) page.classList.add('page-endpaper');
    if (index === lead + 1) page.classList.add('page-first');
    if (index > lead && index < pages.length - 1) {
      const number = document.createElement('span');
      number.className = 'page-number';
      number.setAttribute('aria-hidden', 'true');
      number.textContent = String(index - lead);
      page.append(number);
    }
    return page;
  }

  function paginate() {
    // Remember which word starts the open spread (-1 means the title spread).
    const keepWord = pages.length ? (current === 0 ? -1 : firstWordOn(current)) : (history.state?.folklore?.bookWord ?? -1);
    perSpread = getComputedStyle(book).getPropertyValue('--pps').trim() === '1' ? 1 : 2;
    const probe = makePage(undefined, perSpread === 1 ? 'single' : 'right');
    probe.classList.remove('page-blank');
    probe.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${spread.clientWidth / perSpread}px`;
    spread.replaceChildren(probe);
    const inner = probe.firstElementChild;
    const overflowing = () => inner.scrollHeight > inner.clientHeight + 1;

    lead = perSpread === 2 ? 1 : 0;
    pages = [];
    if (lead) pages.push([]);
    pages.push([titleTemplate.content.cloneNode(true).firstElementChild]);
    wordPage = [];
    words = [];
    const finishPage = () => {
      pages.push([...inner.childNodes]);
      inner.replaceChildren();
    };
    for (const paragraph of source.querySelectorAll('p')) {
      let line = document.createElement('p');
      inner.append(line);
      for (const word of paragraph.querySelectorAll('.w')) {
        const copy = word.cloneNode(true);
        const space = document.createTextNode(' ');
        line.append(copy, space);
        if (overflowing() && (line.childNodes.length > 2 || inner.childElementCount > 1)) {
          copy.remove();
          space.remove();
          if (!line.childNodes.length) line.remove();
          finishPage();
          line = document.createElement('p');
          line.className = 'cont';
          inner.append(line);
          line.append(copy, space);
        }
        const index = Number(copy.dataset.i);
        words[index] = copy;
        wordPage[index] = pages.length;
      }
    }
    if (inner.childNodes.length) finishPage();
    pages.push([endTemplate.content.cloneNode(true).firstElementChild]);
    probe.remove();
    measuredWidth = book.clientWidth;

    current = keepWord < 0 ? 0 : Math.min(spreadOfPage(wordPage[keepWord] ?? 0), spreadCount() - 1);
    // One page at a time has no cover to close.
    if (perSpread === 1 && book.dataset.state && book.dataset.state !== 'open') book.dataset.state = 'open';
    render();
    listeners.forEach((callback) => callback('paginate'));
  }

  function render() {
    const first = current * perSpread;
    if (perSpread === 1) spread.replaceChildren(makePage(first, 'single'));
    else spread.replaceChildren(makePage(first, 'left'), makePage(first + 1, 'right'));
    renderControls();
    rememberPageState('bookWord', current === 0 ? -1 : firstWordOn(current));
    if (current >= spreadCount() - 1) listeners.forEach((callback) => callback('end'));
  }

  function renderControls() {
    const total = spreadCount();
    const closed = book.dataset.state === 'closed' || book.dataset.state === 'closing';
    // On a spread, "Previous" on the first pages closes the book again.
    previousButton.disabled = closed || (current === 0 && perSpread === 1);
    nextButton.disabled = !closed && current >= total - 1;
    // The glowing corners turn the page; they rest while the book is shut or moving.
    const moving = book.dataset.state === 'opening' || book.dataset.state === 'closing';
    cornerPrevious.hidden = closed || moving || previousButton.disabled;
    cornerNext.hidden = closed || moving || nextButton.disabled;
    status.textContent = closed ? status.dataset.cover : status.dataset.format.replace('{page}', String(current + 1)).replace('{total}', String(total));
  }

  // Copies of a page must not wait to load or decode their pictures again,
  // or the picture blinks while the leaf turns.
  function keepPictures(page) {
    page.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; image.decoding = 'sync'; });
    return page;
  }

  function overlay(page, className) {
    const copy = keepPictures(page.cloneNode(true));
    copy.classList.add('leaf-static', className);
    copy.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
    return copy;
  }

  function leaf(className, front, back) {
    const element = document.createElement('div');
    element.className = `leaf ${className}`;
    element.setAttribute('aria-hidden', 'true');
    keepPictures(front);
    keepPictures(back);
    front.classList.add('leaf-face', 'leaf-front');
    back.classList.add('leaf-face', 'leaf-back');
    element.append(front, back);
    return element;
  }

  function blankFace() {
    const page = document.createElement('div');
    page.className = 'page page-blank';
    return page;
  }

  function go(target, { sound = true, manual = false } = {}) {
    target = Math.max(0, Math.min(target, spreadCount() - 1));
    if (target === current || book.dataset.state !== 'open') return;
    // A child turning the page takes over from the narrator.
    if (manual) listeners.forEach((callback) => callback('manual-turn'));
    if (animating) animating();
    const forward = target > current;
    const old = [...spread.children].map((page) => page.cloneNode(true));
    current = target;
    render();
    if (sound) sfx.pageTurn();
    if (reduceMotion()) return;

    const fresh = [...spread.children];
    const pieces = [];
    if (perSpread === 2) {
      if (forward) {
        pieces.push(overlay(old[0], 'leaf-static-left'));
        pieces.push(leaf('leaf-forward', old[1], fresh[0].cloneNode(true)));
      } else {
        pieces.push(overlay(old[1], 'leaf-static-right'));
        pieces.push(leaf('leaf-backward', old[0], fresh[1].cloneNode(true)));
      }
    } else if (forward) {
      pieces.push(leaf('leaf-single-forward', old[0], blankFace()));
    } else {
      pieces.push(overlay(old[0], 'leaf-static-full'));
      pieces.push(leaf('leaf-single-backward', fresh[0].cloneNode(true), blankFace()));
    }
    for (const piece of pieces) piece.querySelectorAll('[data-i]').forEach((node) => node.removeAttribute('data-i'));
    spread.append(...pieces);
    // Lift the leaf away only once it has landed. The timer is a safety net
    // for a busy page or a tab in the background.
    const turning = pieces.find((piece) => piece.classList.contains('leaf'));
    const finish = () => animating?.();
    const landed = (event) => { if (event.target === turning) finish(); };
    turning.addEventListener('animationend', landed);
    const timer = setTimeout(finish, 2000);
    animating = () => {
      clearTimeout(timer);
      turning.removeEventListener('animationend', landed);
      pieces.forEach((piece) => piece.remove());
      animating = null;
    };
  }

  const next = () => (book.dataset.state === 'closed' ? open() : go(current + 1, { manual: true }));
  const previous = () => {
    if (current === 0 && perSpread === 2 && book.dataset.state === 'open') close();
    else go(current - 1, { manual: true });
  };

  const setState = (state) => {
    book.dataset.state = state;
    renderControls();
  };

  // The cover, the back board and the book's slide share one 1.25 s timeline
  // (storybook.css). The state changes when the cover lands.
  function afterCover(state) {
    clearTimeout(coverTimer);
    const done = () => {
      clearTimeout(coverTimer);
      cover.removeEventListener('transitionend', landed);
      if (book.dataset.state === (state === 'open' ? 'opening' : 'closing')) setState(state);
    };
    const landed = (event) => { if (event.target === cover && event.propertyName === 'transform') done(); };
    cover.addEventListener('transitionend', landed);
    coverTimer = setTimeout(done, 1700);
  }

  function open() {
    if (book.dataset.state !== 'closed') return;
    clearTimeout(coverTimer);
    if (perSpread === 1 || reduceMotion()) {
      setState('open');
      return;
    }
    setState('opening');
    sfx.pageTurn();
    afterCover('open');
  }

  // Close the book: the cover swings back over the title page and the book
  // slides back to the middle.
  function close() {
    if (book.dataset.state !== 'open' || perSpread === 1) return;
    clearTimeout(coverTimer);
    listeners.forEach((callback) => callback('manual-turn'));
    if (animating) animating();
    if (reduceMotion()) {
      setState('closed');
      return;
    }
    sfx.pageTurn();
    // Start from the open cover, then let it swing shut.
    book.dataset.cover = 'up';
    setState('closing');
    void book.offsetWidth;
    delete book.dataset.cover;
    afterCover('closed');
  }

  // Build the book.
  section.dataset.ready = '';
  book.dataset.state = 'closed';
  paginate();
  if (perSpread === 1 || reduceMotion() || current > 0) setState('open');
  else renderControls();
  controls.hidden = false;
  document.fonts?.ready.then(() => { if (!signal.aborted) paginate(); });

  const coverWatch = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      coverWatch.disconnect();
      setTimeout(open, 350);
    }
  }, { threshold: .55 });
  coverWatch.observe(book);
  signal.addEventListener('abort', () => { coverWatch.disconnect(); clearTimeout(coverTimer); });

  let resizeTimer;
  const resize = new ResizeObserver(() => {
    if (Math.abs(book.clientWidth - measuredWidth) < 2) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(paginate, 180);
  });
  resize.observe(section);
  signal.addEventListener('abort', () => resize.disconnect());
  addEventListener('folklore:preferences', () => paginate(), { signal });

  previousButton.addEventListener('click', previous, { signal });
  nextButton.addEventListener('click', next, { signal });

  // Only the glowing corners turn the page, so a missed word tap never does.
  // A tap on the shut cover opens the book.
  book.addEventListener('click', (event) => {
    if (book.dataset.state === 'closed' && !event.target.closest('[data-book-corner]')) open();
  }, { signal });
  cornerNext.addEventListener('click', (event) => { event.stopPropagation(); next(); }, { signal });
  cornerPrevious.addEventListener('click', (event) => { event.stopPropagation(); previous(); }, { signal });

  // "Read the story" opens the book again if the reader shut it, once the
  // page has scrolled down to it.
  document.querySelectorAll('a[href="#story-reader"]').forEach((link) => link.addEventListener('click', () => {
    if (book.dataset.state !== 'closed') return;
    let opened = false;
    const openOnce = () => {
      if (opened) return;
      opened = true;
      removeEventListener('scrollend', openOnce);
      open();
    };
    addEventListener('scrollend', openOnce, { once: true, signal });
    setTimeout(openOnce, 900);
  }, { signal }));

  let swipeStart = null;
  book.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') swipeStart = { x: event.clientX, y: event.clientY };
  }, { signal });
  book.addEventListener('pointerup', (event) => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      book.addEventListener('click', (click) => click.stopPropagation(), { once: true, capture: true });
      if (dx < 0) next();
      else previous();
    }
  }, { signal });

  // Arrow keys turn pages while the book fills a good part of the screen.
  // Measured at the key press, so it is right even straight after a scroll.
  const bookInView = () => {
    const box = book.getBoundingClientRect();
    const visible = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
    return visible > 0 && (visible >= box.height * .35 || visible >= innerHeight * .4);
  };
  addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // Keyboard users who just pressed a page button keep arrow control too.
    if (!bookInView() && !section.contains(document.activeElement)) return;
    if (event.target.closest?.('input, textarea, select, dialog, [contenteditable]')) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); next(); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); previous(); }
  }, { signal });

  return {
    words: () => words,
    showWord(index) {
      const page = wordPage[index];
      if (page === undefined) return;
      if (book.dataset.state !== 'open') { clearTimeout(coverTimer); setState('open'); }
      const target = spreadOfPage(page);
      if (target !== current) go(target);
    },
    goToEnd() { go(spreadCount() - 1); },
    isOpen: () => book.dataset.state === 'open',
    on(callback) { listeners.add(callback); },
  };
}

/* ---------------- Read-along narration ---------------- */
function mountReadAlong(section, book, signal) {
  const panel = section.querySelector('[data-read-along]');
  const audio = section.querySelector('[data-narration]');
  const toggle = panel.querySelector('[data-narration-toggle]');
  const progress = panel.querySelector('[data-narration-progress]');
  const speedButton = panel.querySelector('[data-narration-speed]');
  const speedLabel = speedButton.querySelector('[data-speed-label]');
  const follow = panel.querySelector('[data-narration-follow]');
  const tip = section.querySelector('[data-read-tip]');
  const error = section.querySelector('[data-audio-error]');
  let timings = [];
  try { timings = JSON.parse(section.querySelector('[data-narration-timings]')?.textContent || '[]'); } catch { timings = []; }
  const speeds = [1, .85, .7];
  const speedNames = JSON.parse(speedButton.dataset.speeds);
  let speed = 0;
  let currentWord = -1;
  let frame = 0;

  if (!audio?.getAttribute('src')) return;
  panel.hidden = false;
  // The host sends the whole file for a part request, so the browser cannot
  // jump inside a streamed file. A local copy (a blob) always can. It is
  // fetched once, when the reader first plays or taps a word.
  let local = null;
  let localReady = false;
  let unlocking = false;
  const loadLocal = () => {
    if (local) return local;
    local = fetch(audio.currentSrc || audio.src)
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))))
      .then((blob) => new Promise((resolve) => {
        if (signal.aborted) { resolve(); return; }
        const url = URL.createObjectURL(blob);
        signal.addEventListener('abort', () => URL.revokeObjectURL(url));
        const rate = audio.playbackRate;
        audio.addEventListener('loadedmetadata', () => { audio.playbackRate = rate; resolve(); }, { once: true });
        audio.addEventListener('error', () => resolve(), { once: true });
        audio.src = url;
        audio.load();
      }))
      .catch(() => { /* Plays as a stream; only jumping may miss. */ })
      .finally(() => { localReady = true; });
    return local;
  };
  const seekAndPlay = async (time) => {
    // Some browsers only let a tap start sound straight away, not after a
    // download. A silent start now keeps that permission; it is ignored below.
    if (!localReady && audio.paused) {
      unlocking = true;
      audio.muted = true;
      audio.play().catch(() => {});
    }
    await loadLocal();
    // If the copy failed, the silent stream may still be running: stop it first.
    if (unlocking && !audio.paused) audio.pause();
    unlocking = false;
    audio.muted = false;
    if (signal.aborted) return;
    if (time !== undefined) audio.currentTime = time;
    audio.playbackRate = speeds[speed];
    if (audio.paused) await audio.play();
  };
  // Turning a page by hand stops the voice, so it never pulls the book back.
  book.on((event) => { if (event === 'manual-turn' && !audio.paused) audio.pause(); });
  if (timings.length) tip.hidden = false;
  signal.addEventListener('abort', () => { audio.pause(); cancelAnimationFrame(frame); });

  const findWord = (time) => {
    let low = 0;
    let high = timings.length - 1;
    let found = -1;
    while (low <= high) {
      const middle = (low + high) >> 1;
      if (timings[middle][0] <= time + .04) { found = middle; low = middle + 1; } else high = middle - 1;
    }
    return found;
  };

  function mark(index, jumped) {
    if (index === currentWord) return;
    const words = book.words();
    words[currentWord]?.classList.remove('is-current');
    if (jumped || index < currentWord) {
      words.forEach((word, i) => word?.classList.toggle('is-read', i < index));
    } else {
      for (let i = Math.max(0, currentWord); i < index; i += 1) words[i]?.classList.add('is-read');
    }
    currentWord = index;
    const word = words[index];
    if (!word) return;
    word.classList.add('is-current');
    if (follow.checked && !audio.paused) book.showWord(index);
  }

  const updateProgress = () => {
    const ratio = audio.duration ? audio.currentTime / audio.duration : 0;
    progress.value = String(Math.round(ratio * 1000));
    progress.style.setProperty('--fill', `${ratio * 100}%`);
  };

  const tick = () => {
    updateProgress();
    if (timings.length) mark(findWord(audio.currentTime), false);
    if (!audio.paused) frame = requestAnimationFrame(tick);
  };

  const setPlaying = (playing) => {
    section.dataset.playing = String(playing);
    const label = playing ? toggle.dataset.pause : toggle.dataset.play;
    toggle.setAttribute('aria-label', label);
  };

  audio.addEventListener('play', () => {
    if (unlocking) return;
    setPlaying(true);
    section.dataset.narrating = 'true';
    tip.hidden = true;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }, { signal });
  audio.addEventListener('pause', () => { if (unlocking) return; setPlaying(false); cancelAnimationFrame(frame); }, { signal });
  audio.addEventListener('ended', () => {
    book.words()[currentWord]?.classList.remove('is-current');
    currentWord = -1;
    if (follow.checked) book.goToEnd();
  }, { signal });
  audio.addEventListener('timeupdate', () => { if (audio.paused) updateProgress(); }, { signal });
  audio.addEventListener('error', () => {
    error.hidden = false;
    panel.hidden = true;
    tip.hidden = true;
  }, { signal });

  toggle.addEventListener('click', () => {
    if (audio.paused) {
      seekAndPlay(audio.ended ? 0 : undefined).catch(() => { error.hidden = false; });
    } else audio.pause();
  }, { signal });

  progress.addEventListener('input', () => {
    if (!audio.duration) return;
    loadLocal();
    audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
    updateProgress();
    if (timings.length) {
      const index = findWord(audio.currentTime);
      mark(index, true);
      book.showWord(Math.max(0, index));
    }
  }, { signal });

  speedButton.addEventListener('click', () => {
    speed = (speed + 1) % speeds.length;
    audio.playbackRate = speeds[speed];
    speedLabel.textContent = speedNames[speed] ?? '';
    speedButton.setAttribute('aria-label', `${speedButton.title}: ${speedNames[speed]}`);
    sfx.tick();
  }, { signal });

  // Tap a word to hear the story from there.
  section.addEventListener('click', (event) => {
    const word = event.target.closest('.w[data-i]');
    if (!word || !timings.length) return;
    const index = Number(word.dataset.i);
    if (!timings[index]) return;
    event.stopPropagation();
    mark(index, true);
    seekAndPlay(timings[index][0]).then(updateProgress).catch(() => {});
  }, { signal, capture: true });
}

/* ---------------- Quiz ---------------- */
function mountQuiz(signal) {
  const panel = document.querySelector('[data-quiz-section]');
  if (!panel) return null;
  const dialog = panel.querySelector('[data-quiz-dialog]');
  const form = dialog.querySelector('[data-quiz]');
  const steps = [...form.querySelectorAll('fieldset')];
  const dots = [...dialog.querySelectorAll('.quiz-dots li')];
  const nextButton = form.querySelector('[data-quiz-next]');
  const result = dialog.querySelector('[data-quiz-result]');
  const confetti = dialog.querySelector('[data-quiz-confetti]');
  const cheers = JSON.parse(result.dataset.cheers);
  let step = 0;
  let answers = steps.map(() => null);

  const save = () => rememberPageState('quiz', { answers, step });

  function grade(field, value, quiet) {
    const correct = value === field.dataset.answer;
    field.dataset.done = '';
    field.dataset.result = correct ? 'correct' : 'incorrect';
    for (const input of field.querySelectorAll('input')) {
      input.checked = input.value === value;
      input.disabled = true;
      const choice = input.closest('.quiz-choice');
      if (input.value === value) choice.dataset.state = correct ? 'correct' : 'incorrect';
      else if (input.value === field.dataset.answer) choice.dataset.state = 'correct';
      else delete choice.dataset.state;
    }
    const feedback = field.querySelector('[data-feedback]');
    const heading = document.createElement('strong');
    heading.textContent = correct ? form.dataset.correct : form.dataset.incorrect;
    feedback.replaceChildren(heading, feedback.dataset.explanation);
    feedback.hidden = false;
    dots[steps.indexOf(field)].dataset.state = correct ? 'correct' : 'incorrect';
    if (!quiet) (correct ? sfx.correct : sfx.incorrect)();
    return correct;
  }

  function show(index) {
    step = index;
    steps.forEach((field, i) => { field.hidden = i !== index; });
    dots.forEach((dot, i) => { if (!dot.dataset.state || dot.dataset.state === 'current') dot.dataset.state = i === index ? 'current' : ''; });
    const done = answers[index] !== null;
    nextButton.hidden = !done;
    nextButton.firstChild.textContent = index === steps.length - 1 ? nextButton.dataset.finish : nextButton.dataset.next;
  }

  function finish(quiet) {
    form.hidden = true;
    result.hidden = false;
    const correct = steps.filter((field, i) => answers[i] === field.dataset.answer).length;
    const total = steps.length;
    dialog.querySelectorAll('[data-quiz-stars] span').forEach((star, i) => {
      star.style.setProperty('--n', String(i));
      if (i < correct) star.dataset.earned = ''; else delete star.dataset.earned;
    });
    dialog.querySelector('[data-quiz-score]').textContent = form.dataset.scoreTemplate.replace('{correct}', String(correct)).replace('{total}', String(total));
    const cheer = correct === total ? 3 : correct === 0 ? 0 : correct / total >= .5 ? 2 : 1;
    dialog.querySelector('[data-quiz-cheer]').textContent = cheers[cheer];
    if (!quiet) {
      sfx.chime();
      if (correct >= Math.ceil(total / 2) && !reduceMotion()) burst();
    }
    result.querySelector('[data-reset]').focus();
  }

  function burst() {
    const colors = ['#ffd36b', '#8ff0d0', '#ff8a65', '#9ad06b', '#f2a2d0'];
    const pieces = Array.from({ length: 48 }, (_, i) => {
      const piece = document.createElement('i');
      const angle = (i / 48) * Math.PI * 2;
      const distance = 160 + Math.random() * 260;
      piece.style.cssText = `background:${colors[i % colors.length]};--x:${Math.cos(angle) * distance}px;--y:${Math.sin(angle) * distance + 160}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * .12}s`;
      return piece;
    });
    confetti.replaceChildren(...pieces);
    setTimeout(() => confetti.replaceChildren(), 1400);
  }

  function reset() {
    answers = steps.map(() => null);
    for (const field of steps) {
      delete field.dataset.done;
      delete field.dataset.result;
      field.querySelector('[data-feedback]').hidden = true;
      for (const input of field.querySelectorAll('input')) {
        input.checked = false;
        input.disabled = false;
        delete input.closest('.quiz-choice').dataset.state;
      }
    }
    dots.forEach((dot) => { dot.dataset.state = ''; });
    form.hidden = false;
    result.hidden = true;
    show(0);
    save();
    steps[0].querySelector('input').focus();
  }

  // Restore answers after going back to this page.
  const saved = history.state?.folklore?.quiz;
  if (saved?.answers?.length === steps.length) {
    answers = saved.answers;
    steps.forEach((field, i) => { if (answers[i] !== null) grade(field, answers[i], true); });
  }
  const firstOpen = answers.findIndex((answer) => answer === null);
  show(firstOpen === -1 ? steps.length - 1 : firstOpen);
  if (firstOpen === -1) finish(true);

  form.addEventListener('change', (event) => {
    const input = event.target;
    const field = input.closest('fieldset');
    if (!field || field.dataset.done !== undefined) return;
    answers[steps.indexOf(field)] = input.value;
    grade(field, input.value, false);
    nextButton.hidden = false;
    save();
    setTimeout(() => nextButton.focus({ preventScroll: true }), 60);
  }, { signal });
  form.addEventListener('submit', (event) => event.preventDefault(), { signal });

  nextButton.addEventListener('click', () => {
    sfx.pop();
    if (step < steps.length - 1) {
      show(step + 1);
      steps[step].querySelector('input:not(:disabled)')?.focus();
    } else finish(false);
  }, { signal });
  result.querySelector('[data-reset]').addEventListener('click', reset, { signal });
  dialog.querySelectorAll('[data-quiz-close]').forEach((button) => button.addEventListener('click', () => dialog.close(), { signal }));
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); }, { signal });
  dialog.addEventListener('close', () => setAmbientDuck(1), { signal });
  signal.addEventListener('abort', () => { if (dialog.open) dialog.close(); });

  const openQuiz = () => {
    if (dialog.open) return;
    sfx.whoosh();
    setAmbientDuck(.5);
    dialog.showModal();
    if (result.hidden) steps[step].querySelector('input:not(:disabled)')?.focus() ?? nextButton.focus();
  };
  const inviteButton = panel.querySelector('[data-quiz-open]');
  inviteButton.hidden = false;
  inviteButton.addEventListener('click', openQuiz, { signal });
  return { open: openQuiz, panel };
}

/* ---------------- The quiz host who slides in ---------------- */
function mountGuide(quiz, book, signal) {
  const guide = document.querySelector('[data-quiz-guide]');
  const tab = document.querySelector('[data-guide-tab]');
  if (!guide || !quiz) return;
  // The reading stage isolates its layers, which would trap the guide's
  // z-index and let the footer paint over it on phones. Lift the guide and
  // its tab just outside the stage so they stay on top, close in tab order.
  const stage = guide.closest('.story-reading-stage');
  if (stage) stage.after(...[guide, tab].filter(Boolean));
  let state = 'waiting'; // waiting -> open -> later
  let hideTimer;

  const show = () => {
    if (state === 'open') return;
    state = 'open';
    clearTimeout(hideTimer);
    tab.hidden = true;
    guide.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => { guide.dataset.open = 'true'; }));
    sfx.chime();
  };
  const tuck = (thenTab) => {
    state = 'later';
    guide.dataset.open = 'false';
    hideTimer = setTimeout(() => {
      guide.hidden = true;
      if (thenTab) tab.hidden = false;
    }, 650);
  };

  book?.on((event) => { if (event === 'end' && state === 'waiting') setTimeout(show, 700); });
  const watch = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting) && state === 'waiting') show();
  }, { threshold: .45 });
  watch.observe(quiz.panel);
  signal.addEventListener('abort', () => { watch.disconnect(); clearTimeout(hideTimer); });

  guide.querySelector('[data-quiz-start]').addEventListener('click', () => { tuck(true); quiz.open(); }, { signal });
  guide.querySelector('[data-quiz-later]').addEventListener('click', () => { tuck(true); sfx.pop(); }, { signal });
  tab.addEventListener('click', show, { signal });
  // Step aside while the narrator reads, so the words stay visible.
  document.querySelector('[data-narration]')?.addEventListener('play', () => { if (state === 'open') tuck(true); }, { signal });
}

/* ---------------- The magic ruin ---------------- */
function mountRuin(signal) {
  const ruin = document.querySelector('[data-ruin]');
  const hero = document.querySelector('.story-hero');
  const secrets = document.getElementById('story-secrets');
  if (!ruin) return;
  // The ruin stays on screen the whole time, the top of the page included.
  ruin.dataset.visible = 'true';
  if (hero) {
    const watch = new IntersectionObserver(([entry]) => {
      // The hero's moving paper rests while it is off screen.
      hero.toggleAttribute('data-offscreen', !entry.isIntersecting);
    }, { threshold: .15 });
    watch.observe(hero);
    signal.addEventListener('abort', () => watch.disconnect());
  }
  secrets?.addEventListener('toggle', (event) => {
    if (event.newState === 'open') {
      sfx.chime();
      ruin.dataset.visible = 'true';
    }
  }, { signal });
  signal.addEventListener('abort', () => { try { secrets?.hidePopover(); } catch { /* Already closed. */ } });
}

export function mountStory(signal) {
  const section = document.querySelector('[data-story-book]');
  let book = null;
  if (section) {
    try {
      book = mountBook(section, signal);
      mountReadAlong(section, book, signal);
    } catch (error) {
      // If anything goes wrong, the plain text stays readable.
      delete section.dataset.ready;
      console.error(error);
    }
  }
  const quiz = mountQuiz(signal);
  mountGuide(quiz, book, signal);
  mountRuin(signal);
}
