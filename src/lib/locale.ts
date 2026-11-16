import type { Category, Island, Locale } from './catalog.mjs';

export const regions: Record<Island, { name: string; en: string; fil: string }> = {
  luzon: { name: 'Luzon', en: 'Mountain trails, old forests, and stories from the north.', fil: 'Mga landas sa bundok, matatandang gubat, at kuwento mula sa hilaga.' },
  visayas: { name: 'Visayas', en: 'Sea passages and stories carried from island to island.', fil: 'Mga lagusan sa dagat at kuwentong naglakbay mula isla hanggang isla.' },
  mindanao: { name: 'Mindanao', en: 'Highlands, lakes, and stories from many communities.', fil: 'Mga kabundukan, lawa, at kuwento mula sa maraming pamayanan.' },
};

export const words = {
  en: {
    site: 'Philippine Myths & Legends', homeLines: ['Philippine', 'Myths &', 'Legends'],
    homeIntro: 'Journey across the Philippines through stories passed down from one generation to the next.',
    mapTitle: 'Choose an island group', mapHint: 'Tap the map or choose a destination below.', browse: 'Browse stories',
    map: 'Back to map', mapNav: 'Island destinations', categoryNav: 'Story categories', skip: 'Skip to content',
    language: 'Filipino', languageLabel: 'Read this page in Filipino', reading: 'Reading options',
    larger: 'Larger text', contrast: 'High contrast', motion: 'Reduce motion',
    read: 'Read the story', story: 'The story', context: 'Where this story comes from', references: 'Sources and credits',
    listen: 'Listen to the story', narration: 'Synthetic narration', audioError: 'Audio is unavailable. You can read the full story below.',
    quiz: 'Try the story quiz', quizTip: 'Choose an answer for each question.', check: 'Check answers',
    retry: 'Try again', correct: 'Correct.', incorrect: 'Not quite.', selectAnswers: 'Choose an answer for every question.',
    score: '{correct} of {total} correct', backStories: 'Back to stories', previous: 'Previous story', next: 'Next story',
    search: 'Find a story', searchLabel: 'Search by title, island group, community, or category',
    searchPlaceholder: 'Try Bakunawa or Luzon', matches: '{count} stories', noMatches: 'No stories match. Try a different word or island group.',
    museum: 'About this project', credit: 'An educational project for Integrative Programming and Technologies 2.',
    sourcesBlurb: 'Each story names the community or place associated with its version and links to the sources used in the retelling.',
    generalMap: 'Map outlines from Natural Earth.', aboutIllustrations: 'The pixel-art scenes are AI-assisted illustrations created for this project.',
    illustration: 'Illustration', bottomMap: 'Explore another island', nothing: 'This collection has no published stories yet.',
    footer: 'Philippine Myths & Legends', welcome: 'Welcome to', storyHeading: 'Stories to explore',
  },
  fil: {
    site: 'Mga Mito at Alamat ng Pilipinas', homeLines: ['Mga Mito', 'at Alamat', 'ng Pilipinas'],
    homeIntro: 'Lakbayin ang Pilipinas sa mga kuwentong ipinasa mula sa isang henerasyon hanggang sa susunod.',
    mapTitle: 'Pumili ng pangkat ng mga pulo', mapHint: 'Pindutin ang mapa o pumili ng destinasyon sa ibaba.', browse: 'Tingnan ang mga kuwento',
    map: 'Bumalik sa mapa', mapNav: 'Mga destinasyon sa mapa', categoryNav: 'Mga uri ng kuwento', skip: 'Dumiretso sa nilalaman',
    language: 'English', languageLabel: 'Basahin ang pahinang ito sa Ingles', reading: 'Mga opsiyon sa pagbabasa',
    larger: 'Lakihan ang teksto', contrast: 'Palinawin ang kulay', motion: 'Bawasan ang galaw',
    read: 'Basahin ang kuwento', story: 'Ang kuwento', context: 'Pinagmulan ng kuwento', references: 'Mga sanggunian at kredito',
    listen: 'Pakinggan ang kuwento', narration: 'Sintetikong pagsasalaysay', audioError: 'Hindi mapatugtog ang audio. Mababasa sa ibaba ang buong kuwento.',
    quiz: 'Subukan ang maikling pagsusulit', quizTip: 'Pumili ng sagot sa bawat tanong.', check: 'Suriin ang mga sagot',
    retry: 'Subukan muli', correct: 'Tama.', incorrect: 'Subukan pa.', selectAnswers: 'Pumili ng sagot sa lahat ng tanong.',
    score: '{correct} sa {total} ang tama', backStories: 'Bumalik sa mga kuwento', previous: 'Naunang kuwento', next: 'Susunod na kuwento',
    search: 'Maghanap ng kuwento', searchLabel: 'Maghanap ayon sa pamagat, pangkat ng pulo, pamayanan, o uri',
    searchPlaceholder: 'Halimbawa, Bakunawa o Luzon', matches: '{count} kuwento', noMatches: 'Walang nahanap. Subukan ang ibang salita o pangkat ng pulo.',
    museum: 'Tungkol sa proyekto', credit: 'Isang proyektong pang-edukasyon para sa Integrative Programming and Technologies 2.',
    sourcesBlurb: 'Tinukoy sa bawat kuwento ang pamayanan o lugar na kaugnay ng bersiyon nito at ang mga sangguniang ginamit.',
    generalMap: 'Mula sa Natural Earth ang mga guhit ng mapa.', aboutIllustrations: 'Nilikha para sa proyektong ito ang mga larawang pixel art sa tulong ng AI.',
    illustration: 'Ilustrasyon', bottomMap: 'Tuklasin ang iba pang mga pulo', nothing: 'Wala pang nailalathalang kuwento sa koleksiyong ito.',
    footer: 'Mga Mito at Alamat ng Pilipinas', welcome: 'Maligayang pagdating sa', storyHeading: 'Mga kuwentong matutuklasan',
  },
} as const;

export const categoryName: Record<Locale, Record<Category, string>> = {
  en: { myths: 'Myths', legends: 'Legends' },
  fil: { myths: 'Mga Mito', legends: 'Mga Alamat' },
};

export const categoryHeading: Record<Locale, Record<Category, string>> = {
  en: { myths: 'Mythology', legends: 'Legends' },
  fil: { myths: 'Mitolohiya', legends: 'Mga Alamat' },
};

export function categoryIntro(locale: Locale, category: Category) {
  if (locale === 'fil') {
    return category === 'myths' ? 'Mga kuwento tungkol sa paglikha, kalangitan, at kababalaghan.' : 'Mga kuwentong nakaugnay sa mga kilalang tao, lugar, at likas na tanawin.';
  }
  return category === 'myths'
    ? 'Stories about beginnings, the skies, and the forces that shape the world.'
    : 'Stories tied to remarkable people, places, and landmarks.';
}

export const mapPath = (locale: Locale) => `/${locale}/`;
export const islandPath = (locale: Locale, island: Island, category: Category = 'myths') => `/${locale}/${island}/${category}/`;
export const storyPath = (locale: Locale, slug: string) => `/${locale}/stories/${slug}/`;
export const searchPath = (locale: Locale) => `/${locale}/stories/`;
export const otherLocale = (locale: Locale): Locale => locale === 'en' ? 'fil' : 'en';
