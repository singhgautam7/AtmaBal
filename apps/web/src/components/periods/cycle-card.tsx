'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { IconCycle } from '@/components/icons';
import { DatePicker } from '@/components/ui/date-picker';
import { Fold } from '@/components/ui/fold';
import { useLang, useT } from '@/i18n/client';
import { formatDate } from '@/i18n/dates';
import { cycle, localToday, MAX_LENGTH, MIN_LENGTH } from '@/lib/cycle';
import { CyclePhases } from './cycle-phases';

const STEP =
  'press flex h-12 w-12 items-center justify-center rounded-pill border-[1.5px] border-line-control text-[24px] disabled:opacity-40';

/**
 * "Where am I in my cycle?", a fold that is open once a date is in the box.
 * Worked out on the device; nothing is stored.
 */
export function CycleCard({ locale, art }: { locale: string; art: ReactNode[] }) {
  const t = useT('periods');
  const lang = useLang();
  const [last, setLast] = useState('');
  const [length, setLength] = useState(28);
  const result = cycle(last, length, localToday());
  const state = result?.state;
  const date =
    result && formatDate(lang, result.next);
  const link = (route: string, text: string) => (
    <Link href={`/${locale}/${route}/`} prefetch={false} className="flex min-h-12 items-center font-bold">
      {text}
    </Link>
  );

  return (
    <section className="rounded-lg border border-line-strong bg-surface px-4 lg:px-6">
      <Fold icon={<IconCycle size={24} />} title={t('cycle.title')} open={last !== ''}>
        <div className="flex flex-col gap-4 text-[16px] lg:grid lg:grid-cols-3 lg:items-start">
          <p className="text-ink-soft lg:col-span-3">{t('cycle.intro')}</p>
          <div className="flex min-w-0 flex-col gap-3">
            <DatePicker label={t('cycle.lastLabel')} value={last} max={localToday()} onChange={setLast} />
            <div role="group" aria-label={t('cycle.usualAria')} className="flex items-center justify-between gap-2">
              <span className="text-ink-soft">{t('cycle.usualLabel')}</span>
              <span className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={t('cycle.less')}
                  disabled={length <= MIN_LENGTH}
                  onClick={() => setLength(length - 1)}
                  className={STEP}
                >
                  <span aria-hidden>−</span>
                </button>
                <span aria-live="polite" className="min-w-[68px] text-center font-bold">
                  {t('cycle.days', { days: length })}
                </span>
                <button
                  type="button"
                  aria-label={t('cycle.more')}
                  disabled={length >= MAX_LENGTH}
                  onClick={() => setLength(length + 1)}
                  className={STEP}
                >
                  <span aria-hidden>+</span>
                </button>
              </span>
            </div>
            <div aria-live="polite" className="flex flex-col gap-3">
              {state !== 'future' && state !== 'lateLong' && (
                <div key={date || 'none'} className="rise rounded-md bg-accent-soft p-3">
                  <p>{t('cycle.next')}</p>
                  <p className="font-display text-[23px] font-semibold leading-tight">
                    {date ? t('cycle.around', { date }) : t('cycle.noDate')}
                  </p>
                  <p className="mt-1">{t('cycle.estimate')}</p>
                </div>
              )}
              {state === 'future' && <p className="rise rounded-md bg-teal-soft p-3">{t('cycle.states.future')}</p>}
              {state === 'due' && <p className="rise rounded-md bg-teal-soft p-3">{t('cycle.states.due')}</p>}
              {(state === 'late' || state === 'lateLong') && (
                <div className="rise rounded-md bg-teal-soft px-3 pt-3">
                  <p>{t(`cycle.states.${state}`, { days: result!.daysLate })}</p>
                  {link('periods/late', t('cycle.states.lateLink'))}
                </div>
              )}
              {state === 'odd' && (
                <div className="rise rounded-md bg-teal-soft px-3 pt-3">
                  <p>{t('cycle.states.odd')}</p>
                  {link('periods/irregular', t('guides.irregular.title'))}
                </div>
              )}
            </div>
            <p className="touch-only text-[15px] text-ink-soft">{t('cycle.private')}</p>
            <p className="mouse-only text-[15px] text-ink-soft">{t('cycle.privateDesktop')}</p>
          </div>
          {state === 'ok' && <CyclePhases key={`${last} ${length}`} length={length} today={result!.day} art={art} />}
        </div>
      </Fold>
    </section>
  );
}
