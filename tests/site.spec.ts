import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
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

test('explores an island, changes category, and reads the story in Filipino', async ({ page, hasTouch }) => {
  await page.goto('/');
  const map = page.getByRole('navigation', { name: 'Island destinations' });
  const luzon = map.getByRole('link', { name: 'Luzon', exact: true });
  if (hasTouch) {
    const explore = page.getByRole('link', { name: 'Explore Luzon', exact: true });
    // Some browsers report a touch-generated click as a mouse event.
    await luzon.dispatchEvent('pointerdown', { pointerType: 'touch', button: 0 });
    await luzon.dispatchEvent('click', { detail: 1, button: 0 });
    await expect(page).toHaveURL('/');
    await expect(explore).toBeVisible();
    await page.keyboard.press('Escape');
    await luzon.tap();
    await explore.tap();
  } else {
    await luzon.click();
  }
  await expect(page).toHaveURL('/en/luzon/');
  await expect(page.getByRole('heading', { level: 1, name: 'Luzon' })).toBeVisible();
  await expect(page.locator('[data-island-intro]')).toBeVisible();
  await page.locator('#collections').getByRole('link', { name: /^Myths / }).click();
  await expect(page).toHaveURL('/en/luzon/myths/');
  await expect(page.getByRole('heading', { level: 1, name: 'Mythology' })).toBeVisible();

  const categories = page.getByRole('navigation', { name: 'Island navigation' });
  await categories.getByRole('link', { name: 'Legends', exact: true }).click();
  await expect(page).toHaveURL('/en/luzon/legends/');
  await expect(page.getByRole('heading', { level: 1, name: 'Legends' })).toBeVisible();

  const legend = published.find((entry) => entry.island === 'luzon' && entry.category === 'legends');
  if (!legend) {
    await expect(page.getByText('This collection has no published stories yet.')).toBeVisible();
    return;
  }
  const legendPath = `/en/stories/${legend.slug}/`;
  const storyLink = page.locator(`a.scene-link[href="${legendPath}"]`);
  await expect(storyLink).toHaveCount(1);
  await storyLink.click();
  await expect(page).toHaveURL(legendPath);
  await expect(page.getByRole('heading', { level: 1, name: legend.en.title })).toBeVisible();

  await page.getByRole('link', { name: 'Back to stories Luzon', exact: true }).click();
  await expect(page).toHaveURL(`/en/luzon/legends/#story-${legend.slug}`);
  await expect(page.locator(`#story-${legend.slug}`)).toBeInViewport();
  await page.locator(`#story-${legend.slug}`).getByRole('link', { name: /Read the story/ }).click();

  await page.getByRole('link', { name: 'Read this page in Filipino' }).click();
  await expect(page).toHaveURL(`/fil/stories/${legend.slug}/`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fil');
  await expect(page.locator('.story-reader').getByRole('heading', { name: 'Ang kuwento', exact: true })).toBeVisible();
});

test('turns one story page at a time and stops at the book boundaries', async ({ page }) => {
  await page.goto(bookStoryPath);
  const book = page.locator('.story-body[data-story-book]');
  const leaves = book.locator('[data-story-leaf]');
  const status = book.locator('[data-story-page-status]');
  const previous = book.getByRole('button', { name: 'Previous page', exact: true });
  const next = book.getByRole('button', { name: 'Next page', exact: true });
  const opening = leaves.getByText(bookOpening);
  const ending = leaves.getByText(bookEnding);

  await expect(book).toBeVisible();
  const count = await leaves.count();
  expect(count).toBeGreaterThan(1);
  const pageStatus = (number: number) => new RegExp(`\\b${number}\\s+of\\s+${count}\\b`, 'i');
  await expect(status).toHaveText(pageStatus(1));
  await expect(previous).toBeDisabled();
  await expect(opening).toBeVisible();
  await expect(ending).toBeHidden();

  await book.evaluate((element) => {
    let turns = 0;
    element.addEventListener('animationstart', (event) => {
      if (event.animationName === 'story-leaf-turn') element.setAttribute('data-test-book-turns', String(++turns));
    });
  });
  const turns = () => book.evaluate((element) => Number(element.getAttribute('data-test-book-turns')));
  await next.click();
  await expect(status).toHaveText(pageStatus(2));
  await expect(book.locator('[data-story-leaf]:visible')).toHaveCount(1);
  await expect(leaves.nth(1)).toBeVisible();
  await expect(opening).toBeHidden();
  await expect.poll(turns).toBeGreaterThan(0);

  const afterNext = await turns();
  await previous.click();
  await expect(status).toHaveText(pageStatus(1));
  await expect(opening).toBeVisible();
  await expect(previous).toBeDisabled();
  await expect.poll(turns).toBeGreaterThan(afterNext);

  for (let number = 2; number <= count; number++) {
    await next.click();
    await expect(status).toHaveText(pageStatus(number));
  }
  await expect(ending).toBeVisible();
  await expect(next).toBeDisabled();

  await page.goto(storyPath);
  await expect(status).toHaveText(/^Page 1 of /);
  await page.goBack();
  await expect(status).toHaveText(pageStatus(count));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await previous.click();
  await expect(status).toHaveText(pageStatus(count - 1));
  await expect(book.locator('.story-turn-layer')).toHaveCount(0);
});

test('grades story answers, then resets the quiz for another attempt', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await page.goto(storyPath);
  const quiz = page.locator('[data-quiz]');
  const questions = quiz.locator('fieldset');
  const score = quiz.locator('[data-quiz-score]');
  const checkAnswers = quiz.getByRole('button', { name: 'Check answers' });
  await expect(questions).toHaveCount(3);
  await expect(score).toHaveAttribute('role', 'status');

  await checkAnswers.click();
  await expect(score).toHaveText('Choose an answer for every question.');
  await expect(questions.first().getByRole('radio').first()).toBeFocused();

  for (const [index, item] of sample.en.quiz.entries()) {
    const choice = index === 1 ? (item.answer + 1) % item.choices.length : item.answer;
    await questions.nth(index).getByRole('radio').nth(choice).check();
  }
  await checkAnswers.click();
  await expect(score).toHaveText('2 of 3 correct');

  await page.getByRole('link', { name: 'Find a story', exact: true }).first().click();
  await expect(page).toHaveURL('/en/stories/');
  await page.goBack();
  await expect(page).toHaveURL(storyPath);
  await expect(quiz.locator('input[type="radio"]:checked')).toHaveCount(3);
  await expect(score).toHaveText('2 of 3 correct');

  await quiz.getByRole('button', { name: 'Try again' }).click();
  await expect(quiz.locator('input[type="radio"]:checked')).toHaveCount(0);
  await expect(score).toBeEmpty();
  await expect(questions.first().getByRole('radio').first()).toBeFocused();

  for (const [index, item] of sample.en.quiz.entries()) {
    await questions.nth(index).getByRole('radio').nth(item.answer).check();
  }
  await checkAnswers.click();
  await expect(score).toHaveText('3 of 3 correct');
});

