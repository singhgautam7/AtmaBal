'use client';

import { IconExit } from '@/components/icons';
import { Button, buttonClass } from '@/components/ui/button';
import { CallButton } from '@/components/ui/call-button';
import { ExternalLink } from '@/components/ui/external-link';
import { useT } from '@/i18n/client';
import { searchUrl } from '@/lib/maps';
import { SEARCH_WORDS, type Filter, type Located, type NearCity } from '@/lib/places';
import { PlaceCard } from './place-card';

/** Fewer than this and we say the list may be incomplete. */
const SHORT_LIST = 10;

export function PlaceList({
  city,
  filter,
  places,
  limit,
  loading,
  failed,
  selected,
  apple,
  onSelect,
  onMore,
  onRetry,
  onShared,
}: {
  city: NearCity;
  filter: Filter;
  places: Located[];
  limit: number;
  loading: boolean;
  failed: boolean;
  selected: string | null;
  apple: boolean;
  onSelect: (id: string) => void;
  onMore: () => void;
  onRetry: () => void;
  onShared: (ok: boolean) => void;
}) {
  const t = useT('map');
  const shown = places.slice(0, limit);
  const community = filter === 'washroom' || filter === 'pharmacy';
  const empty = !loading && !failed && places.length === 0;

  const search =
    filter !== 'all' ? (
      <div key={filter} className="transition-[opacity,translate] duration-[320ms] starting:-translate-y-2.5 starting:opacity-0">
        <ExternalLink
          href={searchUrl(SEARCH_WORDS[filter])}
          className={buttonClass(empty ? 'primary' : 'outline', 'min-h-14 w-full justify-between')}
        >
          <span className="flex flex-col text-start">
            {t(empty ? 'maps.searchAny' : `maps.search.${filter}`)}
            {!empty && <span className="text-[14px] font-medium">{t('maps.opens')}</span>}
          </span>
          <IconExit size={14} />
        </ExternalLink>
        {empty && <p className="mt-2 text-[15px] text-ink-soft">{t('maps.opensAny')}</p>}
      </div>
    ) : null;

  return (
    <>
      {empty && <p>{t(filter === 'pads' ? 'empty.pads' : 'empty.none')}</p>}
      {filter === 'osc' && empty && (
        <div>
          <p className="mb-2 font-semibold">{t('notes.osc')}</p>
          <CallButton id="women" />
        </div>
      )}
      {search}
      {filter !== 'pads' && <p className="text-[15px] text-ink-soft">{t(`coverage.${city.coverage}`, { city: city.name })}</p>}
      {filter === 'hospital' && <p className="rounded-md bg-accent-soft px-3.5 py-3">{t('notes.hospital')}</p>}
      {community && <p className="text-[15px] text-ink-soft">{t('notes.community')}</p>}
      {filter !== 'all' && filter !== 'pads' && !empty && !loading && !failed && places.length < SHORT_LIST && (
        <p className="text-[15px] text-ink-soft">{t('notes.incomplete')}</p>
      )}

      {/* Holds the space of a list, so nothing below it moves when the list arrives. */}
      {loading && (
        <p role="status" className="min-h-dvh">
          {t('loading')}
        </p>
      )}
      {failed && (
        <div role="alert">
          <p className="mb-2">{t('loadFailed')}</p>
          <Button variant="outline" onClick={onRetry}>
            {t('retry')}
          </Button>
        </div>
      )}

      {places.length > 0 && !loading && (
        <p role="status" className="sr-only">
          {t('count', { count: places.length })}
        </p>
      )}
      {(['verified', 'community'] as const).map((status) => {
        const group = shown.filter((p) => p.status === status);
        if (!group.length) return null;
        return (
          <section key={`${city.id}-${filter}-${status}`} className="rise flex flex-col gap-2.5">
            <div className="px-0.5 pt-1">
              <h2 className="font-sans text-[17px] font-bold">{t(`groups.${status}.title`)}</h2>
              <p className="text-[15px] text-ink-soft">{t(`groups.${status}.body`)}</p>
            </div>
            <ul className="flex flex-col gap-2.5">
              {group.map((place) => (
                <PlaceCard
                  key={place.id}
                  place={place}
                  selected={place.id === selected}
                  apple={apple}
                  onSelect={() => onSelect(place.id)}
                  onShared={onShared}
                />
              ))}
            </ul>
          </section>
        );
      })}
      {places.length > limit && (
        <Button variant="outline" onClick={onMore} className="flex-none">
          {t('showMore')}
        </Button>
      )}
      {filter !== 'pads' && (
        <ExternalLink href="https://www.openstreetmap.org/copyright" className="inline-flex min-h-12 items-center text-[15px] underline">
          {t('map.osm')}
        </ExternalLink>
      )}
    </>
  );
}
