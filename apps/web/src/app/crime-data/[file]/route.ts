import { getAllCrime, getJustice } from '@/data/loaders';

/** One static file per city, so the crime page loads only the city she picks. */
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(getAllCrime()).map((city) => ({ file: `${city}.json` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const city = (await params).file.replace('.json', '');
  return Response.json({ crime: getAllCrime()[city], justice: getJustice(city) });
}
