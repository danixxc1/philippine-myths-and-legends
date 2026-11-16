import { categories, islands } from '../src/lib/catalog.mjs';
import { listedMedia, readCatalog } from './read-catalog.mjs';

const stories = readCatalog().filter((story) => story.published);
const errors = listedMedia(stories).filter((file) => !file.valid).map((file) => `Missing or invalid media: ${file.name}`);
if (process.argv.includes('--launch')) {
  for (const island of islands) {
    for (const category of categories) {
      if (stories.filter((story) => story.island === island && story.category === category).length < 2) {
        errors.push(`Launch requires at least two published ${category} for ${island}.`);
      }
    }
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Release check passed for ${stories.length} bilingual stories and all required media.`);
}
