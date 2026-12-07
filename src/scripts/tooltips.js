// Small tooltips for anything marked data-tip. They open on mouse hover,
// on keyboard focus, and on a long press on touch screens, and close with
// Escape (WCAG 1.4.13: dismissible, hoverable, persistent).
// data-tip="text" shows that text. An empty data-tip shows the element's
// aria-label, but only when the element shows no words of its own (icon
// buttons, or links whose words are hidden on phones).
// data-tip-side="start" puts the tip beside the element, on its left (used
// by Sulo, so its tip never sits on another button or tip).

const HOVER_DELAY = 380;
const LONG_PRESS = 480;
let tip;
let owner;
let showTimer;
let hideTimer;
let pressTimer;
let pressStart;
let swallowClick = false;

function tipText(element) {
  // An open menu already explains itself.
  if (element.matches('details[open] > summary')) return '';
  if (element.dataset.tip) return element.dataset.tip;
  if (element.innerText.trim()) return '';
  return element.getAttribute('aria-label') || '';
}

function ensureTip() {
  if (tip && document.body.contains(tip)) return tip;
  tip = document.createElement('div');
  tip.className = 'site-tip';
  tip.id = 'site-tip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  tip.addEventListener('pointerenter', () => clearTimeout(hideTimer));
  tip.addEventListener('pointerleave', () => hide(120));
  document.body.append(tip);
  return tip;
}

function place(element) {
  const rect = element.getBoundingClientRect();
  const box = tip.getBoundingClientRect();
  const gap = 10;
  // Beside and just below the header row, so it covers no other button and
  // not Sulo's "Tap me!" hint either.
  const besideLeft = rect.left - 24 - box.width;
  if (element.dataset.tipSide === 'start' && besideLeft >= 8) {
    const top = Math.min(innerHeight - box.height - 8, rect.bottom + 6);
    tip.dataset.side = 'start';
    tip.style.setProperty('--tip-x', `${Math.round(besideLeft)}px`);
    tip.style.setProperty('--tip-y', `${Math.round(top)}px`);
    tip.style.setProperty('--tip-arrow-y', `${Math.round(Math.min(box.height / 2, 16))}px`);
    return;
  }
  const below = rect.bottom + gap + box.height < innerHeight;
  const top = below ? rect.bottom + gap : rect.top - gap - box.height;
  const left = Math.min(innerWidth - box.width - 8, Math.max(8, rect.left + rect.width / 2 - box.width / 2));
  tip.dataset.side = below ? 'below' : 'above';
  tip.style.setProperty('--tip-x', `${Math.round(left)}px`);
  tip.style.setProperty('--tip-y', `${Math.round(Math.max(8, top))}px`);
  tip.style.setProperty('--tip-arrow', `${Math.round(rect.left + rect.width / 2 - left)}px`);
}

function show(element) {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  const text = tipText(element);
  if (!text || !element.isConnected) {
    // A button with nothing to say still takes over: the old tip closes.
    if (owner && owner !== element) hide();
    return;
  }
  ensureTip();
  if (owner && owner !== element) owner.removeAttribute('aria-describedby');
  owner = element;
  tip.textContent = text;
  tip.hidden = false;
  tip.dataset.open = 'false';
  place(element);
  // Only link the tip for screen readers when it says more than the name.
  if (text !== element.getAttribute('aria-label')) element.setAttribute('aria-describedby', tip.id);
  requestAnimationFrame(() => { if (owner === element) tip.dataset.open = 'true'; });
}

function hide(delay = 0) {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  const close = () => {
    if (!tip) return;
    tip.hidden = true;
    tip.dataset.open = 'false';
    owner?.removeAttribute('aria-describedby');
    owner = undefined;
  };
  if (delay) hideTimer = setTimeout(close, delay);
  else close();
}

const target = (event) => event.target instanceof Element ? event.target.closest('[data-tip]') : null;

document.addEventListener('pointerover', (event) => {
  if (event.pointerType !== 'mouse') return;
  const element = target(event);
  if (!element) return;
  if (element === owner) {
    clearTimeout(hideTimer);
    return;
  }
  clearTimeout(showTimer);
  showTimer = setTimeout(() => show(element), owner ? 60 : HOVER_DELAY);
});
document.addEventListener('pointerout', (event) => {
  if (event.pointerType !== 'mouse') return;
  const element = target(event);
  if (!element || element.contains(event.relatedTarget)) return;
  clearTimeout(showTimer);
  if (element === owner && !(event.relatedTarget instanceof Node && tip?.contains(event.relatedTarget))) hide(120);
});

document.addEventListener('focusin', (event) => {
  const element = target(event);
  if (element && element.matches(':focus-visible')) show(element);
});
document.addEventListener('focusout', (event) => {
  if (target(event) === owner) hide();
});

// Long press on a touch screen shows the tip instead of pressing the button.
document.addEventListener('pointerdown', (event) => {
  if (owner && !target(event)) hide();
  if (event.pointerType === 'mouse') return;
  const element = target(event);
  if (!element) return;
  pressStart = [event.clientX, event.clientY];
  clearTimeout(pressTimer);
  pressTimer = setTimeout(() => {
    if (!tipText(element)) return;
    swallowClick = true;
    show(element);
    hide(2200);
  }, LONG_PRESS);
}, { passive: true });
const cancelPress = () => clearTimeout(pressTimer);
document.addEventListener('pointerup', cancelPress, { passive: true });
document.addEventListener('pointercancel', cancelPress, { passive: true });
document.addEventListener('pointermove', (event) => {
  if (pressStart && Math.hypot(event.clientX - pressStart[0], event.clientY - pressStart[1]) > 10) cancelPress();
}, { passive: true });
document.addEventListener('contextmenu', (event) => {
  if (swallowClick && target(event)) event.preventDefault();
});
document.addEventListener('click', (event) => {
  if (!swallowClick) return;
  swallowClick = false;
  if (target(event)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);

document.addEventListener('toggle', (event) => {
  if (owner && event.target instanceof HTMLDetailsElement && event.target.open && event.target.contains(owner)) hide();
}, true);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && owner) hide();
});
addEventListener('scroll', () => { if (owner) hide(); }, { passive: true });
document.addEventListener('astro:before-swap', () => hide());