test('filters stories by title and recovers from an empty search', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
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
  await expect(page.getByRole('status')).toHaveText('1 story');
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
  await page.getByRole('link', { name: 'Back to map', exact: true }).click();
  await expect(page).toHaveURL('/en/');
});

test('serves every localized story and its narration, with the expected release headers', async ({ request }) => {
  for (const locale of ['en', 'fil']) {
    for (const island of ['luzon', 'visayas', 'mindanao']) {
      expect((await request.get(`/${locale}/${island}/`)).status()).toBe(200);
      for (const category of ['myths', 'legends']) {
        const categoryPage = await request.get(`/${locale}/${island}/${category}/`);
        expect(categoryPage.status()).toBe(200);
        if (published.some((entry) => entry.island === island && entry.category === category)) {
          const html = await categoryPage.text();
          expect(html).toContain(`/art/journey-${island}.webp`);
          expect(html).toContain(`/art/journey-${island}-phone.webp`);
        }
      }
    }
    for (const entry of published) {
      const story = await request.get(`/${locale}/stories/${entry.slug}/`);
      expect(story.status()).toBe(200);
      expect(await story.text()).toContain(`lang="${locale}"`);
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

test('persists reading choices and keeps the local narration playable', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await page.goto(storyPath);
  await page.getByLabel('Reading options').click();
  await page.getByLabel('Larger text').check();
  await page.getByLabel('High contrast').check();
  await page.getByLabel('Reduce motion').check();
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/reading-large/);
  await expect(page.locator('html')).toHaveClass(/reading-contrast/);
  await expect(page.locator('html')).toHaveClass(/reading-motion/);
  const seconds = await page.locator('audio[data-narration]').evaluate((audio: HTMLAudioElement) => new Promise<number>((resolve, reject) => {
    audio.addEventListener('loadedmetadata', () => resolve(audio.duration), { once: true });
    audio.addEventListener('error', () => reject(audio.error), { once: true });
    audio.preload = 'metadata';
    audio.load();
  }));
  expect(seconds).toBeGreaterThan(20);
});

test('hides the preview during desktop coastline navigation', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'Direct desktop coastline navigation.');
  await page.goto('/en/');
  const coast = page.locator('svg a[data-map-link="luzon"] .coast-shape');
  const point = await coast.evaluate((shape: SVGGeometryElement) => {
    const point = new DOMPoint(224, 129).matrixTransform(shape.getScreenCTM()!);
    return { x: point.x, y: point.y };
  });
  await page.mouse.move(point.x, point.y);
  await expect(page.locator('[data-map-preview="luzon"]')).toBeVisible();

  await page.locator('[data-map]').evaluate((map) => {
    const previews = Array.from(map.querySelectorAll('[data-map-preview]'));
    const recordPreview = () => {
      if (!map.classList.contains('map-leaving')) return;
      if (previews.some((preview) => preview.getClientRects().length > 0 &&
        getComputedStyle(preview).visibility === 'visible')) {
        sessionStorage.setItem('test-map-leaving-preview', 'visible');
      } else if (!sessionStorage.getItem('test-map-leaving-preview')) {
        sessionStorage.setItem('test-map-leaving-preview', 'hidden');
      }
    };
    new MutationObserver(recordPreview).observe(map, { attributes: true, subtree: true });
  });
  await page.mouse.click(point.x, point.y);
  await expect(page).toHaveURL('/en/luzon/');
  expect(await page.evaluate(() => sessionStorage.getItem('test-map-leaving-preview'))).toBe('hidden');
  await expect(page.getByRole('heading', { level: 1, name: 'Luzon' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Island navigation' }).getByRole('link', { name: 'Back to map' }).click();
  await expect(page).toHaveURL('/en/');
});

test('opens the touch preview while the map landscape is still loading', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'Touch map behavior.');
  let releaseImage!: () => void;
  const imageReady = new Promise<void>((resolve) => { releaseImage = resolve; });
  await page.route('**/art/lantern-coast-phone.webp', async (route) => {
    await imageReady;
    await route.continue();
  });
  try {
    await page.goto('/en/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: 'Luzon', exact: true }).tap();
    await expect(page.getByRole('link', { name: 'Explore Luzon', exact: true })).toBeVisible();
    await expect(page).toHaveURL('/en/');
  } finally {
    releaseImage();
  }
});

test('keeps the music dock at the bottom right while scrolling', async ({ page }) => {
  await page.goto('/en/');
  const dock = page.locator('[data-music-menu]');
  const summary = dock.locator(':scope > summary');
  await expect(summary).toBeInViewport({ ratio: 1 });
  await expect(dock).toHaveJSProperty('open', false);
  const bounds = (await summary.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(viewport.width - (bounds.x + bounds.width)).toBeLessThan(64);
  expect(viewport.height - (bounds.y + bounds.height)).toBeLessThan(64);

  await page.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect(summary).toBeInViewport({ ratio: 1 });
  expect(await summary.boundingBox()).toEqual(bounds);
  await summary.click();
  await expect(dock.locator('[data-music-player]')).toBeInViewport({ ratio: 1 });
});

test('starts background music only on request and wraps through the tracks', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('[data-music-menu] > summary').click();
  const audio = page.locator('audio[data-background-music]');
  const title = page.locator('[data-music-title]');
  const play = page.getByRole('button', { name: 'Play background music', exact: true });
  const pause = page.getByRole('button', { name: 'Pause background music', exact: true });
  const previous = page.getByRole('button', { name: 'Previous track', exact: true });
  const next = page.getByRole('button', { name: 'Next track', exact: true });

  await expect(audio).toHaveJSProperty('paused', true);
  await expect(title).toHaveText('Lantern Light');
  await play.click();
  await expect(pause).toBeVisible();
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.currentTime)).toBeGreaterThan(0);
  const firstTrack = await audio.evaluate((element: HTMLAudioElement) => element.currentSrc);

  await previous.click();
  await expect(title).toHaveText('Forest at Dawn');
  await expect(audio).not.toHaveJSProperty('currentSrc', firstTrack);
  await next.click();
  await expect(title).toHaveText('Lantern Light');
  await expect(audio).toHaveJSProperty('currentSrc', firstTrack);
  await next.click();
  await expect(title).toHaveText('River of Stars');
  await expect(audio).not.toHaveJSProperty('currentSrc', firstTrack);
  await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.duration)).toBeGreaterThan(1);
  await audio.evaluate((element: HTMLAudioElement) => { element.currentTime = element.duration - 0.15; });
  await expect(title).toHaveText('Forest at Dawn');
  await pause.click();
  await expect(play).toBeVisible();
  await expect(audio).toHaveJSProperty('paused', true);
});

