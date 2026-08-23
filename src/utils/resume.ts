import resumesJson from '../data/resumes.json';
import type { Locale } from '../data/content';
import { withBase } from './paths';

type ResumeEntry = {
  file: string | null;
  fallback: Locale | null;
};

type ResumeConfig = {
  default: Locale;
  locales: Record<Locale, ResumeEntry>;
};

const resumes = resumesJson as ResumeConfig;

export type ResolvedResume = {
  requestedLocale: Locale;
  resolvedLocale: Locale;
  file: string;
  href: string;
  usedFallback: boolean;
};

export function resolveResume(locale: Locale): ResolvedResume {
  const visited = new Set<Locale>();
  let current: Locale | null = locale;

  while (current && !visited.has(current)) {
    visited.add(current);
    const entry: ResumeEntry | undefined = resumes.locales[current];
    if (!entry) break;

    if (entry.file) {
      return {
        requestedLocale: locale,
        resolvedLocale: current,
        file: entry.file,
        href: withBase(entry.file),
        usedFallback: current !== locale
      };
    }

    current = entry.fallback;
  }

  const fallbackLocale = resumes.default;
  const fallback = resumes.locales[fallbackLocale];
  if (!fallback?.file) {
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
