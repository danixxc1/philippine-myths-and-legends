let audio;
let panel;
let tracks;
let narration;
let index = 0;
let enabled = false;
let failed = false;
let playRequest = 0;

function renderMusic() {
  const button = panel.querySelector('[data-music-toggle]');
  const title = panel.querySelector('[data-music-title]');
  const status = panel.querySelector('[data-music-status]');
  const label = enabled ? panel.dataset.pause : panel.dataset.play;
  panel.closest('[data-music-menu]').dataset.enabled = String(enabled);
  button.setAttribute('aria-label', label);
  button.title = label;
  const trackTitle = tracks[index].title;
  if (title.textContent !== trackTitle) title.textContent = trackTitle;
  title.title = trackTitle;
  const message = failed ? panel.dataset.error : enabled && narration ? panel.dataset.waiting : '';
  if (status.textContent !== message) status.textContent = message;
}

function musicUnavailable() {
  enabled = false;
  failed = true;
  renderMusic();
}

function updatePlayback() {
  const request = ++playRequest;
  renderMusic();
  if (!enabled || narration) {
    audio.pause();
    return;
  }
  if (!audio.getAttribute('src')) audio.src = tracks[index].src;
  audio.play().catch((error) => {
    if (request === playRequest && error.name !== 'AbortError') musicUnavailable();
  });
}

function changeTrack(step) {
  index = (index + step + tracks.length) % tracks.length;
  failed = false;
  audio.src = tracks[index].src;
  updatePlayback();
}

export function mountMusic(signal) {
  const menu = document.querySelector('[data-music-menu]');
  const player = document.querySelector('[data-music-player]');
  const element = document.querySelector('[data-background-music]');
  if (!menu || !player || !element) return;

  panel = player;
  tracks = JSON.parse(panel.dataset.tracks);
  if (audio !== element) {
    audio = element;
    audio.addEventListener('ended', () => changeTrack(1));
    audio.addEventListener('error', musicUnavailable);
  }

  const toggle = panel.querySelector('[data-music-toggle]');
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    if (failed && enabled) audio.load();
    failed = false;
    updatePlayback();
  }, { signal });
  panel.querySelector('[data-music-previous]').addEventListener('click', () => changeTrack(-1), { signal });
  panel.querySelector('[data-music-next]').addEventListener('click', () => changeTrack(1), { signal });
  const summary = menu.querySelector('summary');
  summary.addEventListener('click', () => {
    if (!menu.open) document.querySelector('[data-reading-options]')?.removeAttribute('open');
  }, { signal });
  const closeOutside = (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  };
  document.addEventListener('pointerdown', closeOutside, { signal });
  document.addEventListener('focusin', closeOutside, { signal });
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.preventDefault();
    menu.open = false;
    summary.focus();
  }, { signal });

  for (const reader of document.querySelectorAll('[data-narration]')) {
    reader.addEventListener('play', () => {
      narration = reader;
      updatePlayback();
    }, { signal });
    const resume = () => {
      if (narration !== reader) return;
      narration = undefined;
      updatePlayback();
    };
    for (const event of ['pause', 'ended', 'error']) reader.addEventListener(event, resume, { signal });
  }

  if (narration && !narration.isConnected) {
    narration.pause();
    narration = undefined;
    updatePlayback();
  } else {
    renderMusic();
  }
  menu.hidden = false;
}