test('keeps the same background music playing through map navigation and a language change', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('[data-music-menu] > summary').click();
  const audio = page.locator('audio[data-background-music]');
  await page.getByRole('button', { name: 'Play background music', exact: true }).click();
  const player = await audio.elementHandle();
  const time = () => audio.evaluate((element: HTMLAudioElement) => element.currentTime);
  await expect.poll(time).toBeGreaterThan(0.15);
  await audio.evaluate((element: HTMLAudioElement) => { element.currentTime = 10; });
  await expect.poll(time).toBeGreaterThan(10);

  const startingTime = await time();
  const map = page.getByRole('navigation', { name: 'Island destinations' });
  await map.getByRole('link', { name: 'Luzon', exact: true }).press('Enter');
  await expect(page).toHaveURL('/en/luzon/');
  expect(await audio.evaluate((element, initial) => element === initial, player)).toBe(true);
  await expect.poll(time).toBeGreaterThan(startingTime);

  const islandTime = await time();
  await page.getByRole('navigation', { name: 'Island navigation' }).getByRole('link', { name: 'Back to map' }).click();
  await expect(page).toHaveURL('/en/');
  expect(await audio.evaluate((element, initial) => element === initial, player)).toBe(true);
  await expect.poll(time).toBeGreaterThan(islandTime);

  const mapTime = await time();
  await page.getByRole('link', { name: 'Read this page in Filipino' }).click();
  await expect(page).toHaveURL('/fil/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fil');
  expect(await audio.evaluate((element, initial) => element === initial, player)).toBe(true);
  await expect.poll(time).toBeGreaterThan(mapTime);
  await expect(audio).toHaveJSProperty('paused', false);
  await page.locator('[data-music-menu] > summary').click();
  await expect(page.getByRole('button', { name: 'I-pause ang musika', exact: true })).toBeVisible();
  await expect(page.locator('[data-music-title]')).toHaveText('Liwanag ng Parol');

  await page.goBack();
  await expect(page).toHaveURL('/en/');
  expect(await audio.evaluate((element, initial) => element === initial, player)).toBe(true);
  await page.goForward();
  await expect(page).toHaveURL('/fil/');
  expect(await audio.evaluate((element, initial) => element === initial, player)).toBe(true);
  await expect.poll(time).toBeGreaterThan(mapTime);
});

