const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const islands = ['luzon', 'visayas', 'mindanao'];
export const categories = ['myths', 'legends'];
export const locales = ['en', 'fil'];

const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;

function publicSource(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateCatalog(entries) {
  const slugs = new Set();
  const filenames = new Set();
  for (const story of entries) {
    const require = (condition, field) => {
      if (!condition) throw new Error(`Story ${story?.slug ?? '(unknown)'}: invalid ${field}`);
    };
    require(story && typeof story.slug === 'string' && slugPattern.test(story.slug), 'slug');
    if (slugs.has(story.slug)) throw new Error(`Duplicate story slug: ${story.slug}`);
    slugs.add(story.slug);
    require(typeof story.published === 'boolean', 'publication status');
    if (!story.published) continue;

    require(islands.includes(story.island), 'island');
    require(categories.includes(story.category), 'category');
    require(Number.isSafeInteger(story.order) && story.order > 0, 'order');
    require(Array.isArray(story.sources) && story.sources.length > 0 && story.sources.every(
      (source) => source && nonempty(source.label) && nonempty(source.url) && publicSource(source.url),
    ), 'sources');
    require(typeof story.image === 'string' && /^[a-z0-9][a-z0-9-]*\.(webp|png|jpe?g)$/.test(story.image), 'image');
    require(nonempty(story.imageCredit), 'image credit');

    for (const locale of locales) {
      const words = story[locale];
      require(words && typeof words === 'object', locale);
      for (const field of ['title', 'summary', 'community', 'note', 'alt']) {
        require(nonempty(words[field]), `${locale}.${field}`);
      }
      require(Array.isArray(words.body) && words.body.length > 0 && words.body.every(nonempty), `${locale}.body`);
      require(typeof words.audio === 'string' && /^[a-z0-9][a-z0-9-]*\.mp3$/.test(words.audio), `${locale}.audio`);
      require(Array.isArray(words.quiz) && words.quiz.length === 3, `${locale}.quiz`);
      for (const item of words.quiz) {
        require(item && nonempty(item.question) && nonempty(item.explanation), `${locale}.quiz prompt and feedback`);
        require(Array.isArray(item.choices) && item.choices.length === 3 && item.choices.every(nonempty) &&
          new Set(item.choices.map((choice) => choice.trim().toLowerCase())).size === 3, `${locale}.quiz choices`);
        require(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < item.choices.length, `${locale}.quiz answer`);
      }
    }
    for (const audio of [story.en.audio, story.fil.audio]) {
      require(!filenames.has(audio), 'unique narration file');
      filenames.add(audio);
    }
  }
}

export function mediaNames(entries) {
  return [...new Set(entries.filter((story) => story.published).flatMap(
    (story) => [story.image, story.en.audio, story.fil.audio],
  ))];
}
