import { manifestFor } from '@/components/install/manifest';
import { locales } from '@/i18n/routing';

/** One static manifest per language: /manifests/hi.webmanifest. */
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ file: `${locale}.webmanifest` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const locale = (await params).file.replace('.webmanifest', '');
  return new Response(JSON.stringify(manifestFor(locale)), {
    headers: { 'content-type': 'application/manifest+json' },
  });
}
