/**
 * All map links. Her position is never put in a Google link: Directions leave
 * out the origin, so the Maps app uses its own. The one exception is
 * `locationShareUrl`, used only in the message she chooses to send.
 */
export type TravelMode = 'driving' | 'walking' | 'transit' | 'two-wheeler';

const GOOGLE = 'https://www.google.com/maps';
const point = (lat: number, lng: number) => `${lat},${lng}`;
const link = (base: string, params: Record<string, string>) => `${base}?${new URLSearchParams(params)}`;

export function directionsUrl(to: { lat: number; lng: number }, mode?: TravelMode): string {
  return link(`${GOOGLE}/dir/`, {
    api: '1',
    destination: point(to.lat, to.lng),
    ...(mode ? { travelmode: mode } : {}),
  });
}

export function searchUrl(query: string): string {
  return link(`${GOOGLE}/search/`, { api: '1', query });
}

export function appleDirectionsUrl(to: { lat: number; lng: number }): string {
  return link('https://maps.apple.com/', { daddr: point(to.lat, to.lng) });
}

/** Only for the message she sends herself. */
export function locationShareUrl(me: { lat: number; lng: number }): string {
  return searchUrl(point(Number(me.lat.toFixed(5)), Number(me.lng.toFixed(5))));
}

/** Decides only whether to ADD an Apple Maps link; Google always stays. */
export function hasAppleMaps(nav: { platform: string; maxTouchPoints: number }): boolean {
  return /iPhone|iPad|iPod/.test(nav.platform) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
}
