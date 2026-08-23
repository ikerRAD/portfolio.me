import type { Locale } from '../data/content';
import { getContent, site } from '../data/content';

export function personSchema(locale: Locale, canonical?: string) {
  const content = getContent(locale);
  const country = site.location[locale as keyof typeof site.location]
    ?? site.location[site.defaultLocale as keyof typeof site.location];

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: canonical,
    jobTitle: content.home.role,
    address: country ? {
      '@type': 'PostalAddress',
      addressCountry: country
    } : undefined,
    sameAs: [site.linkedin],
    knowsLanguage: content.home.languages.map((language) => language.name),
    knowsAbout: content.skills.core
  };
}

export function softwareApplicationSchema(locale: Locale, canonical?: string) {
  const content = getContent(locale);
  const project = content.projects.find((item) => item.id === 'gymgoals');
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Gymgoals',
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Android',
    url: canonical,
    downloadUrl: site.googlePlay,
    author: {
      '@type': 'Person',
      name: site.name
    },
    description: project?.summary
  };
}
