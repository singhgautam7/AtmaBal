'use client';

import { useState } from 'react';
import { IconPhone, IconShare } from '@/components/icons';
import { buttonClass } from '@/components/ui/button';
import { CallButton } from '@/components/ui/call-button';
import { CopyButton, copyText } from '@/components/ui/copy-button';
import { ExternalLink } from '@/components/ui/external-link';
import { useLang, useT } from '@/i18n/client';
import { formatDate } from '@/i18n/dates';
import { cn } from '@/lib/cn';
import { appleDirectionsUrl, directionsUrl } from '@/lib/maps';
import { phoneParts, spot, type Located } from '@/lib/places';
import { CommunityIcon, TickIcon } from './marks';

const ACTION = 'press inline-flex min-h-12 items-center justify-center gap-2 px-1 text-[16px] font-bold text-accent-deep';

export function PlaceCard({
  place,
  selected,
  apple,
  onSelect,
  onShared,
}: {
  place: Located;
  selected: boolean;
  /** Also offer Apple Maps (iPhone, iPad, Mac with touch). */
  apple: boolean;
  onSelect: () => void;
  onShared: (ok: boolean) => void;
}) {
  const t = useT('map');
  const lang = useLang();
  const [sharing, setSharing] = useState(false);
  const name = place.name || t(`unnamed.${place.type}`);
  const at = spot(place);
  const phone = phoneParts(place.phone);
  const checked = new Date(place.lastChecked);

  const share = async () => {
    const text = [name, place.addr, phone?.shown, at && directionsUrl(at)].filter(Boolean).join('\n');
    if (navigator.share) {
      // Closing the share sheet rejects: nothing to do.
      setSharing(true);
      await navigator.share({ title: name, text }).catch(() => {});
      setSharing(false);
    } else onShared(await copyText(text));
  };

  const distance =
    place.km === null
      ? null
      : place.km < 1
        ? t('card.m', { value: String(Math.max(50, Math.round(place.km * 20) * 50)) })
        : t('card.km', { value: place.km.toFixed(1) });

  return (
    <li
      data-place={place.id}
      className={cn('rounded-lg border-[1.5px] bg-surface p-4', selected ? 'border-ink' : 'border-line-strong')}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[19px]">
          {at ? (
            <button
              type="button"
              onClick={onSelect}
              aria-pressed={selected}
              aria-label={t('card.show', { name })}
              className="-my-2.5 min-h-12 text-start"
            >
              {name}
            </button>
          ) : (
            name
          )}
        </h3>
        {distance && <span className="flex-none text-[17px] font-bold">{distance}</span>}
      </div>

      <p className="mt-1 text-ink-soft">{t(`types.${place.type}`)}</p>
      <p className="text-ink-soft">{place.addr || t('card.address')}</p>
      {!at && <p className="mt-1 font-semibold">{t(phone ? 'card.noSpotPhone' : 'card.noSpot')}</p>}
      {place.emergency && <p className="mt-1 font-semibold">{t('card.emergency')}</p>}
      {place.traffic && <p className="mt-1 font-semibold">{t('card.traffic')}</p>}

      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        {place.status === 'verified' ? (
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-teal px-3 py-1 text-[15px] font-bold text-on-fill">
            <TickIcon />
            {t('card.official')}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-pill border-[1.5px] border-dashed border-line-control px-3 py-1 text-[15px] font-semibold">
            <CommunityIcon />
            {t('card.community')}
          </span>
        )}
        {!Number.isNaN(checked.getTime()) && (
          <span className="text-[15px] text-ink-faint">
            {t('card.checked', {
              date: formatDate(lang, checked, { dateStyle: 'long' }),
            })}
          </span>
        )}
      </p>
      {place.sourceUrl && (
        <ExternalLink href={place.sourceUrl} className="-my-1.5 inline-flex min-h-12 items-center text-[15px] underline">
          {t('card.source', { name: place.source })}
        </ExternalLink>
      )}
      <p className="text-[15px] text-ink-faint">
        {place.hours ? t('card.hours', { hours: place.hours }) : t('card.hoursNone')}
        {!phone && ` · ${t('card.phone')}`}
      </p>

      {place.type === 'osc' && (
        <div className="mt-3">
          <p className="mb-2 font-semibold">{t('notes.osc')}</p>
          <CallButton id="women" />
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {phone && (
          <>
            <a href={`tel:${phone.dial}`} className={buttonClass('primary', 'touch-only min-w-[45%] flex-1 flex-col gap-0')}>
              <span className="inline-flex items-center gap-2">
                <IconPhone size={18} strokeWidth={2} />
                {t('card.call')}
              </span>
              <span className="text-[14px] font-medium">{phone.shown}</span>
            </a>
            <a href={`tel:${phone.dial}`} className="mouse-only basis-full flex-col text-ink">
              <span className="text-[26px] font-bold leading-tight">{phone.shown}</span>
            </a>
          </>
        )}
        {at && (
          <ExternalLink href={directionsUrl(at)} className={buttonClass('outline', 'min-w-[45%] flex-1 flex-col gap-0')}>
            <span>{t('card.directions')}</span>
            <span className="text-[14px] font-medium">{t('maps.opens')}</span>
          </ExternalLink>
        )}
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
        {phone && (
          <CopyButton value={phone.dial} className={ACTION}>
            {t('card.copyNumber')}
          </CopyButton>
        )}
        {place.addr && (
          <CopyButton value={place.addr} className={ACTION}>
            {t('card.copyAddress')}
          </CopyButton>
        )}
        <button type="button" onClick={share} disabled={sharing} className={ACTION}>
          <IconShare size={18} />
          {t('card.share')}
        </button>
        {at && apple && (
          <ExternalLink href={appleDirectionsUrl(at)} className={ACTION}>
            {t('card.apple')}
          </ExternalLink>
        )}
      </div>
    </li>
  );
}
