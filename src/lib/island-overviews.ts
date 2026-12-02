import type { Island, Locale } from './catalog.mjs';

type Localized = Record<Locale, string>;
type Fact = { title: Localized; text: Localized; source: { name: Localized; url: string } };

interface IslandOverview {
  intro: Localized;
  facts: Fact[];
  folklore: { slug: string; text: Localized };
}

export const overviewWords = {
  en: {
    discover: 'Start the {island} journey', facts: 'Did you know?', folklore: 'From folklore', source: 'Source',
    chapter: 'Chapter {n}', overview: 'Overview', trail: 'Journey trail',
    end: 'You reached the end of the {island} trail!',
    endText: 'Sulo has more stories waiting on the other islands. Where to next?',
    travel: 'Travel to', backMap: 'Back to the map', storyCount: '{count} stories on this trail',
  },
  fil: {
    discover: 'Simulan ang paglalakbay sa {island}', facts: 'Alam mo ba?', folklore: 'Mula sa mga kuwentong-bayan', source: 'Sanggunian',
    chapter: 'Kabanata {n}', overview: 'Panimula', trail: 'Landas ng paglalakbay',
    end: 'Narating mo ang dulo ng landas ng {island}!',
    endText: 'May iba pang kuwentong naghihintay sa ibang mga pulo. Saan tayo susunod?',
    travel: 'Maglakbay sa', backMap: 'Bumalik sa mapa', storyCount: '{count} kuwento sa landas na ito',
  },
} as const;

const nationalMuseum = { en: 'National Museum of the Philippines', fil: 'Pambansang Museo ng Pilipinas' };
const unesco = { en: 'UNESCO', fil: 'UNESCO' };

