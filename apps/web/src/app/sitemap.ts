import type { MetadataRoute } from 'next';
import { GUIDES } from '@/data/guides';
import { LANGUAGES, defaultLocale } from '@/i18n/routing';

const BASE = 'https://atmabal.in';

const PAGES = [
  '', 'unsafe', 'map', 'guides', 'periods', 'periods/check', 'periods/diary', 'periods/doctor-note',
  'calm', 'options', 'rights', 'first-24-hours', 'how-it-works', 'complaint-letter', 'incident-log',
  'safety-plan', 'photos', 'work', 'body', 'under18', 'crime', 'helplines', 'official', 'about',
  'methodology', 'corrections', 'search',
];

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const ready = LANGUAGES.filter((l) => l.ready).map((l) => l.code);
  const url = (locale: string, route: string) => `${BASE}/${locale}/${route ? `${route}/` : ''}`;
  return [...new Set([...PAGES, ...GUIDES.map((g) => g.slug)])].flatMap((route) =>
    ready.map((locale) => ({
      url: url(locale, route),
      alternates: {
        languages: {
          ...Object.fromEntries(ready.map((l) => [l, url(l, route)])),
          'x-default': url(defaultLocale, route),
        },
      },
    })),
  );
}