test('gives story narration priority over background music', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await page.goto(storyPath);
  await page.locator('[data-music-menu] > summary').click();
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

test('keeps the map preview available to hover and keyboard, and dismisses it with Escape', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'Mouse and keyboard behavior');
  await page.goto('/en/');
  const luzon = page.getByRole('link', { name: 'Luzon', exact: true });
  const explore = page.getByRole('link', { name: 'Explore Luzon', exact: true });
  await luzon.hover();
  await expect(explore).toBeVisible();
  const target = await explore.boundingBox();
  expect(target).not.toBeNull();
  await page.mouse.move(target!.x + target!.width / 2, target!.y + target!.height / 2, { steps: 20 });
  await expect(explore).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(explore).toBeHidden();
  await luzon.focus();
  await expect(explore).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(explore).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(luzon).toBeFocused();
  await expect(explore).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/en/luzon/');

  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/fil/');
  const mindanao = page.getByRole('link', { name: 'Mindanao', exact: true });
  await mindanao.hover();
  await expect(page.getByRole('link', { name: 'Tuklasin ang Mindanao', exact: true })).toBeVisible();
  await mindanao.click();
  await expect(page).toHaveURL('/fil/mindanao/');
});

test('keeps story scenes static with reduced motion and fits larger text in Filipino', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/fil/visayas/legends/');
  await page.getByLabel('Mga opsiyon sa pagbabasa').click();
  await page.getByLabel('Lakihan ang teksto').check();
  await page.getByLabel('Bawasan ang galaw').check();
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Tuklasin ang mga alamat', exact: true }).click();
  const scene = page.locator('[data-scene]').first();
  await expect(scene).toBeVisible();
  expect(await scene.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});

