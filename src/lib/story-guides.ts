import type { Locale } from './catalog.mjs';

// A friendly character from each story who slides in to offer the quiz.
// `focus` and `zoom` crop the story illustration into a round portrait.
// Stories without a clear character use Sulo, the lantern mascot.
type Localized = Record<Locale, string>;
export interface StoryGuide { name: Localized; line: Localized; focus?: string; zoom?: number }

const sulo = { en: 'Sulo', fil: 'Si Sulo' };

export const storyGuides: Record<string, StoryGuide> = {
  'bakunawa-seven-moons': {
    name: { en: 'The Bakunawa', fil: 'Ang Bakunawa' }, focus: '38% 28%', zoom: 2.6,
    line: {
      en: 'Hssss! I’m the Bakunawa. I gobbled up six moons, but I never got the seventh. Do you remember my story?',
      fil: 'Sssss! Ako ang Bakunawa. Nilamon ko ang anim na buwan, pero hindi ko nakuha ang ikapito. Naaalala mo pa ba ang kuwento ko?',
    },
  },
  'blaan-creation': {
    name: { en: 'Melu', fil: 'Si Melu' }, focus: '70% 16%', zoom: 3,
    line: {
      en: 'Hello! I’m Melu. I shaped the earth with my own hands. Shall we see how much you remember?',
      fil: 'Kumusta! Ako si Melu. Hinubog ko ang daigdig gamit ang sarili kong mga kamay. Tingnan natin kung gaano karami ang naaalala mo?',
    },
  },
  'bukidnon-flood': {
    name: sulo,
    line: {
      en: 'Whew, what a flood! I’m Sulo. Let’s see what you remember about the great raft.',
      fil: 'Grabe, ang laking baha! Ako si Sulo. Tingnan natin ang naaalala mo tungkol sa malaking balsa.',
    },
  },
  'children-of-the-limokon': {
    name: { en: 'The Limokon', fil: 'Ang Limokon' }, focus: '20% 52%', zoom: 2.4,
    line: {
      en: 'Coo, coo! I’m a limokon, the talking dove of the Mayo River. Can you answer my three questions?',
      fil: 'Kurukuku! Ako ang limokon, ang nagsasalitang ibon ng Ilog Mayo. Kaya mo bang sagutin ang tatlo kong tanong?',
    },
  },
  'daragang-magayon': {
    name: { en: 'Magayon', fil: 'Si Magayon' }, focus: '17% 20%', zoom: 3,
    line: {
      en: 'Hi, I’m Magayon. People still tell my story whenever they look at Mayon. Ready for a few questions?',
      fil: 'Kumusta, ako si Magayon. Ikinukuwento pa rin ako tuwing tumitingin ang mga tao sa Mayon. Handa ka na ba sa ilang tanong?',
    },
  },
  'dayapan-and-the-first-crops': {
    name: { en: 'Dayapan', fil: 'Si Dayapan' }, focus: '36% 24%', zoom: 3,
    line: {
      en: 'Hello! I’m Dayapan. A spirit gave me rice and sugarcane. Do you remember what happened next?',
      fil: 'Kumusta! Ako si Dayapan. Binigyan ako ng isang espiritu ng palay at tubo. Naaalala mo ba ang sumunod na nangyari?',
    },
  },
  'lake-danao': {
    name: sulo,
    line: {
      en: 'The lake is so quiet tonight. I’m Sulo. Let’s see what you remember about Danao!',
      fil: 'Napakatahimik ng lawa ngayong gabi. Ako si Sulo. Tingnan natin ang naaalala mo tungkol kay Danao!',
    },
  },
  'lake-lanao': {
    name: sulo,
    line: {
      en: 'Whoosh! Even the Four Winds were busy in this story. I’m Sulo. Want to test your reading?',
      fil: 'Whoosh! Abala pa nga ang Apat na Hangin sa kuwentong ito. Ako si Sulo. Gusto mo bang subukan ang iyong pagbasa?',
    },
  },
  'lumawig-on-earth': {
    name: { en: 'Lumawig', fil: 'Si Lumawig' }, focus: '40% 30%', zoom: 3,
    line: {
      en: 'Greetings from the sky! I’m Lumawig. Remember the beans that filled the basket? Let’s see what else you remember.',
      fil: 'Pagbati mula sa langit! Ako si Lumawig. Naaalala mo pa ba ang mga butil na pumuno sa basket? Tingnan natin kung ano pa ang naaalala mo.',
    },
  },
  'mariang-makiling': {
    name: { en: 'Maria Makiling', fil: 'Si Mariang Makiling' }, focus: '37% 18%', zoom: 3,
    line: {
      en: 'Welcome to my forest! I’m Maria. Do you remember the curious gift I gave the hunter?',
      fil: 'Maligayang pagdating sa aking gubat! Ako si Maria. Naaalala mo ba ang kakaibang regalong ibinigay ko sa mangangaso?',
    },
  },
  'mount-kanlaon': {
    name: { en: 'Kan', fil: 'Si Kan' }, focus: '14% 48%', zoom: 3.2,
    line: {
      en: 'I’m Kan! I faced a seven-headed serpent. Are you brave enough for three questions?',
      fil: 'Ako si Kan! Hinarap ko ang ahas na may pitong ulo. Matapang ka ba para sa tatlong tanong?',
    },
  },
  sarimanok: {
    name: { en: 'The Sarimanok', fil: 'Ang Sarimanok' }, focus: '90% 20%', zoom: 2.8,
    line: {
      en: 'Cock-a-doodle-doo! I’m the Sarimanok. Did you keep the brothers’ promise in mind?',
      fil: 'Tiktilaok! Ako ang Sarimanok. Natandaan mo ba ang pangako ng magkapatid?',
    },
  },
  'sicalac-and-sicavay': {
    name: { en: 'Sicavay', fil: 'Si Sicavay' }, focus: '84% 36%', zoom: 3,
    line: {
      en: 'Hi! I’m Sicavay. Sicalac and I came out of a reed. Ready for some questions?',
      fil: 'Kumusta! Ako si Sicavay. Lumabas kami ni Sicalac mula sa isang tambo. Handa ka na ba sa ilang tanong?',
    },
  },
  'sun-and-moon': {
    name: { en: 'The Moon', fil: 'Ang Buwan' }, focus: '80% 62%', zoom: 2.6,
    line: {
      en: 'Hello from the night sky! I’m the Moon. Remember who threw sand at me? Let’s find out what you know!',
      fil: 'Kumusta mula sa langit! Ako ang Buwan. Naaalala mo ba kung sino ang naghagis ng buhangin sa akin? Alamin natin!',
    },
  },
  'tungkung-langit-and-alunsina': {
    name: { en: 'Tungkung Langit', fil: 'Si Tungkung Langit' }, focus: '46% 58%', zoom: 2.4,
    line: {
      en: 'I’m Tungkung Langit. I hung the stars so Alunsina could see them. Will you answer my questions?',
      fil: 'Ako si Tungkung Langit. Isinabit ko ang mga bituin para makita ni Alunsina. Sasagutin mo ba ang aking mga tanong?',
    },
  },
};

export function guideFor(slug: string): StoryGuide {
  return storyGuides[slug] ?? {
    name: sulo,
    line: { en: 'Hi, I’m Sulo! Want to test your reading?', fil: 'Kumusta, ako si Sulo! Gusto mo bang subukan ang iyong pagbasa?' },
  };
}
