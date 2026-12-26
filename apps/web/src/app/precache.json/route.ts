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
  // Search text for offline search.
  return Response.json({ pages: [...new Set(pages)], files: [...files, '/search-index/en.json'] });
}
