import { describe, expect, it } from 'vitest';
import type { Place } from '../../src/data/places';
import { haversineKm } from '../../src/lib/haversine';
import { medianPoint, nearestCity, phoneParts, placesFor, sortPlaces, typesFor } from '../../src/lib/places';

const place = (name: string, extra: Partial<Place> = {}): Place => ({
  id: name,
  type: 'police',
  name,
  addr: '',
  phone: '',
  lat: 12.97,
  lng: 77.59,
  hours: '',
  status: 'verified',
  source: '',
  sourceUrl: '',
  lastChecked: '',
  ...extra,
});

const me = { lat: 12.97, lng: 77.59 };

describe('places', () => {
  it('measures distance', () => {
    expect(haversineKm(me, me)).toBe(0);
    expect(haversineKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(111.19, 1);
  });

  it('sorts official first, traffic and unknown spots last, then nearest', () => {
    const list = [
      place('community near', { status: 'community' }),
      place('traffic near', { traffic: true }),
      place('no spot', { lat: null, lng: null }),
      place('far', { lat: 13.1 }),
      place('near'),
    ];
    const sorted = sortPlaces(list, me);
    expect(sorted.map((p) => p.name)).toEqual(['near', 'far', 'no spot', 'traffic near', 'community near']);
    expect(sorted[2]?.km).toBeNull();
  });

  it('sorts by name without a location', () => {
    expect(sortPlaces([place('b'), place('a', { lat: 20 })], null).map((p) => p.name)).toEqual(['a', 'b']);
  });

  it('finds the nearest city within 40 km only', () => {
    const cities = [
      { id: 'blr', center: me },
      { id: 'che', center: { lat: 13.08, lng: 80.27 } },
    ];
    expect(nearestCity({ lat: 13.05, lng: 77.6 }, cities)?.id).toBe('blr');
    expect(nearestCity({ lat: 15, lng: 75 }, cities)).toBeNull();
  });

  it('takes the middle point, ignoring outliers', () => {
    expect(medianPoint([me, me, { lat: 40, lng: 10 }])).toEqual(me);
  });

  it('cleans phone numbers for dialling', () => {
    expect(phoneParts('+91 (044 )– 27465331')?.dial).toBe('+914427465331');
    expect(phoneParts('080-22943250; 080-1')).toEqual({ shown: '080-22943250', dial: '08022943250' });
    expect(phoneParts('')).toBeNull();
  });

  it('All leaves out washrooms and pharmacies', () => {
    expect(typesFor('all')).toEqual(['women', 'police', 'osc', 'hospital']);
    expect(typesFor('pads')).toEqual([]);
    const hospitals = [
      place('small', { type: 'hospital', status: 'community' }),
      place('er', { type: 'hospital', status: 'community', emergency: true }),
      place('gov', { type: 'hospital', status: 'verified' }),
      place('station', { type: 'police' }),
    ];
    expect(placesFor('all', hospitals).map((p) => p.name)).toEqual(['er', 'gov', 'station']);
    expect(placesFor('hospital', hospitals)).toHaveLength(4);
  });
});
