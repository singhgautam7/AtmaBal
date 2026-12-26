'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLang, useT } from '@/i18n/client';
import { IconChevronDown } from '@/components/icons';
import { ExternalLink } from '@/components/ui/external-link';
import type { Place } from '@/data/places';
import { haversineKm } from '@/lib/haversine';
import type { Fix } from '@/lib/location';
import { directionsUrl, searchUrl } from '@/lib/maps';
import { UnsafeIcon } from './icons';
import { ACTION, PANEL, WARM_TILE } from './styles';

export interface CityPoint {
  id: string;
  lat: number;
  lng: number;
}

type Spot = Place & { lat: number; lng: number; km: number };

/** Further than this from a city's stations, we have no list for her. */
const CITY_RANGE_KM = 60;

/** Nearest verified station from the city files. Her position stays here. */
async function nearestStation(me: Fix, cities: CityPoint[]): Promise<Spot | null> {
  const [city] = cities
    .map((c) => ({ id: c.id, km: haversineKm(me, c) }))
    .sort((a, b) => a.km - b.km);
  if (!city || city.km > CITY_RANGE_KM) return null;
  const files = await Promise.all(
    ['police', 'women'].map(async (type) => {
      const res = await fetch(`/places/${city.id}/${type}.json`);
      if (!res.ok) throw new Error(String(res.status));
      return (await res.json()) as Place[];
    }),
  );
  const spots = files
    .flat()
    .filter((p): p is Place & { lat: number; lng: number } => p.status === 'verified' && !p.traffic && p.lat !== null && p.lng !== null)
    .map((p) => ({ ...p, km: haversineKm(me, p) }))
    .sort((a, b) => a.km - b.km);
  return spots[0] ?? null;
}

/** Native <details>: the Google Maps links work without JavaScript. */
export function SafePlaces({ fix, cities }: { fix: Fix | null; cities: CityPoint[] }) {
  const t = useT('unsafe');
  const locale = useLang();
  const [open, setOpen] = useState(false);
  /** undefined = looking, 'error' = list did not load. */
  const [station, setStation] = useState<Spot | null | 'error'>();

  useEffect(() => {
    if (!open || !fix) return;
    let live = true;
    setStation(undefined);
    nearestStation(fix, cities).then(
      (s) => live && setStation(s),
      () => live && setStation('error'),
    );
    return () => {
      live = false;
    };
  }, [open, fix, cities]);

  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)} className="flex flex-col">
      <summary className={`${WARM_TILE} min-h-[84px] list-none [&::-webkit-details-marker]:hidden`}>
        <span className="flex-none text-accent-deep">
          <UnsafeIcon name="safe" />
        </span>
        <span className="flex flex-1 flex-col">
          <span className="text-[19px] font-bold leading-tight lg:text-[24px]">{t('safe.title')}</span>
          <span className="text-ink-soft lg:hidden">{t('safe.note')}</span>
          <span className="hidden text-ink-soft lg:inline">{t('safe.noteWide')}</span>
        </span>
        <IconChevronDown strokeWidth={2} className="hidden flex-none text-ink-soft lg:block" />
      </summary>
      <div className={`${PANEL} mt-2`}>
        {(['Police', 'Hospital', 'Shops'] as const).map((kind) => (
          <ExternalLink key={kind} href={searchUrl(t(`safe.query${kind}`))} className={ACTION}>
            {t(`safe.${kind.toLowerCase()}`)}
          </ExternalLink>
        ))}
        <Link href={`/${locale}/map/?type=police`} prefetch={false} className={ACTION}>
          {t('safe.map')}
        </Link>
        {!fix && <p className="text-ink-soft">{t('safe.hint')}</p>}
        {fix && (
          <div role="status" className="flex flex-col gap-2">
            {station === undefined && <p>{t('safe.looking')}</p>}
            {station === 'error' && <p>{t('safe.offline')}</p>}
            {station === null && <p>{t('safe.none')}</p>}
            {station && station !== 'error' && (
              <>
                <h2 className="title-section">{t('safe.nearest')}</h2>
                <p>
                  <span className="font-bold">{station.name}</span>
                  <br />
                  {station.addr}
                  <br />
                  {t('safe.distance', { km: station.km.toFixed(1) })}
                </p>
                <ExternalLink href={directionsUrl(station)} className={ACTION}>
                  {t('safe.directions')}
                </ExternalLink>
              </>
            )}
          </div>
        )}
      </div>
    </details>
  );
}
