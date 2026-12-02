import type { Category, Island, Locale } from './catalog.mjs';

export const regions: Record<Island, { name: string; en: string; fil: string }> = {
  luzon: { name: 'Luzon', en: 'From the Cordillera highlands to the forests of Makiling and the slopes of Mayon, these retellings bring together stories from different parts of Luzon.', fil: 'Mula sa kabundukan ng Cordillera hanggang sa gubat ng Makiling at mga dalisdis ng Mayon, matatagpuan sa Luzon ang mga lugar na pinagmulan ng mga kuwentong ito.' },
  visayas: { name: 'Visayas', en: 'Across the Visayas, old stories give shape to the sun and moon, the mountains of Negros, and the waters of Leyte.', fil: 'Sa mga kuwento ng Visayas, may pinagmulan ang araw at buwan, ang mga bundok ng Negros, at ang katubigan ng Leyte.' },
  mindanao: { name: 'Mindanao', en: 'In Mindanao, these retellings draw from Blaan, Bukidnon, and Maranao traditions, from the making of the world to the origins of Lake Lanao.', fil: 'Sa Mindanao, nagmula sa mga tradisyong Blaan, Bukidnon, at Maranao ang mga kuwentong ito, mula sa paglikha ng daigdig hanggang sa pinagmulan ng Lawa ng Lanao.' },
};

