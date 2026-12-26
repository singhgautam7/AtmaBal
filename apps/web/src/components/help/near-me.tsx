'use client';

import { useEffect, useMemo, useState } from 'react';
import { CitySelector } from '@/components/layout/city-selector';
import { IconLocate } from '@/components/icons';
import { Toast } from '@/components/ui/toast';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { hasAppleMaps, searchUrl } from '@/lib/maps';
import {
  FILTERS,
  SEARCH_WORDS,
  nearestCity,
  placesFor,
  sortPlaces,
  typesFor,
  type Filter,
  type NearCity,
  type Point,
} from '@/lib/places';
import { MapCanvas } from './map-canvas';
import { TickIcon } from './marks';
import { PlaceList } from './place-list';
import { Sheet } from './sheet';
import { useLocation } from './use-location';
import { usePlaces } from './use-places';

const PAGE = 40;

const showChip = (el: HTMLElement | null) => el?.scrollIntoView({ inline: 'center', block: 'nearest' });

export function NearMe({ cities }: { cities: NearCity[] }) {
  const t = useT('map');
  const common = useT('common');
  const [cityId, setCityId] = useState('bengaluru');
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [height, setHeight] = useState(436);
  const [moved, setMoved] = useState<'moved' | 'uncovered' | null>(null);
  const [apple, setApple] = useState(false);
  const [message, setMessage] = useState('');
  const city = cities.find((c) => c.id === cityId) ?? cities[0]!;

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const type = FILTERS.find((f) => f === query.get('type'));
    const wanted = cities.find((c) => c.id === query.get('city'));
    if (type) setFilter(type);
    if (wanted) setCityId(wanted.id);
    setApple(hasAppleMaps(navigator));
  }, [cities]);

  const reset = () => {
    setSelected(null);
    setLimit(PAGE);
  };

  const { me, state, offline, ask } = useLocation((found: Point) => {
    const near = nearestCity(found, cities);
    setMoved(near ? (near.id === cityId ? null : 'moved') : 'uncovered');
    if (near) setCityId(near.id);
    reset();
  });

  const types = useMemo(() => typesFor(filter), [filter]);
  const { places, loading, failed, retry } = usePlaces(city.id, types);
  const sorted = useMemo(() => sortPlaces(placesFor(filter, places), me), [filter, places, me]);

  const pick = (id: string) => {
    setSelected(id);
    const index = sorted.findIndex((p) => p.id === id);
    if (index >= limit) setLimit(index + 1);
    setHeight((h) => (h < 436 ? 436 : h));
    requestAnimationFrame(() =>
      document.querySelector(`[data-place="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'nearest' }),
    );
  };

  const shared = (ok: boolean) => {
    setMessage(ok ? t('card.shared') : common('call.copyFailed'));
    setTimeout(() => setMessage(''), 3000);
  };

  const note =
    state === 'asking'
      ? t('location.asking')
      : state === 'denied'
        ? t('location.denied')
        : state === 'notFound'
          ? t('location.notFound')
          : moved === 'moved'
            ? t('location.moved', { city: city.name })
            : null;

  const locate = (wide: boolean) => (
    <button
      type="button"
      onClick={ask}
      disabled={state === 'asking'}
      aria-label={t('location.button')}
      className={cn(
        'press flex h-[52px] items-center justify-center gap-2 rounded-pill border border-line-strong bg-surface font-bold text-accent-deep shadow-pop',
        wide ? 'px-5' : 'w-[52px]',
      )}
    >
      <IconLocate size={22} />
      {wide && t('location.button')}
    </button>
  );

  return (
    <div className="relative h-[calc(100dvh-123px)] min-h-[420px] overflow-hidden bg-map-land lg:h-dvh">
      <MapCanvas places={sorted} center={city.center} me={me} selected={selected} sheet={height} onSelect={pick} />

      <div
        role="group"
        aria-label={t('filtersLabel')}
        className="absolute inset-x-0 top-0 z-10 flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] lg:left-[440px] lg:top-[92px] lg:flex-wrap lg:p-0 lg:pr-6"
      >
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            // A filter opened from a link may start outside the scrolling row.
            ref={filter === f ? showChip : undefined}
            onClick={() => {
              setFilter(f);
              reset();
            }}
            className={cn(
              'press flex h-12 flex-none items-center gap-1.5 whitespace-nowrap rounded-pill border-[1.5px] px-4 shadow-card',
              filter === f
                ? 'border-accent-fill bg-accent-fill font-bold text-on-fill'
                : 'border-line-strong bg-surface font-semibold text-ink',
            )}
          >
            {filter === f && <TickIcon />}
            {t(`filters.${f}`)}
          </button>
        ))}
      </div>

      {/* Above the Get help now button that the page frame puts bottom right. */}
      <div className="absolute bottom-[104px] right-6 z-10 hidden lg:block">{locate(true)}</div>

      <Sheet height={height} onHeight={setHeight} resizeLabel={t('sheet.resize')} floating={locate(false)}>
        <div className="flex flex-none items-center justify-between gap-3 px-4 lg:pt-3">
          <h1 className="text-[23px] font-medium">{t('heading')}</h1>
          <CitySelector
            cities={cities}
            value={city.id}
            label={t('city')}
            onChange={(id) => {
              setCityId(id);
              setMoved(null);
              reset();
            }}
          />
        </div>
        <div
          role="region"
          aria-label={t('sheet.label')}
          tabIndex={0}
          className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 pb-6"
        >
          <p className="text-[15px] text-ink-soft">{t('location.privacy')}</p>
          <div role="status" className="empty:hidden">
            {note && <p key={note} className="rise font-semibold">{note}</p>}
            {offline && <p className="font-semibold">{t('location.offline')}</p>}
          </div>
          {moved === 'uncovered' && (
            <div className="rise rounded-lg border border-line-control bg-surface p-4">
              <p className="font-semibold">{t('location.uncovered')}</p>
              <ul>
                {(['women', 'police', 'osc', 'hospital'] as const).map((type) => (
                  <li key={type}>
                    <a
                      href={searchUrl(SEARCH_WORDS[type])}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-12 items-center underline"
                    >
                      {t(`maps.search.${type}`)}
                      <span className="sr-only"> ({t('maps.opens')})</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {me && <p className="text-[15px] text-ink-faint">{t('location.straight')}</p>}
          <PlaceList
            city={city}
            filter={filter}
            places={sorted}
            limit={limit}
            loading={loading}
            failed={failed}
            selected={selected}
            apple={apple}
            onSelect={setSelected}
            onMore={() => setLimit((n) => n + PAGE)}
            onRetry={retry}
            onShared={shared}
          />
        </div>
      </Sheet>
      <Toast message={message} />
    </div>
  );
}
