import fs from 'node:fs';
import path from 'node:path';
import { GUIDES } from '@/data/guides';
import { OFFICIAL_SITES } from '@/data/official';

export const dynamic = 'force-static';

/** Read by public/sw.js at install. Crime data is left out on purpose. */
export function GET() {
  const sections = ['periods', 'calm', 'photos', 'under18'];
  const pages = [
    '',
    'unsafe',
    'helplines',
    ...sections,
    'rights',
    'rights/fir-refused',
    'first-24-hours',
    'complaint-letter',
    'periods/check',
    'official',
    ...Object.keys(OFFICIAL_SITES).map((id) => `official/${id}`),
    'search',
    'offline',
    ...GUIDES.filter((g) => sections.includes(g.slug.split('/')[0]!)).map((g) => g.slug),
  ];
  const audio = path.join(process.cwd(), 'public', 'audio');
  const files = fs.existsSync(audio) ? fs.readdirSync(audio).map((f) => `/audio/${f}`) : [];
  const icons = ['icon-192', 'icon-512', 'icon-maskable-512', 'apple-touch-icon'].map((i) => `/icons/${i}.png`);
  // English search text for offline search. The worker adds her language and its manifest.
  return Response.json({ pages: [...new Set(pages)], files: [...files, ...icons, '/search-index/en.json'] });
}
