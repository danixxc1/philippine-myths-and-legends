import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

const records = new URL('../content/stories/', import.meta.url);
const published = readdirSync(records).filter((file) => file.endsWith('.json')).map((file) =>
  JSON.parse(readFileSync(new URL(file, records), 'utf8')),
).filter((entry) => entry.published);
const sample = published.find((entry) => entry.slug === 'mariang-makiling') ?? published[0];
const storyPath = sample ? `/en/stories/${sample.slug}/` : '/en/stories/';
const bookStoryPath = '/en/stories/sun-and-moon/';
const bookOpening = /Long ago, the Sun and the Moon could speak/;
const bookEnding = /those dark patches are the marks the sand left behind/;

// Most tests run with background music switched off and the first-visit music
// intro already seen, so neither autoplay nor the intro interferes.
async function quiet(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('folklore-music', 'off');
      sessionStorage.setItem('folklore-music-intro', '1');
    } catch { /* ignore */ }
  });
}

// On a mouse, the music button turns into the player as soon as it is hovered.
async function openMusic(page: Page, hasTouch: boolean) {
  const pill = page.locator('[data-music-pill]');
  if (hasTouch) await pill.click();
  else await pill.hover({ force: true });
  await expect(page.locator('[data-music-menu]')).toHaveAttribute('data-state', 'open');
}

async function nextUntil(page: Page, locator: ReturnType<Page['locator']>) {
  const next = page.getByRole('button', { name: 'Next page', exact: true });
  while (!(await locator.count()) && await next.isEnabled()) await next.click();
}

async function openBook(page: Page) {
  const book = page.locator('[data-book]');
  await book.scrollIntoViewIfNeeded();
  await expect(page.locator('[data-story-book]')).toHaveAttribute('data-ready', '');
  await expect(book).toHaveAttribute('data-state', 'open', { timeout: 5000 });
  return book;
}

