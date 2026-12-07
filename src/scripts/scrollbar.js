// An overlay scrollbar that floats over the page instead of taking up width.
// The native bar is hidden only where this one is shown (fine pointers),
// and wheel, keyboard, and touch scrolling stay fully native.

const root = document.documentElement;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
let bar;
let thumb;
let frame = 0;
let hideTimer;
let dragging;

function measure() {
  frame = 0;
  if (!bar) return;
  const viewport = root.clientHeight;
  const total = root.scrollHeight;
  const scrollable = total - viewport;
  bar.dataset.hidden = String(scrollable <= 2);
  if (scrollable <= 2) return;
  const track = bar.clientHeight;
  const size = Math.max(42, (viewport / total) * track);
  const offset = (scrollY / scrollable) * (track - size);
  thumb.style.height = `${size}px`;
  thumb.style.transform = `translateY(${offset}px)`;
}

const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };

function wake() {
  if (!bar) return;
  bar.dataset.active = 'true';
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (!dragging && !bar.matches(':hover')) bar.dataset.active = 'false';
  }, 1100);
}

function enable() {
  if (bar) return;
  root.classList.add('overlay-scroll');
  bar = document.createElement('div');
  bar.className = 'overlay-scrollbar';
  bar.setAttribute('aria-hidden', 'true');
  thumb = document.createElement('div');
  thumb.className = 'overlay-scrollbar-thumb';
  bar.append(thumb);
  document.body.append(bar);

  thumb.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    thumb.setPointerCapture(event.pointerId);
    dragging = { y: event.clientY, start: scrollY };
    bar.dataset.dragging = 'true';
  });
  thumb.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const track = bar.clientHeight - thumb.offsetHeight;
    const scrollable = root.scrollHeight - root.clientHeight;
    window.scrollTo({ top: dragging.start + ((event.clientY - dragging.y) / Math.max(1, track)) * scrollable, behavior: 'instant' });
  });
  const stop = () => {
    dragging = undefined;
    delete bar.dataset.dragging;
    wake();
  };
  thumb.addEventListener('pointerup', stop);
  thumb.addEventListener('pointercancel', stop);
  bar.addEventListener('pointerdown', (event) => {
    if (event.target !== bar) return;
    // Clicking the track jumps one screen toward the click.
    const rect = thumb.getBoundingClientRect();
    const direction = event.clientY < rect.top ? -1 : 1;
    window.scrollBy({ top: direction * root.clientHeight * .9, behavior: 'smooth' });
  });
  bar.addEventListener('pointerenter', wake);
  bar.addEventListener('pointerleave', wake);
  measure();
}

function disable() {
  if (!bar) return;
  bar.remove();
  bar = undefined;
  root.classList.remove('overlay-scroll');
}

function sync() {
  if (finePointer.matches) enable(); else disable();
  // Astro copies the new page's <html> attributes on every move between pages,
  // which drops this class and brings the browser's own bar back beside ours.
  if (bar) root.classList.add('overlay-scroll');
  schedule();
}

addEventListener('scroll', () => { schedule(); wake(); }, { passive: true });
addEventListener('resize', schedule, { passive: true });
addEventListener('pointermove', (event) => {
  if (bar && event.clientX > innerWidth - 28) wake();
}, { passive: true });
finePointer.addEventListener('change', sync);
new ResizeObserver(schedule).observe(document.documentElement);

export function mountScrollbar() {
  // Astro swaps the body on navigation, so re-attach the bar to the new body.
  if (bar && !document.body.contains(bar)) document.body.append(bar);
  sync();
}
