import { getLocaleConfig, type Locale } from '../data/content';

export function formatProfileDate(value: string, locale: Locale): string {
  const date = new Date(`${value}T12:00:00Z`);
  const { dateLocale } = getLocaleConfig(locale);
  return new Intl.DateTimeFormat(dateLocale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
}