test('travels from the map into an island journey with chapter stops', async ({ page }) => {
  await quiet(page);
  await page.goto('/en/');
  await page.getByRole('navigation', { name: 'Island destinations' }).getByRole('link', { name: 'Luzon', exact: true }).click();
  await expect(page).toHaveURL('/en/luzon/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Luzon');

  const stops = page.locator('.journey-stops');
  await stops.locator('a[data-stop="myths"]').click();
  await expect(page).toHaveURL(/#myths$/);
  await expect(stops.locator('a[data-stop="myths"]')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#myths [data-scene]').first()).toBeVisible();

  await stops.locator('a[data-stop="legends"]').click();
  await expect(stops.locator('a[data-stop="legends"]')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#legends [data-scene]').first()).toBeVisible();
});

test('pulls the map tab out and fades back to the map', async ({ page }) => {
  await quiet(page);
  await page.goto('/en/luzon/');
  // Note whether the tab was pulled out just before the page swaps.
  await page.evaluate(() => document.addEventListener('astro:before-swap', () => {
    sessionStorage.setItem('tab-pulled', String(document.querySelector('[data-map-flip]')?.hasAttribute('data-pulled')));
  }, { once: true }));
  await page.locator('[data-map-flip]').click();
  await expect(page).toHaveURL('/en/');
  expect(await page.evaluate(() => sessionStorage.getItem('tab-pulled'))).toBe('true');
  await expect(page.getByRole('heading', { level: 1, name: 'Philippine Myths & Legends' })).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(/map-fade/, { timeout: 3000 });
});

test('with reduced motion the map tab goes straight to the map', async ({ page }) => {
  await quiet(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/luzon/');
  const tab = page.locator('[data-map-flip]');
  await tab.click();
  await expect(page).toHaveURL('/en/');
  await expect(page.locator('html')).not.toHaveClass(/map-fade/);
});

test('gives every story on an island page its own paper picture, alternating sides', async ({ page, isMobile }) => {
  await quiet(page);
  for (const island of ['luzon', 'visayas', 'mindanao']) {
    await page.goto(`/en/${island}/`);
    const rows = page.locator('.story-scene');
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    await expect(page.locator('.story-scene .story-art')).toHaveCount(count);
    await expect(page.locator('.story-scene .scene-art img')).toHaveCount(0);
    if (isMobile) continue;
    // Art on the left, then on the right, across the whole page.
    for (let index = 0; index < Math.min(count, 4); index += 1) {
      const row = rows.nth(index);
      const art = (await row.locator('.scene-art').boundingBox())!;
      const copy = (await row.locator('.scene-copy').boundingBox())!;
      expect(art.x < copy.x).toBe(index % 2 === 0);
    }
  }
});

test('stops all story and pop-up art motion with reduced motion', async ({ page }) => {
  await quiet(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/luzon/');
  await page.locator('.story-scene').first().scrollIntoViewIfNeeded();
  const running = await page.evaluate(() => document.getAnimations()
    .filter((animation) => animation.playState === 'running')
    .filter((animation) => (animation.effect as KeyframeEffect)?.target?.closest?.('.story-art, .land-stage'))
    .length);
  expect(running).toBe(0);
});

test('walks Sulo down a footpath around the pictures to the dock at the shore', async ({ page }) => {
  await quiet(page);
  for (const island of ['luzon', 'visayas', 'mindanao']) {
    await page.goto(`/en/${island}/`);
    await expect(page.locator('.land-band')).toHaveCount(6);
    // Points along the path never land on a story picture or a pop-up scene.
    const hits = await page.evaluate(() => {
      const trail = document.querySelector('[data-trail] .trail-glow') as SVGPathElement;
      const svg = trail.ownerSVGElement!;
      const box = svg.getBoundingClientRect();
      const total = trail.getTotalLength();
      const art = Array.from(document.querySelectorAll('.land-stage, .story-scene .scene-art, .story-scene .scene-copy'), (element) => element.getBoundingClientRect());
      let count = 0;
      for (let length = 0; length < total; length += 20) {
        const point = trail.getPointAtLength(length);
        const x = box.left + point.x;
        const y = box.top + point.y;
        if (art.some((rect) => x > rect.left + 4 && x < rect.right - 4 && y > rect.top + 4 && y < rect.bottom - 4)) count += 1;
      }
      const end = trail.getPointAtLength(total);
      const dock = document.querySelector('[data-dock]')!.getBoundingClientRect();
      return { count, endX: box.left + end.x, dockX: dock.left + dock.width / 2 };
    });
    expect(hits.count).toBe(0);
    expect(Math.abs(hits.endX - hits.dockX)).toBeLessThan(4);
  }
});

test('sends old category links to the matching chapter of the journey', async ({ page }) => {
  await quiet(page);
  await page.goto('/en/visayas/legends/');
  await expect(page).toHaveURL('/en/visayas/#legends');
  await expect(page.locator('#legends')).toBeVisible();
});

test('opens the storybook, turns pages, and stops at the covers', async ({ page }) => {
  await quiet(page);
  await page.goto(bookStoryPath);
  await openBook(page);
  const previous = page.getByRole('button', { name: 'Previous page', exact: true });
  const next = page.getByRole('button', { name: 'Next page', exact: true });
  const status = page.locator('[data-story-page-status]');
  const spread = page.locator('[data-book-spread]');

  await expect(status).toHaveText(/^Page 1 of \d+$/);
  // On a two-page spread "Previous" can close the book; one page at a time has no cover.
  const spreads = (page.viewportSize()?.width ?? 0) > 800;
  if (spreads) await expect(previous).toBeEnabled();
  else await expect(previous).toBeDisabled();
  await expect(spread.locator('.book-title-page')).toBeVisible();
  const total = Number((await status.textContent())!.match(/of (\d+)/)![1]);
  expect(total).toBeGreaterThan(1);

  await nextUntil(page, spread.locator('.w[data-i="0"]'));
  await expect(spread).toContainText(bookOpening);
  const reached = Number((await status.textContent())!.match(/Page (\d+)/)![1]);
  for (let page_ = reached + 1; page_ <= total; page_ += 1) {
    await next.click();
    await expect(status).toHaveText(`Page ${page_} of ${total}`);
  }
  await expect(next).toBeDisabled();
  // The real page, not the copy on a leaf that may still be turning.
  await expect(spread.locator(':scope > .page:not(.leaf-static)').getByText('The End', { exact: true })).toBeVisible();
  await expect(page.locator('[data-book-spread]')).not.toContainText('Long ago');

  // Arrow keys turn pages while the book is on screen. Clicking may have
  // scrolled it away on a small phone, so bring it back first.
  await page.locator('[data-book]').scrollIntoViewIfNeeded();
  await page.keyboard.press('ArrowLeft');
  await expect(status).toHaveText(`Page ${total - 1} of ${total}`);
});

test('closes the book back to its cover, in the middle of the page', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 800, 'Phones show one page at a time and no cover.');
  await quiet(page);
  await page.goto(bookStoryPath);
  const book = await openBook(page);
  const stage = await page.locator('[data-book-stage]').boundingBox();
  await page.getByRole('button', { name: 'Previous page', exact: true }).click();
  await expect(book).toHaveAttribute('data-state', 'closed', { timeout: 4000 });
  await expect(page.locator('[data-story-page-status]')).toHaveText('Cover');
  // The closed cover sits in the middle of the stage, not off to the right.
  await expect.poll(async () => {
    const cover = await page.locator('.book-cover-face').boundingBox();
    return Math.abs(cover!.x + cover!.width / 2 - (stage!.x + stage!.width / 2));
  }).toBeLessThan(24);
  await page.getByRole('button', { name: 'Next page', exact: true }).click();
  await expect(book).toHaveAttribute('data-state', 'open', { timeout: 4000 });
  await expect(page.locator('[data-book-spread] .book-title-page')).toBeVisible();
});

test('turning a page by hand stops the narrator', async ({ page }) => {
  await quiet(page);
  await page.goto(bookStoryPath);
  await openBook(page);
  const narration = page.locator('audio[data-narration]');
  await page.getByRole('button', { name: 'Play the story' }).click();
  await expect(narration).toHaveJSProperty('paused', false);
  const status = page.locator('[data-story-page-status]');
  const before = await status.textContent();
  await page.getByRole('button', { name: 'Next page', exact: true }).click();
  await expect(narration).toHaveJSProperty('paused', true);
  await expect(status).not.toHaveText(before!);
});

test('lights up the spoken word when a child taps it', async ({ page }) => {
  await quiet(page);
  await page.goto(bookStoryPath);
  await openBook(page);
  const narration = page.locator('audio[data-narration]');
  const word = page.locator('[data-book-spread] .w[data-i="12"]');
  await nextUntil(page, word);
  await word.click();
  await expect(narration).toHaveJSProperty('paused', false);
  await expect(page.locator('[data-story-book]')).toHaveAttribute('data-playing', 'true');
  await expect(page.locator('[data-book-spread] .w.is-current')).toHaveCount(1);
  await expect.poll(() => page.locator('[data-book-spread] .w.is-read').count()).toBeGreaterThan(5);

  await page.getByRole('button', { name: 'Pause the story' }).click();
  await expect(narration).toHaveJSProperty('paused', true);
  const speed = page.locator('[data-narration-speed]');
  await speed.click();
  await expect(narration).toHaveJSProperty('playbackRate', 0.85);
});

test('a tapped word past the first pages starts the voice there and keeps the page', async ({ page }) => {
  await quiet(page);
  await page.goto(bookStoryPath);
  await openBook(page);
  // Go past the title page to text pages, but not to the end, where the story
  // friend slides in over the book.
  const status = page.locator('[data-story-page-status]');
  await page.getByRole('button', { name: 'Next page', exact: true }).click();
  await expect(status).toHaveText(/^Page 2 /);
  const shown = await status.textContent();
  const words = page.locator('[data-book-spread] > .page:not(.leaf-static) .w[data-i]');
  // A word in the middle of the page, so the voice stays on it for a while.
  const word = words.nth(Math.floor((await words.count()) / 2));
  const index = Number(await word.getAttribute('data-i'));
  const timings = JSON.parse((await page.locator('[data-narration-timings]').textContent())!);
  await word.click();
  const narration = page.locator('audio[data-narration]');
  await expect(narration).toHaveJSProperty('paused', false);
  // Plays from the local copy (the CSP allows blob: media), from the tapped word.
  await expect.poll(() => narration.evaluate((audio: HTMLAudioElement) => audio.src.startsWith('blob:'))).toBe(true);
  const time = await narration.evaluate((audio: HTMLAudioElement) => audio.currentTime);
  expect(time).toBeGreaterThanOrEqual(timings[index][0] - .1);
  expect(time).toBeLessThan(timings[index][0] + 6);
  // The book stays on this page; it is not pulled back to the start.
  await expect(status).toHaveText(shown!);
  await page.getByRole('button', { name: 'Pause the story' }).click();
});

test('only the glowing corner turns the page, and the leaf lands before it goes', async ({ page }) => {
  await quiet(page);
  await page.goto(bookStoryPath);
  await openBook(page);
  const status = page.locator('[data-story-page-status]');
  const before = await status.textContent();
  // A click on the page itself (a missed word) does not turn it.
  await page.locator('[data-book-spread] > .page').last().click({ position: { x: 40, y: 60 } });
  await expect(status).toHaveText(before!);
  await page.getByRole('button', { name: 'Turn the page' }).click();
  await expect(status).not.toHaveText(before!);
  // The turning leaf is taken away once its animation ends.
  await expect(page.locator('[data-book-spread] .leaf')).toHaveCount(0, { timeout: 2500 });
  await page.getByRole('button', { name: 'Turn back a page' }).click();
  await expect(status).toHaveText(before!);
});

test('"Read the story" opens a book the reader closed', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) <= 800, 'Phones show one page at a time and no cover.');
  await quiet(page);
  await page.goto(bookStoryPath);
  const book = await openBook(page);
  await page.getByRole('button', { name: 'Previous page', exact: true }).click();
  await expect(book).toHaveAttribute('data-state', 'closed', { timeout: 4000 });
  await page.evaluate(() => scrollTo(0, 0));
  await page.locator('.story-reader-link').click();
  await expect(book).toHaveAttribute('data-state', 'open', { timeout: 5000 });
});

