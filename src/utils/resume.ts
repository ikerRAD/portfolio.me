import resumes from '../data/resumes.json';
import type { Locale } from '../data/content';
import { withBase } from './paths';

type ResumeEntry = {
  file: string | null;
  fallback: Locale | null;
};

export type ResolvedResume = {
  requestedLocale: Locale;
  resolvedLocale: Locale;
  file: string;
  href: string;
  usedFallback: boolean;
};

export function resolveResume(locale: Locale): ResolvedResume {
  const visited = new Set<Locale>();
  let current: Locale = locale;

  while (!visited.has(current)) {
    visited.add(current);
    const entry = resumes.locales[current] as ResumeEntry;

    if (entry.file) {
      return {
        requestedLocale: locale,
        resolvedLocale: current,
        file: entry.file,
        href: withBase(entry.file),
        usedFallback: current !== locale
      };
    }

    if (!entry.fallback) break;
    current = entry.fallback;
  }

  const fallbackLocale = resumes.default as Locale;
  const fallback = resumes.locales[fallbackLocale] as ResumeEntry;
  if (!fallback.file) {
    throw new Error('No resume file is configured.');
  }

  return {
    requestedLocale: locale,
    resolvedLocale: fallbackLocale,
    file: fallback.file,
    href: withBase(fallback.file),
    usedFallback: fallbackLocale !== locale
  };
}