test('reveals alternating scenes along one waterfront and reverses the motion', async ({ page, hasTouch }) => {
  test.skip(published.filter((entry) => entry.island === 'luzon' && entry.category === 'myths').length < 2,
    'Requires two published Luzon myths.');
  await page.goto('/en/luzon/myths/');
  const title = page.getByRole('heading', { name: 'Mythology', exact: true });
  const titlePosition = () => title.evaluate((element) => getComputedStyle(element).transform);
  const scroll = (top: number) => page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top);
  const atTop = await titlePosition();
  await scroll(225);
  await expect.poll(titlePosition).not.toBe(atTop);
  await scroll(0);
  await expect.poll(titlePosition).toBe(atTop);

  const scenes = page.locator('.story-scene');
  const first = scenes.nth(0);
  const second = scenes.nth(1);
  const last = scenes.last();
  const firstArt = first.locator('img');
  await expect(second.locator('img')).not.toHaveAttribute('src', (await firstArt.getAttribute('src'))!);
  await expect(page.locator('.journey-waterfront img')).toHaveAttribute('src', '/art/journey-luzon.webp');
  const start = await first.evaluate((element) => element.getBoundingClientRect().top + scrollY);
  const height = page.viewportSize()!.height;
  const artOpacity = (scene = first) => scene.locator('.scene-art').evaluate((element) => Number(getComputedStyle(element).opacity));
  await scroll(start - height * .72);
  await expect.poll(artOpacity).toBeLessThan(.9);
  await scroll(start);
  await expect.poll(artOpacity).toBe(1);
  await expect(first.getByRole('link')).toBeInViewport();
  await expect(first.locator('.scene-copy')).toHaveCSS('background-image', 'none');
  await expect(page.locator('#stories .floating-lights i')).toHaveCount(12);
  await expect(page.locator('#stories')).toHaveAttribute('data-glow', 'playing');
  const firstHeight = (await first.boundingBox())!.height;
  await scroll(start + firstHeight - height * .13);
  await expect.poll(artOpacity).toBeLessThan(.9);
  await scroll(start);
  await expect.poll(artOpacity).toBe(1);
  const firstImage = (await firstArt.boundingBox())!;
  const firstCopy = (await first.locator('.scene-copy').boundingBox())!;
  if (hasTouch) expect(firstImage.y).toBeLessThan(firstCopy.y);
  else expect(firstImage.x).toBeLessThan(firstCopy.x);
  await scroll(await second.evaluate((element) => element.getBoundingClientRect().top + scrollY));
  await expect(second.getByRole('link')).toBeInViewport();
  await expect.poll(() => second.locator('.scene-art').evaluate((element) => Number(getComputedStyle(element).opacity))).toBe(1);
  const secondImage = (await second.locator('img').boundingBox())!;
  const secondCopy = (await second.locator('.scene-copy').boundingBox())!;
  if (hasTouch) expect(secondImage.y).toBeLessThan(secondCopy.y);
  else expect(secondImage.x).toBeGreaterThan(secondCopy.x);
  await scroll(await last.evaluate((element) => element.getBoundingClientRect().top + scrollY));
  await expect(last.getByRole('link')).toBeInViewport();
  await expect.poll(() => artOpacity(last)).toBe(1);
  await scroll(await page.evaluate(() => document.documentElement.scrollHeight));
  await expect.poll(() => artOpacity(last)).toBeLessThan(.95);
});

