import { expect, test } from 'vitest';
import { appleDirectionsUrl, directionsUrl, hasAppleMaps, locationShareUrl, searchUrl } from '@/lib/maps';

const place = { lat: 12.92923, lng: 77.56785 };

test('directions never include where she is', () => {
  const url = new URL(directionsUrl(place));
  expect(url.origin + url.pathname).toBe('https://www.google.com/maps/dir/');
  expect(Object.fromEntries(url.searchParams)).toEqual({ api: '1', destination: '12.92923,77.56785' });
  expect(directionsUrl(place, 'walking')).toContain('travelmode=walking');
});

test('search links carry api=1 and the words', () => {
  const url = new URL(searchUrl('public toilet near me'));
  expect(url.searchParams.get('api')).toBe('1');
  expect(url.searchParams.get('query')).toBe('public toilet near me');
});

test('the message she sends holds a search link to her point', () => {
  expect(new URL(locationShareUrl({ lat: 12.9716123, lng: 77.5946456 })).searchParams.get('query')).toBe('12.97161,77.59465');
});

test('Apple Maps is offered only on Apple touch devices', () => {
  expect(new URL(appleDirectionsUrl(place)).searchParams.get('daddr')).toBe('12.92923,77.56785');
  expect(hasAppleMaps({ platform: 'iPhone', maxTouchPoints: 5 })).toBe(true);
  expect(hasAppleMaps({ platform: 'MacIntel', maxTouchPoints: 5 })).toBe(true);
  expect(hasAppleMaps({ platform: 'MacIntel', maxTouchPoints: 0 })).toBe(false);
  expect(hasAppleMaps({ platform: 'Linux armv8l', maxTouchPoints: 5 })).toBe(false);
});
