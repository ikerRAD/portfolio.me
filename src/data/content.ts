import es from './content/es.json';
import siteConfig from './site.json';

export type Locale = string;
export type Content = typeof es;

export type LocaleConfig = {
  code: Locale;
  label: string;
  shortLabel: string;
  htmlLang: string;
  dateLocale: string;
  ogLocale: string;
};

type SiteConfig = {
  name: string;
  shortName: string;
  defaultLocale: Locale;
  locales: LocaleConfig[];
  linkedin: string;
  googlePlay: string;
  email: string;
  profileUpdated: string;
  showAcademicDetails: boolean;
  location: Record<Locale, string>;
  portrait: {
    src: string | null;
    alt: Record<Locale, string>;
  };
  timeZone: string;
};

const contentModules = import.meta.glob('./content/*.json', {
  eager: true,
  import: 'default'
}) as Record<string, Content>;

const contentByLocale = Object.fromEntries(
  Object.entries(contentModules).map(([path, content]) => {
    const filename = path.split('/').at(-1) ?? '';
    return [filename.replace(/\.json$/, ''), content];
  })
) as Record<Locale, Content>;

export const site = siteConfig as SiteConfig;
export const localeOptions = site.locales;
export const locales = localeOptions.map(({ code }) => code);

export function isLocale(value: string | undefined): value is Locale {
  return Boolean(value && locales.includes(value));
}

export function getLocaleConfig(locale: Locale): LocaleConfig {
  const configured = localeOptions.find(({ code }) => code === locale);
  if (configured) return configured;

  const fallback = localeOptions.find(({ code }) => code === site.defaultLocale);
  if (!fallback) throw new Error(`Default locale "${site.defaultLocale}" is not configured.`);
  return fallback;
}

export function getContent(locale: Locale): Content {
  const content = contentByLocale[locale];
  if (!content) {
    throw new Error(`Missing content file for locale "${locale}". Expected src/data/content/${locale}.json.`);
  }
  return content;
}