export const words = {
  en: {
    site: 'Philippine Myths & Legends', homeLines: ['Philippine', 'Myths &', 'Legends'],
    homeIntro: 'Journey across the Philippines through stories passed down from one generation to the next.',
    mapHint: 'Choose an island group to begin.', exploreIsland: 'Explore', browse: 'Browse stories',
    map: 'Back to map', mapNav: 'Island destinations', categoryNav: 'Story categories', skip: 'Skip to content',
    language: 'Filipino', languageLabel: 'Read this page in Filipino', reading: 'Reading options',
    larger: 'Larger text', contrast: 'High contrast', motion: 'Reduce motion',
    pauseGlow: 'Pause glow animation', resumeGlow: 'Resume glow animation',
    footerNav: 'Footer links', footerMap: 'Island map',
    read: 'Read the story', story: 'The story', context: 'Where this story comes from', references: 'Sources and credits',
    bookPages: 'Turn story pages', previousPage: 'Previous page', nextPage: 'Next page', pageCount: 'Page {page} of {total}',
    listen: 'Listen to the story', narration: 'Synthetic narration', audioError: 'Audio is unavailable. You can read the full story below.',
    quiz: 'Try the story quiz', quizTip: 'Choose an answer for each question.', check: 'Check answers',
    retry: 'Try again', correct: 'Correct.', incorrect: 'Not quite.', selectAnswers: 'Choose an answer for every question.',
    score: '{correct} of {total} correct', backStories: 'Back to stories', previous: 'Previous story', next: 'Next story',
    search: 'Find a story', searchLabel: 'Search by title, island group, community, or category',
    searchPlaceholder: 'Try Bakunawa or Luzon', matches: '{count} stories', noMatches: 'No stories match. Try a different word or island group.',
    oneMatch: '1 story', searchIsland: 'Island group', searchCategory: 'Story type',
    allIslands: 'All islands', allCategories: 'All story types', clearSearch: 'Clear search text', resetSearch: 'Reset search',
    about: 'About this website', aboutMascot: 'The lantern in the logo is Sulo, the website’s mascot.', aboutIntro: 'Explore Philippine myths and legends by island group. Read or listen to illustrated retellings in English and Filipino, then try a short quiz.',
    overview: 'Overview', collections: 'Explore the stories', islandNav: 'Island navigation',
    sourcesBlurb: 'Each story names the community or place associated with its version and links to the sources used in the retelling.',
    generalMap: 'Map outlines from Natural Earth.',
    illustration: 'Illustration', bottomMap: 'Explore another island', nothing: 'This collection has no published stories yet.',
    storyHeading: 'Stories to explore',
  },
  fil: {
    site: 'Mga Mito at Alamat ng Pilipinas', homeLines: ['Mga Mito', 'at Alamat', 'ng Pilipinas'],
    homeIntro: 'Lakbayin ang Pilipinas sa mga kuwentong ipinasa mula sa isang henerasyon hanggang sa susunod.',
    mapHint: 'Pumili ng pangkat ng mga pulo para magsimula.', exploreIsland: 'Tuklasin ang', browse: 'Tingnan ang mga kuwento',
    map: 'Bumalik sa mapa', mapNav: 'Mga destinasyon sa mapa', categoryNav: 'Mga uri ng kuwento', skip: 'Dumiretso sa nilalaman',
    language: 'English', languageLabel: 'English, basahin ang pahinang ito sa Ingles', reading: 'Mga opsiyon sa pagbabasa',
    larger: 'Lakihan ang teksto', contrast: 'Palinawin ang kulay', motion: 'Bawasan ang galaw',
    pauseGlow: 'Ihinto ang galaw ng liwanag', resumeGlow: 'Ipagpatuloy ang galaw ng liwanag',
    footerNav: 'Mga link sa ibaba', footerMap: 'Mapa ng mga pulo',
    read: 'Basahin ang kuwento', story: 'Ang kuwento', context: 'Pinagmulan ng kuwento', references: 'Mga sanggunian at kredito',
    bookPages: 'Mga pahina ng kuwento', previousPage: 'Naunang pahina', nextPage: 'Susunod na pahina', pageCount: 'Pahina {page} sa {total}',
    listen: 'Pakinggan ang kuwento', narration: 'Sintetikong pagsasalaysay', audioError: 'Hindi mapatugtog ang audio. Mababasa sa ibaba ang buong kuwento.',
    quiz: 'Subukan ang maikling pagsusulit', quizTip: 'Pumili ng sagot sa bawat tanong.', check: 'Suriin ang mga sagot',
    retry: 'Subukan muli', correct: 'Tama.', incorrect: 'Subukan pa.', selectAnswers: 'Pumili ng sagot sa lahat ng tanong.',
    score: '{correct} sa {total} ang tama', backStories: 'Bumalik sa mga kuwento', previous: 'Naunang kuwento', next: 'Susunod na kuwento',
    search: 'Maghanap ng kuwento', searchLabel: 'Maghanap ayon sa pamagat, pangkat ng pulo, pamayanan, o uri',
    searchPlaceholder: 'Halimbawa, Bakunawa o Luzon', matches: '{count} kuwento', noMatches: 'Walang nahanap. Subukan ang ibang salita o pangkat ng pulo.',
    oneMatch: '1 kuwento', searchIsland: 'Pangkat ng mga pulo', searchCategory: 'Uri ng kuwento',
    allIslands: 'Lahat ng pangkat', allCategories: 'Lahat ng uri', clearSearch: 'Burahin ang hinahanap', resetSearch: 'Magsimulang muli',
    about: 'Tungkol sa website', aboutMascot: 'Si Sulo, ang parol sa logo, ang maskot ng website.', aboutIntro: 'Tuklasin ang mga mito at alamat ng Pilipinas ayon sa pangkat ng mga pulo. Basahin o pakinggan ang mga kuwentong may ilustrasyon sa Filipino o Ingles, saka sumagot ng maikling pagsusulit.',
    overview: 'Panimula', collections: 'Tuklasin ang mga kuwento', islandNav: 'Nabigasyon ng pangkat ng mga pulo',
    sourcesBlurb: 'Tinukoy sa bawat kuwento ang pamayanan o lugar na kaugnay ng bersiyon nito at ang mga sangguniang ginamit.',
    generalMap: 'Mula sa Natural Earth ang mga guhit ng mapa.',
    illustration: 'Ilustrasyon', bottomMap: 'Tuklasin ang iba pang mga pulo', nothing: 'Wala pang nailalathalang kuwento sa koleksiyong ito.',
    storyHeading: 'Mga kuwentong matutuklasan',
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
export const islandPath = (locale: Locale, island: Island, category?: Category) => `/${locale}/${island}/${category ? `${category}/` : ''}`;
export const storyPath = (locale: Locale, slug: string) => `/${locale}/stories/${slug}/`;
export const sceneId = (slug: string) => `story-${slug}`;
export const searchPath = (locale: Locale) => `/${locale}/stories/`;
export const otherLocale = (locale: Locale): Locale => locale === 'en' ? 'fil' : 'en';