export const islandOverviews: Record<Island, IslandOverview> = {
  luzon: {
    intro: {
      en: 'Explore the northern Philippines, from the rice terraces of Ifugao to Mayon Volcano in Albay.',
      fil: 'Tuklasin ang hilagang Pilipinas, mula sa mga hagdan-hagdang palayan ng Ifugao hanggang sa Bulkang Mayon sa Albay.',
    },
    facts: [
      {
        title: { en: 'Rice fields on mountainsides', fil: 'Mga palayan sa dalisdis' },
        text: {
          en: 'In Ifugao, farmers built stair-like fields into the mountainsides. Channels bring water from the forests above to the rice plants.',
          fil: 'Sa Ifugao, gumawa ang mga magsasaka ng mga palayang parang hagdan sa dalisdis ng bundok. May mga kanal na nagdadala ng tubig mula sa kagubatan sa itaas papunta sa mga palayan.',
        },
        source: { name: unesco, url: 'https://whc.unesco.org/en/list/722/' },
      },
      {
        title: { en: 'Mayon’s famous cone', fil: 'Ang hugis ng Bulkang Mayon' },
        text: {
          en: 'Mayon is an active volcano in Albay. It’s famous for its cone shape, which looks almost even on both sides.',
          fil: 'Ang Mayon ay isang aktibong bulkan sa Albay. Kilala ito sa hugis-apa at sa halos magkaparehong mga dalisdis sa magkabilang panig.',
        },
        source: { name: nationalMuseum, url: 'https://www.nationalmuseum.gov.ph/our-collections/geology-and-paleontology/mayonboulder/' },
      },
    ],
    folklore: {
      slug: 'daragang-magayon',
      text: {
        en: 'In a Bicol legend, the gods make Mount Mayon from the bodies of Daragang Magayon and Pagtaring.',
        fil: 'Sa isang alamat ng Bicol, ginawa ng mga diyos ang Bulkang Mayon mula sa mga katawan nina Daragang Magayon at Pagtaring.',
      },
    },
  },
  visayas: {
    intro: {
      en: 'Explore the islands of the central Philippines, from the hills of Bohol to the peaks of Negros.',
      fil: 'Tuklasin ang mga pulo sa gitnang Pilipinas, mula sa mga burol ng Bohol hanggang sa mga tuktok ng Negros.',
    },
    facts: [
      {
        title: { en: 'Chocolate Hills of Bohol', fil: 'Chocolate Hills ng Bohol' },
        text: {
          en: 'Bohol’s Chocolate Hills formed from limestone. Over many years, rain and other natural forces wore the rock into the rounded hills we see today.',
          fil: 'Ang Chocolate Hills ng Bohol ay nabuo mula sa batong-apog. Sa paglipas ng panahon, unti-unting inukit ng ulan at iba pang puwersa ng kalikasan ang mga bilugang burol na makikita ngayon.',
        },
        source: { name: unesco, url: 'https://www.unesco.org/en/iggp/geoparks/bohol-island' },
      },
      {
        title: { en: 'The highest peak in the Visayas', fil: 'Ang pinakamataas na tuktok sa Visayas' },
        text: {
          en: 'Mount Kanlaon, on the island of Negros, is the highest peak in the Visayas. Layers of lava and ash built up to form this volcano.',
          fil: 'Ang Bundok Kanlaon sa pulo ng Negros ang pinakamataas na tuktok sa Visayas. Nabuo ang bulkan sa patong-patong na lava at abo.',
        },
        source: { name: nationalMuseum, url: 'https://weblinks.nationalmuseum.gov.ph/wp-content/uploads/2023/01/05152345/MMB_2nd_Edition.pdf#page=11' },
      },
    ],
    folklore: {
      slug: 'mount-kanlaon',
      text: {
        en: 'In one legend from Negros Occidental, the name Kanlaon honors Kan and Haring Laon after their villages are saved from a seven-headed serpent.',
        fil: 'Sa isang alamat ng Negros Occidental, ipinangalan ang bundok kina Kan at Haring Laon matapos maligtas ang kanilang mga nayon mula sa ahas na may pitong ulo.',
      },
    },
  },
  mindanao: {
    intro: {
      en: 'Explore the southern Philippines, from the wide waters of Lake Lanao to the mountain forests of Davao Oriental.',
      fil: 'Tuklasin ang katimugang Pilipinas, mula sa malawak na Lawa ng Lanao hanggang sa mga kagubatan sa kabundukan ng Davao Oriental.',
    },
    facts: [
      {
        title: { en: 'Mindanao’s largest lake', fil: 'Ang pinakamalaking lawa sa Mindanao' },
        text: {
          en: 'Lake Lanao is the largest lake in Mindanao. For generations, Maranao communities have relied on it for food, water, and travel.',
          fil: 'Ang Lawa ng Lanao ang pinakamalaking lawa sa Mindanao. Sa loob ng maraming henerasyon, pinagkukunan ito ng pagkain at tubig at dinaraanan sa paglalakbay ng mga pamayanang Maranao.',
        },
        source: { name: { en: 'Department of Science and Technology', fil: 'Kagawaran ng Agham at Teknolohiya' }, url: 'https://www.dost.gov.ph/knowledge-resources/news/72-2021-news/2129-lake-lanao-one-of-the-world-s-17-ancient-lakes-remains-pristine-study-says.html' },
      },
      {
        title: { en: 'A forest of small trees', fil: 'Gubat ng maliliit na puno' },
        text: {
          en: 'High on Mount Hamiguitan, many trees in the mossy forest stay short. Some kinds grow much taller lower down the mountain.',
          fil: 'Sa mataas na bahagi ng Bundok Hamiguitan, maraming puno ang nananatiling maliit sa gubat na nababalutan ng lumot. Mas tumataas ang ilang uri ng punong ito sa mas mababang bahagi ng bundok.',
        },
        source: { name: unesco, url: 'https://whc.unesco.org/uploads/nominations/1403rev.pdf#page=7' },
      },
    ],
    folklore: {
      slug: 'lake-lanao',
      text: {
        en: 'A Maranao legend tells how angels moved a sultanate and how the Four Winds helped Lake Lanao’s waters find a way to the sea.',
        fil: 'Sa isang alamat ng mga Maranao, inilipat ng mga anghel ang isang sultanato at tinulungan ng Apat na Hangin ang tubig ng Lawa ng Lanao na makadaloy patungo sa dagat.',
      },
    },
  },
};
