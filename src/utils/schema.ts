import type { Locale } from '../data/content';
import { getContent, site } from '../data/content';

export function personSchema(locale: Locale, canonical?: string) {
  const content = getContent(locale);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: canonical,
    jobTitle: content.home.role,
    address: {
      '@type': 'PostalAddress',
      addressCountry: site.location[locale]
    },
    sameAs: [site.linkedin],
    knowsLanguage: content.aboutPage.languages.map((language) => language.name),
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
