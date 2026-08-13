import es from './content/es.json';
import en from './content/en.json';
import site from './site.json';

export const locales = site.locales as readonly Locale[];
export type Locale = 'es' | 'en';
export type Content = typeof es;

const contentByLocale: Record<Locale, Content> = {
  es,
  en: en as Content
};

export function isLocale(value: string | undefined): value is Locale {
  return value === 'es' || value === 'en';
}

export function getContent(locale: Locale): Content {
  return contentByLocale[locale];
}

export { site };
