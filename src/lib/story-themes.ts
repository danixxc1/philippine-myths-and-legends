// Each story's own look (plan 007): the cloth of its book cover, the foil the
// title is stamped in, a small stamped motif, and the sky behind the story page.
// The sky comes from the story's paper picture (story-art.ts), so there is one
// home for it. Stories without an entry use their island's look.
import type { Island } from './catalog.mjs';
import { storyArt } from './story-art';

export type Ink = 'gold' | 'silver';
export type Sky = 'night' | 'dusk' | 'dawn';
export interface StoryTheme {
  // Cover cloth: light, middle and dark shades.
  cloth: [string, string, string];
  ink: Ink;
  motif: string; // A key of `motifs` below.
  sky: Sky;
}

// Small line drawings, 24 x 24, stamped on the cover in the theme's ink.
export const motifs: Record<string, string> = {
  'sun-moon': '<circle cx="8" cy="12" r="3.6"/><path d="M8 5.2V3.6M8 20.4v-1.6M1.6 12h1.6M3.5 7.5l1.1 1.1M3.5 16.5l1.1-1.1M12.5 7.5l-1.1 1.1M12.5 16.5l-1.1-1.1"/><path d="M19 6.5a5.5 5.5 0 1 0 0 11 4.3 4.3 0 1 1 0-11z"/>',
  rice: '<path d="M12 21V6M12 9c-3-1-4-3-4-5 2 0 4 2 4 5zM12 13c3-1 4-3 4-5-2 0-4 2-4 5zM12 17c-3-1-4-3-4-5 2 0 4 2 4 5zM6 21h12"/>',
  cloud: '<path d="M6 16h12a3.5 3.5 0 0 0-1-6.8A5 5 0 0 0 7.4 9 3.6 3.6 0 0 0 6 16z"/><path d="M12 16v5M9 19l3 2 3-2"/>',
  volcano: '<path d="M2 21l7-11h6l7 11zM9 10l1.5 2.5L12 11l1.5 1.5L15 10"/><path d="M10 7c-1-2 1-3 0-5M14 7c1-2-1-3 0-5"/>',
  mountain: '<path d="M1.5 20l6-9 3.5 4 4-7 7.5 12z"/><path d="M5 20c1.5-2 3-2 4.5 0M17 6.5l1.2-2.2M19 8l2-1"/>',
  serpent: '<path d="M3 18c2-4 5-4 6 0s4 4 5 0 3-8 7-9"/><circle cx="19.5" cy="5" r="2.5"/><path d="M20.5 4.6h.01"/>',
  reed: '<path d="M9 21V4M15 21V4M9 9h6M9 15h6"/><path d="M9 4c-2-1-4-1-5 1M15 4c2-1 4-1 5 1"/><path d="M12 5v14" stroke-dasharray="1.5 2"/>',
  stars: '<path d="M12 3l1.8 4.2 4.5.4-3.4 3 1 4.4L12 12.7 8.1 15l1-4.4-3.4-3 4.5-.4z"/><path d="M4 18l.6 1.4L6 20l-1.4.6L4 22l-.6-1.4L2 20l1.4-.6zM20 16l.6 1.4L22 18l-1.4.6L20 20l-.6-1.4L18 18l1.4-.6z"/>',
  waves: '<path d="M2 9c2.5-2 5-2 7.5 0S14.5 11 17 9s3.5-1.5 5 0M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0M2 19c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0"/><path d="M12 6V2.5l3 1.5-3 1.5"/>',
  flame: '<path d="M12 21c-4 0-6-2.5-6-6 0-4 4-5 3.5-10 3 1.5 4.5 4 4 6.5 1-.6 1.6-1.6 1.6-3C17 10 18 12.5 18 15c0 3.5-2 6-6 6z"/><path d="M12 21c-1.6 0-2.6-1-2.6-2.6 0-1.8 2.6-3 2.6-4.6 1.2 1 2.6 2.6 2.6 4.6 0 1.6-1 2.6-2.6 2.6z"/>',
  earth: '<circle cx="12" cy="12" r="8.5"/><path d="M5 9c3 0 3 3 6 3s2 3 1 5M14 4c0 2 2 3 4 3M16 13c2 0 3 1 4 2"/>',
  crab: '<path d="M6 15c0-3.5 2.7-5 6-5s6 1.5 6 5z"/><path d="M6 13l-3-1M6 15.5l-3 1.5M18 13l3-1M18 15.5l3 1.5M9 10L7 6M15 10l2-4"/><path d="M7 6c-2-.5-3-2-2-3.5 1 1 2 1 2.5.5.5 1.5-.5 3-.5 3zM17 6c2-.5 3-2 2-3.5-1 1-2 1-2.5.5-.5 1.5.5 3 .5 3z"/>',
  dove: '<path d="M3 13c3-3 6-3 9-1l3-4c1-1 3-1 3.5.5L21 9l-2.5 1c0 4-3 7-7.5 7-3 0-5.5-1.5-8-4z"/><path d="M8 12c1-3 3-5 6-5.5-1 2-2 3.5-3.5 4.5"/><path d="M17.5 8.6h.01"/>',
  eclipse: '<circle cx="11" cy="12" r="6.5"/><path d="M14.2 6.2a6.5 6.5 0 0 1 0 11.6 6.5 6.5 0 0 0 0-11.6z"/><path d="M11 2.5V3.8M11 20.2v1.3M1.5 12h1.3M3.7 4.7l.9.9M3.7 19.3l.9-.9"/>',
  sarimanok: '<path d="M5 19c4 1 9 0 11-4 1.5-3 0-6 2-8l3 .5-3-2.5c-2-1-4 0-4.5 2-.5 3-3 4-6 3 1 2 3 3 5 3-3 1-6 0-7.5-2 0 3 1.5 6 0 8z"/><path d="M15 5c-.5-1.5 0-2.5 1-3 0 1 .5 1.5 1.5 1.5"/><path d="M10 19v2.5M13 18.5V21"/>',
};

