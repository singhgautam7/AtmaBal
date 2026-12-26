import { useEffect, useRef } from 'react';

/** Silences sound when she leaves the page or closes it. */
export function useStopOnLeave(stop: () => void) {
  const latest = useRef(stop);
  latest.current = stop;

  useEffect(() => {
    const now = () => latest.current();
    window.addEventListener('pagehide', now);
    window.addEventListener('beforeunload', now);
    return () => {
      window.removeEventListener('pagehide', now);
      window.removeEventListener('beforeunload', now);
      now();
    };
  }, []);
}
