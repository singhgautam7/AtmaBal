'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Place, PlaceType } from '@/data/places';

/** The static files for the chosen types, fetched once each. */
export function usePlaces(city: string, types: readonly PlaceType[]) {
  const [files, setFiles] = useState<Record<string, Place[]>>({});
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const wanted = types.map((type) => `/places/${city}/${type}.json`).join(' ');

  useEffect(() => {
    let live = true;
    setFailed(false);
    const urls = wanted ? wanted.split(' ') : [];
    Promise.all(
      urls.map(async (url) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(url);
        const places = (await res.json()) as Place[];
        setFiles((all) => ({ ...all, [url]: places }));
      }),
    ).catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [wanted, attempt]);

  const { places, loading } = useMemo(() => {
    const urls = wanted ? wanted.split(' ') : [];
    const missing = urls.some((url) => !files[url]);
    return {
      // All at once, so the list does not jump. After a failure, whatever did arrive.
      places: missing && !failed ? [] : urls.flatMap((url) => files[url] ?? []),
      loading: missing,
    };
  }, [wanted, files, failed]);

  return { places, loading: loading && !failed, failed: loading && failed, retry: () => setAttempt((n) => n + 1) };
}
