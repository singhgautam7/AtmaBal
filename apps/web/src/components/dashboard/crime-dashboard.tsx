'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconChevronRight, IconWind } from '@/components/icons';
import { CitySelector } from '@/components/layout/city-selector';
import type { CityMeta, CrimeData, JusticeData } from '@/data/types';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { COMPARE_FROM, yearBefore } from '@/lib/crime';
import { fmtN } from '@/lib/format';
import { CrimeTypes } from './crime-types';

export interface CityCrime {
  crime: CrimeData;
  justice: JusticeData | null;
}

export interface DashboardProps {
  locale: string;
  cities: Pick<CityMeta, 'id' | 'name'>[];
  initial: CityCrime;
}

/** One city at a time. The city lives in ?city= and only its file is loaded. */
export function CrimeDashboard({ locale, cities, initial }: DashboardProps) {
  const t = useT('crime');
  const [city, setCity] = useState(initial.crime.city);
  const [{ crime, justice }, setData] = useState<CityCrime>(initial);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [year, setYear] = useState(crime.years[crime.years.length - 1]!);

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('city');
    if (asked && cities.some((c) => c.id === asked)) setCity(asked);
  }, [cities]);

  useEffect(() => {
    setFailed(false);
    if (city === initial.crime.city) return setData(initial);
    const stop = new AbortController();
    fetch(`/crime-data/${city}.json`, { signal: stop.signal })
      .then((res) => (res.ok ? (res.json() as Promise<CityCrime>) : Promise.reject(res.status)))
      .then(setData)
      .catch(() => stop.signal.aborted || setFailed(true));
    return () => stop.abort();
  }, [city, initial, attempt]);

  const choose = (id: string) => {
    setCity(id);
    window.history.replaceState(null, '', `?city=${id}`);
  };

  const total = crime.totals[String(year)] ?? 0;
  const before = yearBefore(crime.totals, year);
  const way = before === null ? 'only' : total > before ? 'up' : total < before ? 'down' : 'same';
  const most = Math.max(...Object.values(crime.totals));
  const rate = crime.ratePerLakh[String(year)];
  const loading = crime.city !== city;

  return (
    <div className="flex flex-col gap-3 lg:gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1">
        <h1 className="title-page">{t('title')}</h1>
        <CitySelector cities={cities} value={city} onChange={choose} label={t('city')} look="pill" />
      </div>
      {failed ? (
        <Card variant="warm" className="flex flex-col items-start gap-3">
          <p role="alert">{t('loadFailed')}</p>
          <Button onClick={() => setAttempt((n) => n + 1)}>{t('retry')}</Button>
        </Card>
      ) : (
        <div aria-busy={loading} className={cn('flex flex-col gap-3 transition-opacity lg:gap-5', loading && 'opacity-50')}>
          <p
            key={`${crime.city}-${year}`}
            aria-live="polite"
            className="rise max-w-[800px] font-display text-[21px] font-medium leading-snug lg:text-[30px] lg:leading-[1.33]"
          >
            {t(`lead.${way}`, {
              count: fmtN(total),
              city: crime.cityName,
              year: String(year),
              before: fmtN(before ?? 0),
              last: String(year - 1),
            })}
          </p>
          {/* Phones read straight down. Wide screens put the notes in a side column. */}
          <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-6 lg:gap-y-5">
            <Card variant="warm" as="section" className="lg:col-start-2">
              <h2 className="mb-1 font-sans text-[17px] font-bold">{t('reported.title')}</h2>
              <p className="leading-normal">{t('reported.text')}</p>
            </Card>

            <div className="flex min-w-0 flex-col gap-3 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:gap-5">
              <Card as="section" className="flex flex-col gap-3 border-line-strong lg:p-6">
                <div>
                  <h2 className="title-section">{t('chart.title')}</h2>
                  <p className="mt-0.5 text-ink-soft">{t('chart.hint')}</p>
                </div>
                <div role="group" aria-label={t('chart.year')} className="flex [--bar-max:145px] lg:[--bar-max:205px]">
                  {crime.years.map((y) => {
                    const cases = crime.totals[String(y)] ?? 0;
                    const on = y === year;
                    return (
                      <button
                        key={y}
                        type="button"
                        aria-pressed={on}
                        aria-label={t('chart.bar', { year: String(y), count: fmtN(cases) })}
                        onClick={() => setYear(y)}
                        className={cn('min-w-12 flex-1', on ? 'font-bold text-ink' : 'font-medium text-ink-soft')}
                      >
                        <span className="flex h-[calc(var(--bar-max)+45px)] flex-col items-center justify-end gap-1.5 border-b-[1.5px] border-line-control">
                          {fmtN(cases)}
                          <span
                            style={{ height: `max(3px, calc(var(--bar-max) * ${cases / most}))` }}
                            className={cn(
                              'w-[34px] rounded-t-[6px] transition-[height,background-color] duration-[320ms] ease-[cubic-bezier(.22,1,.36,1)] lg:w-14',
                              on ? 'bg-teal' : 'bg-teal/40',
                            )}
                          />
                        </span>
                        <span className="block pt-2">{y}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="border-t border-line pt-3 text-[17px]">
                  {rate !== undefined && t('chart.rate', { rate: Math.round(rate), year: String(year) })}{' '}
                  <span className="text-ink-soft">{t('chart.census', { year: String(crime.populationBaseYear) })}</span>
                </p>
                <p className="text-ink-soft">
                  {t('chart.covid', { first: String(COMPARE_FROM - 2), second: String(COMPARE_FROM - 1), from: String(COMPARE_FROM) })}
                </p>
              </Card>
              <CrimeTypes crime={crime} year={year} />
            </div>

            <div className="flex flex-col gap-3 lg:col-start-2 lg:gap-5">
              {justice && (
                <Card as="section" className="border-line-strong lg:p-6">
                  <h2 className="title-section">{t('justice.title')}</h2>
                  <p className="mt-1.5 text-ink-soft">{t('justice.scope', { state: justice.scopeName, year: String(justice.year) })}</p>
                  <ul className="mt-2.5">
                    {(
                      [
                        ['investigation', justice.pendingInvestigationRate],
                        ['trial', justice.pendingTrialRate],
                        ['conviction', justice.convictionRate],
                      ] as const
                    ).map(([key, value]) => (
                      <li key={key} className="flex items-center gap-4 border-t border-line py-2.5">
                        <span className="w-14 flex-none font-display text-[26px] font-semibold tabular-nums">{Math.round(value)}</span>
                        <span className="text-[17px] leading-snug">{t(`justice.${key}`)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 rounded-md bg-accent-soft px-3.5 py-3 text-[17px]">{t('justice.callout')}</p>
                  <Link href={`/${locale}/options/`} prefetch={false} className="mt-3 inline-flex min-h-12 items-center gap-1 font-bold">
                    {t('justice.options')}
                    <IconChevronRight strokeWidth={2} />
                  </Link>
                </Card>
              )}
              <Card variant="calm" as="section">
                <h2 className="title-section">{t('heavy.title')}</h2>
                <p className="mb-2.5 mt-1.5 text-[17px]">{t('heavy.text')}</p>
                <ButtonLink href={`/${locale}/calm/`} className="min-h-[58px] w-full !bg-teal text-[18px]">
                  <IconWind size={21} strokeWidth={1.8} />
                  {t('heavy.calm')}
                </ButtonLink>
              </Card>
              <section className="border-t border-line-strong pt-4">
                <h2 className="mb-1 font-sans text-[17px] font-bold">{t('source.title')}</h2>
                <p className="leading-normal text-ink-soft">
                  {t('source.text', { from: String(crime.years[0]), to: String(crime.years[crime.years.length - 1]) })}
                </p>
                <Link href={`/${locale}/methodology/`} prefetch={false} className="inline-flex min-h-12 items-center font-bold">
                  {t('source.link')}
                </Link>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
