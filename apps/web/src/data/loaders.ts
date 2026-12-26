import fs from 'node:fs';
import path from 'node:path';
import citiesJson from '@data/shared/cities.json';
import type { CityPlaces } from './places';
import type { CityMeta, CrimeData, JusticeData } from './types';

/**
 * Build-time readers for the committed JSON in /data. Server components and
 * route handlers only: nothing here reaches the browser unless a page passes
 * it on.
 */
export const DEFAULT_CITY = 'bengaluru';
const DATA = path.join(process.cwd(), '..', '..', 'data');

function read<T>(city: string, file: string): T | null {
  const full = path.join(DATA, city, file);
  return fs.existsSync(full) ? (JSON.parse(fs.readFileSync(full, 'utf8')) as T) : null;
}

export function getCities(): CityMeta[] {
  return (citiesJson as { cities: CityMeta[] }).cities;
}

export function getPlaces(city: string): CityPlaces {
  const data = read<CityPlaces>(city, 'places.json');
  if (!data) throw new Error(`No places for "${city}"`);
  return data;
}

export function getAllCrime(): Record<string, CrimeData> {
  return Object.fromEntries(
    getCities().flatMap(({ id }) => {
      const data = read<CrimeData>(id, 'crime.json');
      return data ? [[id, data]] : [];
    }),
  );
}

/** Court outcomes are published by state. Only Karnataka so far. */
export function getJustice(city: string = DEFAULT_CITY): JusticeData | null {
  return read<JusticeData>(city, 'justice.json');
}