const islandLooks: Record<Island, Omit<StoryTheme, 'sky'>> = {
  luzon: { cloth: ['#2f6049', '#1f4232', '#16301f'], ink: 'gold', motif: 'mountain' },
  visayas: { cloth: ['#2b5a78', '#1d3f57', '#142c3e'], ink: 'silver', motif: 'waves' },
  mindanao: { cloth: ['#7a3a3a', '#5a2629', '#3e191c'], ink: 'gold', motif: 'sarimanok' },
};

const looks: Record<string, Omit<StoryTheme, 'sky'>> = {
  // Luzon
  'sun-and-moon': { cloth: ['#2c3a6b', '#1d2750', '#131a38'], ink: 'silver', motif: 'sun-moon' },
  'dayapan-and-the-first-crops': { cloth: ['#8a5a2b', '#6b4220', '#4a2d15'], ink: 'gold', motif: 'rice' },
  'lumawig-on-earth': { cloth: ['#2f6a72', '#1f4e55', '#15363b'], ink: 'gold', motif: 'cloud' },
  'daragang-magayon': { cloth: ['#8e2f36', '#6a2128', '#4a161b'], ink: 'gold', motif: 'volcano' },
  'mariang-makiling': { cloth: ['#2f6049', '#1f4232', '#16301f'], ink: 'gold', motif: 'mountain' },
  // Visayas
  'bakunawa-seven-moons': { cloth: ['#1f4a63', '#163447', '#0e2230'], ink: 'silver', motif: 'serpent' },
  'sicalac-and-sicavay': { cloth: ['#5d6b2c', '#454f1f', '#2f3714'], ink: 'gold', motif: 'reed' },
  'tungkung-langit-and-alunsina': { cloth: ['#4a3a7a', '#352858', '#241b3d'], ink: 'silver', motif: 'stars' },
  'lake-danao': { cloth: ['#2b5a78', '#1d3f57', '#142c3e'], ink: 'silver', motif: 'waves' },
  'mount-kanlaon': { cloth: ['#5a3a30', '#432921', '#2d1b15'], ink: 'gold', motif: 'flame' },
  // Mindanao
  'blaan-creation': { cloth: ['#7a5a32', '#5c4224', '#3e2c17'], ink: 'gold', motif: 'earth' },
  'bukidnon-flood': { cloth: ['#2a6260', '#1c4746', '#123130'], ink: 'silver', motif: 'crab' },
  'children-of-the-limokon': { cloth: ['#4f6b3a', '#3a5029', '#27371b'], ink: 'gold', motif: 'dove' },
  'lake-lanao': { cloth: ['#3a3f78', '#2a2e59', '#1c1f3e'], ink: 'gold', motif: 'eclipse' },
  sarimanok: { cloth: ['#5e2f6e', '#462252', '#2f1638'], ink: 'gold', motif: 'sarimanok' },
};

const islandSky: Record<Island, Sky> = { luzon: 'dawn', visayas: 'night', mindanao: 'dusk' };

export function themeFor(slug: string, island: Island): StoryTheme {
  const look = looks[slug] ?? islandLooks[island];
  return { ...look, sky: storyArt[slug]?.sky ?? islandSky[island] };
}
