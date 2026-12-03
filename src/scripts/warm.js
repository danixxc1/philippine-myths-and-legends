// Warm up the next page while the visitor is still looking at this one.
// The island zoom and the mist take about a second; starting the downloads
// then means the new page's styles and big background picture are ready when
// the mist clears, instead of popping in late.

const pages = new Map();
const hinted = new Set();

function hint(rel, href, as, media) {
  const key = `${rel}|${href}|${media || ''}`;
  if (hinted.has(key)) return;
  hinted.add(key);
  const link = document.createElement('link');
  link.rel = rel;
  link.href = href;
  if (as) link.as = as;
  if (media) link.media = media;
  if (as === 'image') link.fetchPriority = 'high';
  document.head.append(link);
}

function readPage(href) {
  const url = new URL(href, location.href);
  if (url.origin !== location.origin) return Promise.resolve(null);
  if (!pages.has(url.pathname)) {
    pages.set(url.pathname, fetch(url.pathname, { priority: 'high' })
      .then((response) => (response.ok ? response.text() : null))
      .then((html) => (html ? new DOMParser().parseFromString(html, 'text/html') : null))
      .catch(() => null));
  }
  return pages.get(url.pathname);
}

// Styles only: cheap, so this runs on hover.
export function warmPage(href) {
  readPage(href).then((page) => {
    if (!page) return;
    for (const sheet of page.querySelectorAll('link[rel="stylesheet"][href]')) hint('preload', sheet.getAttribute('href'), 'style');
  });
}

// Styles plus the page's main picture: runs once the visitor commits.
export function warmTrip(href) {
  readPage(href).then((page) => {
    if (!page) return;
    warmPage(href);
    const hero = page.querySelector('img[fetchpriority="high"]');
    if (!hero) return;
    const picture = hero.closest('picture');
    const match = picture && Array.from(picture.querySelectorAll('source[media][srcset]'))
      .find((source) => matchMedia(source.getAttribute('media')).matches);
    hint('preload', (match || hero).getAttribute(match ? 'srcset' : 'src'), 'image');
  });
}
