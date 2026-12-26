/** One reading of where she is. Kept in memory only, never stored or logged. */
export interface Fix {
  lat: number;
  lng: number;
  /** Radius in metres. */
  accuracy: number;
  at: number;
}

export type LocationError = 'denied' | 'failed';

export function getFix(): Promise<Fix> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject('failed' satisfies LocationError);
    navigator.geolocation.getCurrentPosition(
      ({ coords, timestamp }) =>
        resolve({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy, at: timestamp }),
      (e) => reject((e.code === e.PERMISSION_DENIED ? 'denied' : 'failed') satisfies LocationError),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
    );
  });
}

/** Which plain-words line describes the reading, and the number in it. */
export function accuracyWords(metres: number): { key: 'good' | 'rough' | 'veryRough'; n: number } {
  if (metres <= 200) return { key: 'good', n: Math.max(10, Math.round(metres / 10) * 10) };
  if (metres < 1000) return { key: 'rough', n: Math.round(metres / 50) * 50 };
  return { key: 'veryRough', n: Math.round(metres / 1000) };
}
