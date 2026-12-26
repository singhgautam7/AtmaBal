'use client';

import { useState, useSyncExternalStore } from 'react';
import { useLang, useT } from '@/i18n/client';
import { formatDate } from '@/i18n/dates';
import { CopyButton } from '@/components/ui/copy-button';
import { ExternalLink } from '@/components/ui/external-link';
import { accuracyWords, type Fix, type LocationError } from '@/lib/location';
import { hasAppleMaps, locationShareUrl } from '@/lib/maps';
import { buildMessage, smsHref, whatsappHref } from '@/lib/share-location';
import { ACTION, FIELD, PANEL } from './styles';

export type LocationState = 'idle' | 'asking' | 'ready' | LocationError;

function watchOnline(changed: () => void) {
  window.addEventListener('online', changed);
  window.addEventListener('offline', changed);
  return () => {
    window.removeEventListener('online', changed);
    window.removeEventListener('offline', changed);
  };
}

export function SharePanel({
  state,
  fix,
  onAsk,
}: {
  state: LocationState;
  fix: Fix | null;
  onAsk: () => void;
}) {
  const t = useT('unsafe');
  const lang = useLang();
  const online = useSyncExternalStore(watchOnline, () => navigator.onLine, () => true);
  const [place, setPlace] = useState('');
  const [typedAt, setTypedAt] = useState(0);

  const words = fix && accuracyWords(fix.accuracy);
  const accuracy = words ? t(`accuracy.${words.key}`, { n: words.n }) : undefined;
  const typed = place.trim();
  const message =
    fix || typed
      ? buildMessage(t, {
          place: typed,
          link: fix ? locationShareUrl(fix) : undefined,
          accuracy,
          time: formatDate(lang, fix?.at ?? typedAt, {
            day: 'numeric',
            month: 'short',
            hour: 'numeric',
            minute: '2-digit',
          }),
        })
      : '';

  return (
    <div id="share-panel" className={PANEL}>
      <div role="status" className="flex flex-col gap-1 text-[17px] empty:hidden">
        {state === 'asking' && <p>{t('share.asking')}</p>}
        {state === 'denied' && (
          <>
            <p className="font-bold">{t('share.denied')}</p>
            <p>{t('share.allow')}</p>
          </>
        )}
        {state === 'failed' && <p>{t('share.failed')}</p>}
        {state === 'ready' && (
          <>
            <p className="font-bold">{t('share.ready')}</p>
            <p>{accuracy}</p>
          </>
        )}
        {!online && <p>{t('share.offline')}</p>}
      </div>
      {state !== 'asking' && (
        <button type="button" onClick={onAsk} className={ACTION}>
          {state === 'ready' ? t('share.again') : t('share.retry')}
        </button>
      )}

      <label className="flex flex-col gap-1 font-semibold">
        {t('share.placeLabel')}
        <input
          type="text"
          value={place}
          onChange={(e) => {
            setPlace(e.target.value);
            setTypedAt(Date.now());
          }}
          autoComplete="off"
          maxLength={200}
          className={FIELD}
        />
        <span className="text-[15px] font-normal text-ink-soft">{t('share.placeHint')}</span>
      </label>

      {message && (
        <>
          <p className="font-semibold">{t('share.messageLabel')}</p>
          <p className="select-all whitespace-pre-line break-words rounded-md bg-paper p-3">{message}</p>
          {typeof navigator.share === 'function' && (
            <button
              type="button"
              onClick={() => void navigator.share({ text: message }).catch(() => {})}
              className={ACTION}
            >
              {t('share.send')}
            </button>
          )}
          <ExternalLink href={whatsappHref(message)} className={ACTION}>
            {t('share.whatsapp')}
          </ExternalLink>
          <a href={smsHref(message, hasAppleMaps(navigator))} className={ACTION}>
            {t('share.sms')}
          </a>
          <CopyButton value={message} className={ACTION}>
            {t('share.copy')}
          </CopyButton>
          <p className="text-ink-soft">{t('share.unknown')}</p>
        </>
      )}
    </div>
  );
}
