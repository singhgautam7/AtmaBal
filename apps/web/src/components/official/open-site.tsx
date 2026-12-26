'use client';

import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Button, buttonClass } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CopyButton } from '@/components/ui/copy-button';
import { ExternalLink } from '@/components/ui/external-link';
import { Fold } from '@/components/ui/fold';
import { useT } from '@/i18n/client';

function subscribe(change: () => void) {
  window.addEventListener('online', change);
  window.addEventListener('offline', change);
  return () => {
    window.removeEventListener('online', change);
    window.removeEventListener('offline', change);
  };
}

/**
 * The open button and what goes with it. We cannot test another website from
 * here, so this never says a site is down. Nothing about her answer is stored.
 */
export function OpenSite({ url, calls, fallbacks }: { url: string; calls: ReactNode; fallbacks: ReactNode }) {
  const t = useT('official');
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const [clicked, setClicked] = useState(false);
  const [back, setBack] = useState<'no' | 'ask' | 'yes' | 'failed'>('no');

  useEffect(() => {
    if (!clicked) return;
    const seen = () => {
      if (document.visibilityState !== 'visible') return;
      setClicked(false);
      setBack('ask');
    };
    document.addEventListener('visibilitychange', seen);
    return () => document.removeEventListener('visibilitychange', seen);
  }, [clicked]);

  return (
    <div className="flex flex-col gap-3" data-noprint>
      {!online && (
        <Card variant="warm" className="rise flex flex-col gap-3">
          <h2 className="title-section" role="status">{t('shared.offlineTitle')}</h2>
          <p>{t('shared.offlineBody')}</p>
          {calls}
        </Card>
      )}
      <ExternalLink href={url} onClick={() => setClicked(true)} className={buttonClass('primary', 'min-h-14')}>
        {t('shared.open')}
      </ExternalLink>
      <p className="text-ink-soft">{t('shared.opens')}</p>
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 basis-56 break-all">
          <span className="sr-only">{t('shared.address')}: </span>
          <bdi dir="ltr">{url}</bdi>
        </p>
        <CopyButton value={url} className="rounded-pill border-[1.5px] border-line-control px-4 font-semibold">
          {t('shared.copyAddress')}
        </CopyButton>
      </div>

      <div aria-live="polite">
        {back === 'ask' && (
          <Card variant="strong" className="rise flex flex-col gap-3">
            <h2 className="title-section">{t('shared.backTitle')}</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setBack('yes')}>{t('shared.backYes')}</Button>
              <Button variant="outline" onClick={() => setBack('failed')}>{t('shared.backNo')}</Button>
              <Button variant="text" onClick={() => setBack('no')}>{t('shared.backLater')}</Button>
            </div>
          </Card>
        )}
        {back === 'yes' && <p className="rise">{t('shared.backYesNote')}</p>}
        {back === 'failed' && <div className="rise">{fallbacks}</div>}
      </div>

      <Card variant="strong" className="py-0.5">
        <Fold title={t('shared.troubleTitle')}>
          <p>{t('shared.troubleIntro')}</p>
          <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5">
            {t.keys('shared')
              .filter((k) => /^try[A-Z]/.test(k))
              .map((k) => (
                <li key={k}>{t(`shared.${k}`)}</li>
              ))}
          </ul>
        </Fold>
      </Card>
    </div>
  );
}