test('runs the quiz one question at a time with instant feedback', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await quiet(page);
  await page.goto(storyPath);
  const panel = page.locator('[data-quiz-section]');
  await panel.scrollIntoViewIfNeeded();
  await panel.getByRole('button', { name: 'Start quiz' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  const questions = sample.en.quiz;
  for (const [index, question] of questions.entries()) {
    const step = dialog.locator(`fieldset[data-step="${index}"]`);
    await expect(step).toBeVisible();
    const wrong = (question.answer + 1) % question.choices.length;
    const pick = index === 0 ? wrong : question.answer;
    await step.locator('.quiz-choice').nth(pick).click();
    await expect(step).toHaveAttribute('data-result', index === 0 ? 'incorrect' : 'correct');
    await expect(step.locator('.quiz-choice').nth(question.answer)).toHaveAttribute('data-state', 'correct');
    await expect(step.locator('[data-feedback]')).toBeVisible();
    await dialog.locator('[data-quiz-next]').click();
  }
  await expect(dialog.locator('[data-quiz-score]')).toHaveText(`${questions.length - 1} of ${questions.length} correct`);
  await expect(dialog.locator('[data-quiz-stars] [data-earned]')).toHaveCount(questions.length - 1);

  await dialog.getByRole('button', { name: 'Try again' }).click();
  await expect(dialog.locator('fieldset[data-step="0"]')).toBeVisible();
  await expect(dialog.locator('fieldset[data-step="0"]')).not.toHaveAttribute('data-result');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('a story friend slides in at the end of the book and can wait for later', async ({ page }) => {
  await quiet(page);
  await page.goto(bookStoryPath);
  await openBook(page);
  const next = page.getByRole('button', { name: 'Next page', exact: true });
  while (await next.isEnabled()) await next.click();
  const guide = page.locator('[data-quiz-guide]');
  await expect(guide).toHaveAttribute('data-open', 'true');
  await expect(guide).toContainText('the Moon');
  await guide.getByRole('button', { name: 'Maybe later' }).click();
  const tab = page.locator('[data-guide-tab]');
  await expect(tab).toBeVisible();
  await tab.click();
  await expect(guide).toHaveAttribute('data-open', 'true');
  await guide.getByRole('button', { name: 'Start quiz' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('hides the story sources inside the magic ruin', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await quiet(page);
  await page.goto(storyPath);
  const ruin = page.getByRole('button', { name: 'Where this story comes from' });
  await page.locator('[data-story-book]').scrollIntoViewIfNeeded();
  await expect(ruin).toBeVisible();
  await ruin.click();
  const secrets = page.locator('#story-secrets');
  await expect(secrets).toBeVisible();
  await expect(secrets.getByRole('heading', { name: 'Where this story comes from' })).toBeVisible();
  await expect(secrets.getByRole('link').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(secrets).toBeHidden();
});

test('turns the lantern into the light switch and keeps the choice', async ({ page }) => {
  await quiet(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/en/');
  const root = page.locator('html');
  const lantern = page.locator('.site-header [data-sulo]');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await lantern.click();
  await expect(root).toHaveAttribute('data-theme', 'light', { timeout: 5000 });

  await page.getByRole('navigation', { name: 'Island destinations' }).getByRole('link', { name: 'Mindanao', exact: true }).click();
  await expect(page).toHaveURL('/en/mindanao/');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.getByRole('link', { name: 'Read this page in Filipino' }).click();
  await expect(page).toHaveURL('/fil/mindanao/');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.locator('.site-header [data-sulo]').click();
  await expect(root).toHaveAttribute('data-theme', 'dark', { timeout: 5000 });
});

test('filters stories by title and recovers from an empty search', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await quiet(page);
  await page.goto('/en/stories/');
  const search = page.locator('#story-search');
  const results = page.locator('[data-search-item]:visible');
  const empty = page.locator('[data-no-results]');
  await expect(search).toBeVisible();
  await expect(results.first()).toBeVisible();
  const initialCount = await results.count();
  const island = page.getByLabel('Island group', { exact: true });
  const category = page.getByLabel('Story type', { exact: true });
  await island.selectOption(sample.island);
  await category.selectOption(sample.category);
  const filteredCount = published.filter((entry) => entry.island === sample.island && entry.category === sample.category).length;
  await expect(results).toHaveCount(filteredCount);

  await search.fill(sample.en.title);
  const result = results.locator(`a[href="${storyPath}"]`);
  await expect(result).toBeVisible();
  await result.click();
  await expect(page).toHaveURL(storyPath);
  await page.goBack();
  await expect(page).toHaveURL('/en/stories/');
  await expect(search).toHaveValue(sample.en.title);
  await expect(island).toHaveValue(sample.island);
  await expect(category).toHaveValue(sample.category);
  await expect(page.locator('main').getByRole('status')).toHaveText('1 story');
  await page.getByRole('button', { name: 'Clear search text' }).click();
  await expect(search).toBeFocused();
  await expect(results).toHaveCount(filteredCount);

  await search.fill('zzzz-no-such-story');
  await expect(results).toHaveCount(0);
  await expect(empty).toBeVisible();

  await page.getByRole('button', { name: 'Reset search' }).click();
  await expect(search).toBeFocused();
  await expect(results).toHaveCount(initialCount);
  await expect(empty).toBeHidden();
});

test('serves every localized story and its narration, with the expected release headers', async ({ request }) => {
  for (const locale of ['en', 'fil']) {
    for (const island of ['luzon', 'visayas', 'mindanao']) {
      const journey = await request.get(`/${locale}/${island}/`);
      expect(journey.status()).toBe(200);
      const html = await journey.text();
      // The land is drawn in code now, with a dock at the shore where the path ends.
      expect(html).toContain('data-land');
      expect(html).toContain('data-dock');
      for (const category of ['myths', 'legends']) {
        expect((await request.get(`/${locale}/${island}/${category}/`)).status()).toBe(200);
      }
    }
    for (const entry of published) {
      const story = await request.get(`/${locale}/stories/${entry.slug}/`);
      expect(story.status()).toBe(200);
      const html = await story.text();
      expect(html).toContain(`lang="${locale}"`);
      expect(html).toContain('data-narration-timings');
      expect(story.headers()['content-security-policy']).toContain("script-src 'self'");
      const narration = await request.get(`/media/stories/${entry[locale].audio}`, {
        headers: { Range: 'bytes=0-511' },
      });
      expect(narration.ok()).toBe(true);
      expect(narration.headers()['content-type']).toContain('audio/mpeg');
    }
  }
  expect((await request.get('/fil/stories/missing-test-story/')).status()).toBe(404);
  expect((await request.get('/.pages.yml')).status()).toBe(404);
});

test('persists reading choices and re-flows the book for larger text', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await quiet(page);
  await page.goto(storyPath);
  await openBook(page);
  const status = page.locator('[data-story-page-status]');
  const before = Number((await status.textContent())!.match(/of (\d+)/)![1]);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByLabel('Reading options').click();
  await page.getByLabel('Larger text').check();
  await expect.poll(async () => Number((await status.textContent())!.match(/of (\d+)/)![1])).toBeGreaterThanOrEqual(before);
  await page.getByLabel('High contrast').check();
  await page.getByLabel('Reduce motion').check();
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/reading-large/);
  await expect(page.locator('html')).toHaveClass(/reading-contrast/);
  await expect(page.locator('html')).toHaveClass(/reading-motion/);
  const seconds = await page.locator('audio[data-narration]').evaluate((audio: HTMLAudioElement) => new Promise<number>((resolve, reject) => {
    if (audio.duration) resolve(audio.duration);
    audio.addEventListener('loadedmetadata', () => resolve(audio.duration), { once: true });
    audio.addEventListener('error', () => reject(audio.error), { once: true });
    audio.load();
  }));
  expect(seconds).toBeGreaterThan(20);
});

test('shows first-time visitors where the music controls live', async ({ page }) => {
  await page.goto('/en/');
  // Music starts off: nothing plays until the visitor presses play.
  const menu = page.locator('[data-music-menu]');
  await expect(menu).toHaveAttribute('data-state', 'intro');
  await expect(page.locator('[data-music-status]')).toHaveText('Music is off. Press play to listen.');
  await expect(page.locator('audio[data-background-music]')).toHaveJSProperty('paused', true);
  await page.keyboard.press('Shift');
  await expect(page.locator('audio[data-background-music]')).toHaveJSProperty('paused', true);
  await expect(page.locator('[data-music-player]')).toBeInViewport();
  await expect(menu).toHaveAttribute('data-state', 'closed', { timeout: 7000 });
});

test('morphs the music button into the player and wraps through the tracks', async ({ page, hasTouch }) => {
  await quiet(page);
  await page.goto('/en/');
  await openMusic(page, hasTouch);
  const bounds = (await page.locator('[data-music-player]').boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(viewport.width - (bounds.x + bounds.width)).toBeLessThan(64);

  const audio = page.locator('audio[data-background-music]');
  const title = page.locator('[data-music-title]');
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(title).toHaveText('Lantern Light');
  await page.getByRole('button', { name: 'Play background music', exact: true }).click();
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.currentTime)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Previous track', exact: true }).click();
  await expect(title).toHaveText('Forest at Dawn');
  await page.getByRole('button', { name: 'Next track', exact: true }).click();
  await expect(title).toHaveText('Lantern Light');
  await page.getByRole('button', { name: 'Pause background music', exact: true }).click();
  await expect(audio).toHaveJSProperty('paused', true);
});

test('keeps the same music playing through island travel', async ({ page, hasTouch }) => {
  await quiet(page);
  await page.goto('/en/');
  await openMusic(page, hasTouch);
  const audio = page.locator('audio[data-background-music]');
  await page.getByRole('button', { name: 'Play background music', exact: true }).click();
  const player = await audio.elementHandle();
  const time = () => audio.evaluate((element: HTMLAudioElement) => element.currentTime);
  await expect.poll(time).toBeGreaterThan(0.15);

  await page.getByRole('navigation', { name: 'Island destinations' }).getByRole('link', { name: 'Luzon', exact: true }).press('Enter');
  await expect(page).toHaveURL('/en/luzon/');
  expect(await audio.evaluate((element, initial) => element === initial, player)).toBe(true);
  await expect(audio).toHaveJSProperty('paused', false);
});

test('gives story narration priority over background music', async ({ page, hasTouch }) => {
  test.skip(!sample, 'Requires one published story.');
  await quiet(page);
  await page.goto(storyPath);
  await openMusic(page, hasTouch);
  const music = page.locator('audio[data-background-music]');
  const narration = page.locator('audio[data-narration]');
  await page.getByRole('button', { name: 'Play background music', exact: true }).click();
  await expect(music).toHaveJSProperty('paused', false);

  await narration.evaluate((element: HTMLAudioElement) => element.play());
  await expect(narration).toHaveJSProperty('paused', false);
  await expect(music).toHaveJSProperty('paused', true);

  await narration.evaluate((element: HTMLAudioElement) => element.pause());
  await expect(music).toHaveJSProperty('paused', false);
});

test('gives both language footers direct links to the map, story search, and About', async ({ page }) => {
  await quiet(page);
  for (const locale of ['en', 'fil']) {
    await page.goto(`/${locale}/luzon/`);
    const footer = page.getByRole('contentinfo').getByRole('navigation');
    await expect(footer.getByRole('link')).toHaveCount(3);
    for (const href of [`/${locale}/`, `/${locale}/stories/`, `/${locale}/#about`]) {
      await expect(footer.locator(`a[href="${href}"]`)).toBeVisible();
    }
  }
});

test('omits generic illustration-generation labels from the public website', async ({ page }) => {
  await quiet(page);
  const artLabel = /AI-assisted illustration|AI-assisted pixel-art|tulong ng AI/i;
  for (const locale of ['en', 'fil']) {
    await page.goto(`/${locale}/`);
    await expect(page.locator('main')).not.toContainText(artLabel);
    if (sample) {
      await page.goto(`/${locale}/stories/${sample.slug}/`);
      await expect(page.locator('.story-context')).not.toContainText(artLabel);
    }
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('travels from the map to an island journey', async ({ page }) => {
    await page.goto('/en/');
    await page.getByRole('link', { name: 'Visayas', exact: true }).click();
    await expect(page).toHaveURL('/en/visayas/');
    const scene = page.locator('#myths [data-scene]').first();
    await expect(scene).toBeVisible();
    await expect(scene.getByRole('link')).toBeVisible();
  });

  test('keeps the story and quiz answers readable', async ({ page }) => {
    await page.goto(bookStoryPath);
    const text = page.locator('[data-story-text]');
    await expect(page.getByRole('heading', { name: 'The story', exact: true })).toBeVisible();
    await expect(text.getByText(bookOpening)).toBeVisible();
    await expect(text.getByText(bookEnding)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Read this page in Filipino' })).toBeVisible();
    const answer = page.getByText('Show answer', { exact: true }).first();
    await expect(answer).toBeVisible();
    await answer.click();
    await expect(answer.locator('..')).toHaveAttribute('open', '');
  });
});

const pages = [
  { name: 'home', path: '/' },
  { name: 'journey', path: '/fil/mindanao/' },
  ...(sample ? [{ name: 'story', path: storyPath }] : []),
  { name: 'search', path: '/en/stories/' },
];

for (const { name, path } of pages) {
  test(`${name} fits the viewport and passes automated accessibility checks`, async ({ page }) => {
    await quiet(page);
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    expect(overflow, 'Horizontal document overflow in pixels').toBeLessThanOrEqual(0);

    // Sections fade in as they scroll into view. Show them all and let the
    // fades finish, so contrast is measured on the settled colours.
    await page.evaluate(async () => {
      document.querySelectorAll('[data-reveal]').forEach((element) => element.classList.add('revealed'));
      await new Promise(requestAnimationFrame);
      await Promise.all(document.getAnimations().filter((animation) => animation instanceof CSSTransition).map((animation) => animation.finished.catch(() => {})));
    });

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
      .analyze();
    const failures = violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
    expect(failures).toEqual([]);
  });
}

test('shows the hidden ruin when a keyboard user tabs onto it', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await quiet(page);
  await page.goto(storyPath);
  const ruin = page.locator('[data-ruin]');
  await expect(ruin).not.toHaveAttribute('data-visible', 'true');
  await ruin.focus();
  await page.keyboard.press('Shift'); // Makes the browser treat focus as keyboard focus.
  await expect(ruin).toHaveCSS('opacity', '1');
});

test('keeps the narration slider big enough for small fingers', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await quiet(page);
  await page.goto(storyPath);
  const box = (await page.locator('[data-narration-progress]').boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test('sends no inline style attributes that the CSP would block', async ({ page, request }) => {
  for (const path of ['/en/', '/fil/', '/en/luzon/', storyPath]) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toMatch(/<[^>]+\sstyle=/);
  }
  await quiet(page);
  await page.goto('/en/');
  await expect(page.locator('[data-style]')).toHaveCount(0);
  const letter = page.locator('.title-letter').nth(2);
  expect(await letter.evaluate((element: HTMLElement) => element.style.getPropertyValue('--i'))).toBe('2');
});

test('keeps the header on screen while scrolling down', async ({ page }) => {
  await quiet(page);
  await page.goto('/en/luzon/');
  await page.mouse.wheel(0, 1600);
  await page.waitForTimeout(400);
  const header = page.locator('[data-site-header]');
  await expect(header).toHaveAttribute('data-scrolled', 'true');
  const box = (await header.boundingBox())!;
  expect(box.y).toBe(0);
  await expect(page.getByRole('link', { name: 'Find a story' }).first()).toBeInViewport();
});

test('opens reading options on hover and explains icons with tooltips', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Hover needs a mouse.');
  await quiet(page);
  await page.goto('/en/');
  const options = page.locator('[data-reading-options]');
  await page.locator('.reader-controls summary').hover();
  await expect(options).toHaveAttribute('open', '');
  await expect(page.getByRole('switch', { name: 'Larger text' })).toHaveAccessibleDescription('Bigger words, buttons and spacing');
  await page.mouse.move(200, 600);
  await expect(options).not.toHaveAttribute('open', '', { timeout: 2000 });

  // Keyboard focus shows the tooltip; Escape hides it without moving focus.
  const language = page.getByRole('link', { name: 'Read this page in Filipino' });
  await language.focus();
  await page.keyboard.press('Shift');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  const tip = page.getByRole('tooltip');
  await expect(tip).toHaveText('Read this page in Filipino');
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await expect(language).toBeFocused();
});

test('closes a tooltip when the pointer moves to the next button', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Hover needs a mouse.');
  await quiet(page);
  await page.goto('/en/');
  const tip = page.getByRole('tooltip');
  await page.getByRole('link', { name: 'Read this page in Filipino' }).hover();
  await expect(tip).toHaveText('Read this page in Filipino');
  // "Aa" opens its menu on hover and has no tip of its own while open.
  await page.locator('.reader-controls summary').hover();
  await expect(page.locator('[data-reading-options]')).toHaveAttribute('open', '');
  await expect(tip).toBeHidden();
});

test('shows Sulo\'s tooltip beside the lantern', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Hover needs a mouse.');
  await quiet(page);
  await page.goto('/en/');
  const sulo = page.locator('[data-sulo]');
  await sulo.hover();
  const tip = page.getByRole('tooltip');
  await expect(tip).toBeVisible();
  await expect(tip).toHaveAttribute('data-side', 'start');
  const tipBox = (await tip.boundingBox())!;
  const suloBox = (await sulo.boundingBox())!;
  expect(tipBox.x + tipBox.width).toBeLessThanOrEqual(suloBox.x + 1);
});

test('draws a slash on the sound effects button when effects are off', async ({ page, hasTouch }) => {
  await quiet(page);
  await page.goto('/en/stories/');
  const button = page.locator('[data-sound-toggle]');
  const slashWidth = () => button.evaluate((element) => Number(getComputedStyle(element, '::after').transform.match(/matrix\(([^,]+)/)?.[1] ?? 0));
  await openMusic(page, hasTouch);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(slashWidth).toBeGreaterThan(.5);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(slashWidth).toBeLessThan(.01);
});

test('the About Sulo makes the header lantern call out, and keeps still with reduced motion', async ({ page }) => {
  await quiet(page);
  await page.goto('/en/');
  const lantern = page.locator('.site-header [data-sulo]');
  const call = page.getByRole('button', { name: 'Show me where Sulo is at the top' });
  const theme = await page.locator('html').getAttribute('data-theme');
  await call.scrollIntoViewIfNeeded();
  await call.click();
  await expect(lantern).toHaveAttribute('data-calling', 'shake');
  await expect(lantern).not.toHaveAttribute('data-calling', /./, { timeout: 3000 });
  // The theme does not change: this is only a "here I am".
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme!);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await call.click();
  await expect(lantern).toHaveAttribute('data-calling', 'still');
  const running = await lantern.evaluate((element) => element.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);
  expect(running).toBe(0);
});

test('the home lantern and leaves sit on the picture, sway in a gust, and stand still with reduced motion', async ({ page }) => {
  await quiet(page);
  await page.goto('/en/');
  const hero = page.locator('[data-hero]');
  const lantern = page.locator('.hero-stage:visible .sway-lantern:visible').first();
  await expect(lantern.locator('img')).toHaveJSProperty('complete', true);
  // The stage copies the picture's cover crop, so it always fills the hero.
  const covers = await page.evaluate(() => {
    const scenery = document.querySelector('.home-scenery')!.getBoundingClientRect();
    const stage = [...document.querySelectorAll<HTMLElement>('.hero-stage')].find((element) => element.offsetParent)!;
    const box = stage.getBoundingClientRect();
    return box.width >= scenery.width - 1 && box.height >= scenery.height - 1;
  });
  expect(covers).toBe(true);
  await expect(hero).toHaveAttribute('data-gust', /[12]/, { timeout: 6000 });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.waitForTimeout(5000);
  await expect(hero).not.toHaveAttribute('data-gust', /./);
  const running = await page.locator('.home-scenery').evaluate((element) => element.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);
  expect(running).toBe(0);
});

test('the island journey pops up its scenes, ends at the sea with two islands, and flips back to the map', async ({ page }) => {
  await quiet(page);
  await page.goto('/en/visayas/');
  const stage = page.locator('.land-stage').nth(1);
  const fold = stage.locator('.plate-fold');
  // Before you reach it, the scene lies flat; in view, it stands up.
  await expect(fold).toHaveCSS('opacity', '0');
  await stage.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await expect.poll(() => fold.evaluate((element) => Number(getComputedStyle(element).opacity))).toBeGreaterThan(.9);

  // The trail ends at the sea: one Sulo (on the trail), and the two other islands.
  const end = page.locator('.journey-end');
  await expect(end.locator('img')).toHaveCount(0);
  await expect(end.getByRole('link', { name: /Luzon/ })).toHaveAttribute('href', '/en/luzon/');
  await expect(end.getByRole('link', { name: /Mindanao/ })).toHaveAttribute('href', '/en/mindanao/');

  // The pull tab turns the page back to the map.
  await page.getByRole('link', { name: 'Back to map', exact: true }).first().click();
  await expect(page).toHaveURL('/en/');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/visayas/');
  await page.locator('.land-stage').nth(1).evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(400);
  expect(await page.locator('.land-stage').nth(1).locator('.plate-fold').evaluate((element) => getComputedStyle(element).transform)).toBe('none');
  const running = await page.locator('.journey').evaluate((element) => element.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);
  expect(running).toBe(0);
});
