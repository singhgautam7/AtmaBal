import { getCities, getPlaces } from '@/data/loaders';
import { PLACE_TYPES } from '@/data/places';

/**
 * Emits one small static file per city and place type at build time, for
 * example /places/bengaluru/police.json, so the map loads only what the
 * chosen filter needs. Nothing runs on a server.
 */
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return getCities().flatMap(({ id }) => PLACE_TYPES.map((type) => ({ city: id, file: `${type}.json` })));
}

export async function GET(_: Request, { params }: { params: Promise<{ city: string; file: string }> }) {
  const { city, file } = await params;
  const type = file.replace('.json', '');
  return Response.json(getPlaces(city).places.filter((p) => p.type === type));
}
