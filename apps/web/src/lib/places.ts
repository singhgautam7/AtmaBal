/** Sorting, distance and city logic for Near me. Runs on her device only. */
import type { Place, PlaceType } from '@/data/places';
import { haversineKm } from './haversine';

export type Point = { lat: number; lng: number };
export type Filter = 'all' | PlaceType | 'pads';

export const FILTERS: readonly Filter[] = ['all', 'women', 'police', 'osc', 'hospital', 'washroom', 'pharmacy', 'pads'];

/** Which data files a filter needs. "All" leaves out washrooms and pharmacies. */
export function typesFor(filter: Filter): readonly PlaceType[] {
  if (filter === 'all') return ['women', 'police', 'osc', 'hospital'];
  return filter === 'pads' ? [] : [filter];
}

/**
 * "All" shows only hospitals known for emergency care, or the small ones would
 * bury the police stations. The Hospital filter shows every one.
 */
export function placesFor<P extends Place>(filter: Filter, places: readonly P[]): readonly P[] {
  if (filter !== 'all') return places;
  return places.filter((p) => p.type !== 'hospital' || p.status === 'verified' || p.emergency);
}

/** Exact Google search words for each filter (design: motion/map-sheet.js). */
export const SEARCH_WORDS: Record<Exclude<Filter, 'all'>, string> = {
  women: 'women police station near me',
  police: 'police station near me',
  osc: 'Sakhi One Stop Centre near me',
  hospital: 'hospital near me',
  washroom: 'public toilet near me',
  pharmacy: 'pharmacy near me',
  pads: 'Jan Aushadhi Kendra near me',
};

export type Located = Place & { km: number | null };

export const spot = (p: Place): Point | null => (p.lat === null || p.lng === null ? null : { lat: p.lat, lng: p.lng });

/**
 * Official lists before volunteer data. Within each: traffic police after the
 * others, unknown spots after known ones, then nearest first, else by name.
 */
export function sortPlaces(places: readonly Place[], me: Point | null): Located[] {
  const located = places.map((p) => {
    const at = spot(p);
    return { ...p, km: me && at ? haversineKm(me, at) : null };
  });
  const rank = (p: Located) => (p.status === 'verified' ? 0 : 4) + (p.traffic ? 2 : 0) + (spot(p) ? 0 : 1);
  return located.sort(
    (a, b) => rank(a) - rank(b) || (a.km ?? 0) - (b.km ?? 0) || a.name.localeCompare(b.name),
  );
}

export interface NearCity {
  id: string;
  name: string;
  coverage: 'verified' | 'basic';
  center: Point;
}

/** The nearest covered city, or null when none is within `maxKm`. */
export function nearestCity<C extends { center: Point }>(me: Point, cities: readonly C[], maxKm = 40): C | null {
  let best: C | null = null;
  let bestKm = maxKm;
  for (const city of cities) {
    const km = haversineKm(me, city.center);
    if (km <= bestKm) {
      best = city;
      bestKm = km;
    }
  }
  return best;
}

/** Middle value of each coordinate, so one far-off point does not move a city. */
export function medianPoint(points: readonly Point[]): Point {
  const mid = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;
  return { lat: mid(points.map((p) => p.lat)), lng: mid(points.map((p) => p.lng)) };
}

/** First number in a listing, as shown and as dialled. */
export function phoneParts(phone: string): { shown: string; dial: string } | null {
  const shown = (phone.split(/[;,/]/)[0] ?? '').replace(/[–—]/g, '-').trim();
  // "+91 (044) ..." must lose the trunk zero to be dialled.
  const dial = shown.replace(/[^\d+]/g, '').replace(/^\+910/, '+91');
  return dial ? { shown, dial } : null;
}
