export type Island = 'luzon' | 'visayas' | 'mindanao';
export type Category = 'myths' | 'legends';
export type Locale = 'en' | 'fil';
export interface Question {
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
}
export interface Translation {
  title: string;
  summary: string;
  community: string;
  note: string;
  alt: string;
  body: string[];
  audio: string;
  quiz: Question[];
}
export interface Story {
  slug: string;
  published: true;
  island: Island;
  category: Category;
  order: number;
  sources: { label: string; url: string }[];
  image: string;
  imageCredit: string;
  en: Translation;
  fil: Translation;
}
export interface Draft { slug: string; published: false }
export const islands: Island[];
export const categories: Category[];
export const locales: Locale[];
export function validateCatalog(entries: unknown[]): asserts entries is (Story | Draft)[];
export function mediaNames(entries: (Story | Draft)[]): string[];
