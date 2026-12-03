import type { Locale } from './catalog.mjs';

interface AboutWords {
  bubble: string;
  call: string;
  heading: string;
  intro: string[];
  steps: { title: string; text: string }[];
  grownupsTitle: string;
  grownups: string;
}

export const aboutWords: Record<Locale, AboutWords> = {
  en: {
    bubble: 'Psst! Tap me at the top of the page to turn night into day.',
    call: 'Show me where Sulo is at the top',
    heading: 'Hello, traveler! I’m Sulo.',
    intro: [
      'I’m the little lantern who keeps watch over these stories. Long before books and screens, families sat together by lamplight and told tales about how the world began, why the Moon has spots, and how mountains and lakes got their names.',
      'I carry those stories from island to island, and tonight I’m sharing them with you. Pick an island, follow my light, and see what you discover.',
    ],
    steps: [
      { title: 'Pick an island', text: 'Choose Luzon, Visayas, or Mindanao on the map and sail there through the mist.' },
      { title: 'Read and listen', text: 'Turn the pages of a real storybook. Each word lights up as the narrator says it, so you can read along.' },
      { title: 'Meet a story friend', text: 'When you finish, someone from the story pops by with three questions. Can you answer them all?' },
    ],
    grownupsTitle: 'For parents and teachers',
    grownups: 'Kuwentong Pulo is a student-made reading site for children ages 6 to 14. Every retelling names the community or place it comes from and links to its sources, from early folklore collections to museum and heritage records. Open the glowing stone at the bottom of a story to see them. Stories come in English and Filipino, with read-along narration for reading and listening practice.',
  },
  fil: {
    bubble: 'Psst! Pindutin mo ako sa itaas ng pahina para maging araw ang gabi.',
    call: 'Ipakita kung nasaan si Sulo sa itaas',
    heading: 'Kumusta, manlalakbay! Ako si Sulo.',
    intro: [
      'Ako ang munting parol na nagbabantay sa mga kuwentong ito. Noong wala pang mga libro at screen, nagtitipon ang mga pamilya sa liwanag ng lampara at nagkukuwentuhan kung paano nagsimula ang mundo, bakit may batik ang Buwan, at paano nagkapangalan ang mga bundok at lawa.',
      'Dinadala ko ang mga kuwentong iyon mula pulo hanggang pulo, at ngayong gabi ay ibabahagi ko ang mga ito sa iyo. Pumili ng pulo, sundan ang aking liwanag, at tingnan kung ano ang matutuklasan mo.',
    ],
    steps: [
      { title: 'Pumili ng pulo', text: 'Piliin ang Luzon, Visayas, o Mindanao sa mapa at maglayag doon sa gitna ng ulap.' },
      { title: 'Magbasa at makinig', text: 'Buklatin ang mga pahina ng isang tunay na aklat. Umiilaw ang bawat salita habang binibigkas ito, kaya makasasabay ka sa pagbasa.' },
      { title: 'Kilalanin ang kaibigan sa kuwento', text: 'Pagkatapos mong magbasa, may dadalaw mula sa kuwento na may tatlong tanong. Masasagot mo kaya lahat?' },
    ],
    grownupsTitle: 'Para sa mga magulang at guro',
    grownups: 'Ang Kuwentong Pulo ay website na ginawa ng mga mag-aaral para sa mga batang edad 6 hanggang 14. Nakasaad sa bawat kuwento ang pamayanan o lugar na pinagmulan nito at ang mga sanggunian, mula sa mga lumang koleksiyon ng kuwentong-bayan hanggang sa mga tala ng museo at pamana. Buksan ang kumikinang na bato sa ibaba ng kuwento para makita ang mga ito. Nasa Ingles at Filipino ang mga kuwento, may kasabay na pagsasalaysay para sa pagsasanay sa pagbasa at pakikinig.',
  },
};
