import test from 'node:test';
import assert from 'node:assert/strict';
import { mediaNames, validateCatalog } from '../src/lib/catalog.mjs';

const language = (audio) => ({
  title: 'A story', summary: 'A short description', community: 'Community',
  note: 'One recorded version.', alt: 'A drawing', body: ['A sentence.'], audio,
  quiz: Array.from({ length: 3 }, () => ({
    question: 'What happened?', choices: ['One', 'Two', 'Three'], answer: 1,
    explanation: 'The answer is two.',
  })),
});

const story = (slug = 'a-story') => ({
  slug, published: true, island: 'luzon', category: 'myths', order: 1,
  sources: [{ label: 'A book', url: 'https://example.org/book' }],
  image: `${slug}.webp`, imageCredit: 'An illustration',
  en: language(`${slug}-en.mp3`), fil: language(`${slug}-fil.mp3`),
});

test('release media includes both tracks and excludes drafts', () => {
  assert.deepEqual(mediaNames([story(), { slug: 'draft', published: false }]),
    ['a-story.webp', 'a-story-en.mp3', 'a-story-fil.mp3']);
});

test('published stories require both language versions and valid quiz answers', () => {
  const entry = story();
  delete entry.fil;
  assert.throws(() => validateCatalog([entry]), /a-story.*fil/);
  entry.fil = language('a-story-fil.mp3');
  entry.fil.quiz[1].answer = 9;
  assert.throws(() => validateCatalog([entry]), /a-story.*answer/);
});

test('rejects unsafe paths, non-web source links, and duplicate story slugs', () => {
  assert.throws(() => validateCatalog([{ ...story(), image: '../sample.webp' }]), /image/);
  assert.throws(() => validateCatalog([{ ...story(), sources: [{ label: 'A', url: 'javascript:alert(1)' }] }]), /sources/);
  assert.throws(() => validateCatalog([story(), story()]), /Duplicate/);
});

test('a work-in-progress draft can be saved ahead of translation and media', () => {
  assert.doesNotThrow(() => validateCatalog([{ slug: 'work-in-progress', published: false }]));
});
