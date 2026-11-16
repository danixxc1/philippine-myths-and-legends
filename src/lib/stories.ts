import { validateCatalog } from './catalog.mjs';
import type { Category, Island, Story } from './catalog.mjs';

const records = Object.values(import.meta.glob('../../content/stories/*.json', {
  eager: true,
  import: 'default',
}));
validateCatalog(records);

export const stories = records
  .filter((story): story is Story => story.published)
  .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

export function collection(island: Island, category: Category) {
  return stories.filter((story) => story.island === island && story.category === category);
}
