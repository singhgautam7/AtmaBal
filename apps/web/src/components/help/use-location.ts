'use client';

import { useEffect, useState } from 'react';
import type { Point } from '@/lib/places';

export type LocationState = 'off' | 'asking' | 'denied' | 'notFound';

/** One reading, only when she asks. It stays in memory and nowhere else. */
export function useLocation(onFound: (me: Point) => void) {
  const [me, setMe] = useState<Point | null>(null);
  const [state, setState] = useState<LocationState>('off');
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  const ask = () => {
    if (!navigator.geolocation) return setState('notFound');
    setState('asking');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const found = { lat: coords.latitude, lng: coords.longitude };
        setMe(found);
        setState('off');
        onFound(found);
      },
      (error) => setState(error.code === error.PERMISSION_DENIED ? 'denied' : 'notFound'),
      { timeout: 10000, maximumAge: 60000 },
    );
  };

  return { me, state, offline, ask };
}
