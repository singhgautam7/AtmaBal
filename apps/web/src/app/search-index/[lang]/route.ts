import { buildSearchIndex } from '@/data/search-index';
import { locales } from '@/i18n/routing';

/** One static file per language. The search itself happens in the browser. */
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ lang: `${locale}.json` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  return Response.json(buildSearchIndex((await params).lang.replace('.json', '')));
}
