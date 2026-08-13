import type { Locale } from '../data/content';

export type RouteId = '' | 'experience' | 'projects' | 'projects/gymgoals' | 'about' | 'cv';

export function withBase(path = ''): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const normalized = path.replace(/^\/+/, '');
  return `${base}${normalized}`;
}

export function localizedPath(locale: Locale, route: RouteId = ''): string {
  const suffix = route ? `${route}/` : '';
  return withBase(`${locale}/${suffix}`);
}

export function absoluteUrl(path: string, siteUrl?: URL): string | undefined {
  if (!siteUrl) return undefined;
  return new URL(path, siteUrl).toString();
}