test('keeps the site motion preference active on category pages', async ({ page }) => {
  await page.goto('/en/luzon/myths/');
  await page.getByLabel('Reading options').click();
  await page.getByLabel('Reduce motion').check();
  await page.keyboard.press('Escape');
  const title = page.getByRole('heading', { name: 'Mythology', exact: true });
  const initial = await title.evaluate((element) => getComputedStyle(element).transform);
  await page.evaluate(async () => {
    scrollTo({ top: 230, behavior: 'instant' });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  expect(await title.evaluate((element) => getComputedStyle(element).transform)).toBe(initial);
});

test('keeps the story action visible when tabbing in a short landscape viewport', async ({ page, hasTouch }) => {
  test.skip(hasTouch || !published.some((entry) => entry.island === 'luzon' && entry.category === 'myths'),
    'Requires a keyboard viewport and one published Luzon myth.');
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/en/luzon/myths/');
  await page.getByRole('link', { name: 'Explore the myths', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Pause glow animation' })).toBeFocused();
  await page.keyboard.press('Tab');
  const scene = page.locator('.scene-link').first();
  await expect(scene).toBeFocused();
  await expect(scene).toBeInViewport({ ratio: 1 });
});

test('preserves light mode across pages, languages, and a reload', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(storyPath);
  const root = page.locator('html');
  const theme = page.locator('.site-header [data-theme-toggle]');
  const storyHero = page.locator('.story-hero[data-glow-region]');
  const scenery = storyHero.locator('.story-scenery');
  const lightMode = async () => {
    await expect(root).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('[data-glow-region]').first()).toHaveAttribute('data-glow', 'off');
    await expect(page.locator('[data-glow-region]:not([data-glow="off"])')).toHaveCount(0);
    await expect(page.locator('.floating-lights:visible')).toHaveCount(0);
  };

  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(storyHero).toHaveAttribute('data-glow', 'playing');
  await expect(storyHero.locator('.story-ambient-lamp')).toHaveCount(1);
  await expect(scenery).toHaveCSS('background-image', /\/art\/journey-.*\.webp/);
  await expect(theme).toHaveAccessibleName('Switch to light mode');
  await theme.click();
  await expect(theme).toHaveAccessibleName('Switch to dark mode');
  await lightMode();
  await expect(scenery).toHaveCSS('background-image', new RegExp(`/art/${sample.island}\\.webp`));
  await expect(storyHero.locator('.story-ambient-lamp')).toBeVisible();
  await expect(storyHero.locator('.story-lamp-light')).toBeHidden();

  await page.locator('.site-header .wordmark').click();
  await expect(page).toHaveURL('/en/');
  await lightMode();
  await page.getByRole('link', { name: 'Read this page in Filipino' }).click();
  await expect(page).toHaveURL('/fil/');
  await expect(root).toHaveAttribute('lang', 'fil');
  await lightMode();
  await page.reload();
  await lightMode();
  await page.goto('/en/luzon/myths/');
  await lightMode();
});

test('keeps full-screen story scenery and moving lights behind the quiz', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await page.goto(storyPath);
  const hero = page.locator('.story-hero[data-glow-region]');
  const stage = page.locator('.story-reading-stage[data-glow-region]');
  const scenery = stage.locator('.story-reading-scenery[data-glow-view]');
  const quiz = stage.locator('#story-reader').getByRole('button', { name: 'Check answers', exact: true });
  const theme = page.locator('[data-theme-toggle]');

  await expect(stage).toBeVisible();
  await quiz.scrollIntoViewIfNeeded();
  await expect(quiz).toBeInViewport();
  await expect(hero).not.toBeInViewport();
  await expect(hero).toHaveAttribute('data-glow', 'paused');
  await expect(stage).toHaveAttribute('data-glow', 'playing');
  await expect(scenery.locator('.floating-lights i').first()).toHaveCSS('animation-play-state', 'running');
  await expect(scenery).toHaveCSS('background-image', /\/art\/story-archive(?:-phone)?\.webp/);

  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  await expect(scenery).toBeInViewport();
  const bounds = (await scenery.boundingBox())!;
  expect(Math.abs(bounds.y)).toBeLessThan(2);
  expect(bounds.width).toBeGreaterThanOrEqual(viewport.width - 2);
  expect(bounds.height).toBeGreaterThanOrEqual(viewport.height - 2);

  await theme.click();
  await quiz.scrollIntoViewIfNeeded();
  await expect(scenery).toHaveCSS('background-image', /\/art\/story-archive-day(?:-phone)?\.webp/);
  await expect(stage).toHaveAttribute('data-glow', 'off');
  await expect(hero).toHaveAttribute('data-glow', 'off');
  await expect(page.locator('.floating-lights:visible')).toHaveCount(0);
});

test('shares glow pause between the story hero and reader and respects reduced motion', async ({ page }) => {
  test.skip(!sample, 'Requires one published story.');
  await page.goto(storyPath);
  const heroControl = page.locator('.story-hero [data-glow-control]');
  const stage = page.locator('.story-reading-stage[data-glow-region]');
  const readerControl = stage.locator('.audio-panel [data-glow-control]');

  await expect(readerControl).toHaveAccessibleName('Pause glow animation');
  await readerControl.click();
  await expect(readerControl).toHaveAccessibleName('Resume glow animation');
  await expect(heroControl).toHaveAccessibleName('Resume glow animation');
  await expect(stage).toHaveAttribute('data-glow', 'paused');
  await page.reload();
  await expect(readerControl).toHaveAccessibleName('Resume glow animation');
  await heroControl.click();
  await expect(readerControl).toHaveAccessibleName('Pause glow animation');
  await readerControl.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-glow', 'playing');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stage).toHaveAttribute('data-glow', 'paused');
  await expect(heroControl).toBeHidden();
  await expect(readerControl).toBeHidden();
  const mote = stage.locator('.story-reading-scenery .floating-lights i').first();
  await expect.poll(() => mote.evaluate((element) => element.getAnimations().some((animation) =>
    animation.playState === 'running'))).toBe(false);
});

test('keeps the landing glow visible and remembers a keyboard pause', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'Desktop keyboard and continuous animation timing.');
  await page.goto('/en/');
  const hero = page.locator('.home-hero');
  const halo = hero.locator('.home-glow');
  const theme = page.locator('[data-theme-toggle]');
  const pause = page.getByRole('button', { name: 'Pause glow animation' });
  const animated = () => hero.locator('.home-shimmer').evaluate((element) => {
    const animation = element.getAnimations()[0];
    return Number(animation?.currentTime ?? 0);
  });
  await expect(pause).toBeVisible();
  await expect(pause).toHaveText('');
  await expect(hero.locator('.floating-lights i')).toHaveCount(12);
  await expect.poll(animated, { timeout: 8000 }).toBeGreaterThan(5000);
  await pause.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Resume glow animation' })).toBeFocused();
  await expect(hero).toHaveAttribute('data-glow', 'paused');
  await expect(halo).toBeVisible();
  await theme.click();
  await expect(hero).toHaveAttribute('data-glow', 'off');
  await theme.click();
  await expect(hero).toHaveAttribute('data-glow', 'paused');
  await expect(page.getByRole('button', { name: 'Resume glow animation' })).toBeVisible();
  await page.reload();
  const resume = page.getByRole('button', { name: 'Resume glow animation' });
  await expect(resume).toBeVisible();
  await resume.click();
  await expect(hero).toHaveAttribute('data-glow', 'playing');
  await page.locator('#about').evaluate((element) => {
    element.style.minHeight = '110vh';
    scrollTo({ top: element.getBoundingClientRect().top + scrollY + 2, behavior: 'instant' });
  });
  await expect(hero).toHaveAttribute('data-glow', 'paused');
  await page.goto('/en/');
  await page.getByLabel('Reading options').click();
  const reduce = page.getByLabel('Reduce motion');
  await reduce.check();
  await expect(pause).toBeHidden();
  await expect(halo).toBeVisible();
  await reduce.uncheck();
  await page.evaluate(() => {
    localStorage.setItem('folklore-motion', 'true');
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await expect(pause).toBeHidden();
  await expect(reduce).toBeChecked();
  await reduce.uncheck();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await theme.click();
  await expect(hero).toHaveAttribute('data-glow', 'off');
  await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(hero).not.toHaveAttribute('data-glow', 'playing');
  await expect(pause).toBeHidden();
  await expect(halo).toBeVisible();
});

test('gives both language footers direct links to the map, story search, and About', async ({ page }) => {
  for (const locale of ['en', 'fil']) {
    await page.goto(`/${locale}/luzon/myths/`);
    const footer = page.getByRole('contentinfo').getByRole('navigation');
    await expect(footer.getByRole('link')).toHaveCount(3);
    for (const href of [`/${locale}/`, `/${locale}/stories/`, `/${locale}/#about`]) {
      await expect(footer.locator(`a[href="${href}"]`)).toBeVisible();
    }
  }
});

test('omits generic illustration-generation labels from the public website', async ({ page }) => {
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
  test('travels from the map to an illustrated story sequence', async ({ page }) => {
    await page.goto('/en/');
    await page.getByRole('link', { name: 'Visayas', exact: true }).click();
    await expect(page).toHaveURL('/en/visayas/');
    await page.locator('#collections').getByRole('link', { name: /^Myths / }).click();
    await expect(page).toHaveURL('/en/visayas/myths/');
    const scene = page.locator('[data-scene]').first();
    await expect(scene).toBeVisible();
    await expect(scene.getByRole('link')).toBeVisible();
  });

  test('keeps the story, language switch, and quiz answers readable', async ({ page }) => {
    await page.goto(bookStoryPath);
    const book = page.locator('.story-body[data-story-book]');
    const leafCount = await book.locator('[data-story-leaf]').count();
    expect(leafCount).toBeGreaterThan(1);
    await expect(book.locator('[data-story-leaf]:visible')).toHaveCount(leafCount);
    await expect(book.getByRole('heading', { name: 'The story', exact: true })).toBeVisible();
    await expect(book.getByText(bookOpening)).toBeVisible();
    await expect(book.getByText(bookEnding)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Read this page in Filipino' })).toBeVisible();
    const answer = page.getByText('Show answer', { exact: true }).first();
    await expect(answer).toBeVisible();
    await answer.click();
    await expect(answer.locator('..')).toHaveAttribute('open', '');
  });
});

const pages = [
  { name: 'home', path: '/' },
  { name: 'overview', path: '/fil/mindanao/' },
  { name: 'category', path: '/en/luzon/myths/' },
  ...(sample ? [{ name: 'story', path: storyPath }] : []),
  { name: 'search', path: '/en/stories/' },
];

for (const { name, path } of pages) {
  test(`${name} fits the viewport and passes automated accessibility checks`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    expect(overflow, 'Horizontal document overflow in pixels').toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
      .analyze();
    const failures = violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
    expect(failures).toEqual([]);
  });
}
