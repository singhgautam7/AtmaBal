'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Segmented } from '@/components/periods/segmented';
import type { CrimeData } from '@/data/types';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { COMPARE_FROM, figures, OTHER, ranked, REGROUPED_IN, share, yearPairs } from '@/lib/crime';
import { fmtN } from '@/lib/format';

const VIEWS = ['numbers', 'share', 'compare'] as const;
type View = (typeof VIEWS)[number];

/** Closed until she opens it: the types are named here. Three ways to see the same figures. */
export function CrimeTypes({ crime, year }: { crime: CrimeData; year: number }) {
  const t = useT('crime');
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>('numbers');
  const [picked, setPicked] = useState<string | null>(null);
  const [pair, setPair] = useState('');

  const names = new Map(Object.values(crime.heads.byYear).flatMap((y) => y.items.map((h) => [h.id, h.name] as const)));
  /** The data's own name covers a type we have no text for yet. */
  const name = (id: string) => (t.has(`heads.${id}`) ? t(`heads.${id}`) : (names.get(id) ?? id));

  const now = figures(crime.heads.byYear[String(year)]);
  const before = year > COMPARE_FROM ? figures(crime.heads.byYear[String(year - 1)]) : null;
  const total = crime.totals[String(year)] ?? 0;
  const ids = ranked(now);
  const percent = (id: string) => {
    const pct = share(now.get(id)!, total);
    return pct === null ? t('types.underOne') : `${pct}%`;
  };

  const pairs = yearPairs(crime.heads).map(([a, b]) => ({ a, b, id: `${a}-${b}`, text: `${a}, ${b}` }));
  const chosen = pairs.find((p) => p.id === pair) ?? pairs.find((p) => p.b === REGROUPED_IN) ?? pairs[0];

  return (
    <Card as="section" className="flex flex-col gap-3.5 border-line-strong lg:p-6">
      <h2 className="title-section">{t('types.title')}</h2>
      {!open ? (
        <p className="text-[17px]">{t('types.closed')}</p>
      ) : (
        <div className="rise flex flex-col gap-3.5">
          <Segmented label={t('types.how')} options={VIEWS.map((id) => ({ id, text: t(`types.${id}`) }))} value={view} onChange={setView} />
          {view === 'compare' && chosen ? (
            <Compare crime={crime} pairs={pairs} pair={chosen} onPair={setPair} name={name} />
          ) : !ids.length ? (
            <p className="text-[17px]">
              {t('types.noYear', { year: String(year), years: crime.heads.availableYears.join(', ') })}
            </p>
          ) : view === 'numbers' ? (
            <div key={`${crime.city}-${year}`} className="rise">
              <p className="mb-3 text-ink-soft">{t('types.once', { city: crime.cityName, year: String(year) })}</p>
              <ul>
                {ids.map((id) => (
                  <li key={id} className="flex flex-col gap-1.5 border-t border-line py-3">
                    <span className="flex justify-between gap-3 text-[17px]">
                      <span>{name(id)}</span>
                      <b className="tabular-nums">{fmtN(now.get(id)!)}</b>
                    </span>
                    <Bar part={now.get(id)! / Math.max(...now.values())} />
                    {before && (
                      <span className="text-ink-soft">
                        {before.has(id)
                          ? t('types.last', { year: String(year - 1), count: fmtN(before.get(id)!) })
                          : t('types.lastNone', { year: String(year - 1) })}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Share
              key={`${crime.city}-${year}`}
              ids={ids}
              now={now}
              total={total}
              picked={picked !== null && now.has(picked) ? picked : ids[0]!}
              onPick={setPicked}
              name={name}
              percent={percent}
              intro={t('types.pick', { city: crime.cityName, year: String(year) })}
              label={t('types.ring', { city: crime.cityName, year: String(year) })}
            />
          )}
        </div>
      )}
      <Button variant="outline" aria-expanded={open} onClick={() => setOpen(!open)} className="self-start">
        {t(open ? 'types.hide' : 'types.show')}
      </Button>
    </Card>
  );
}

function Bar({ part, light }: { part: number; light?: boolean }) {
  return (
    <span aria-hidden className="block h-2 flex-1">
      <span
        style={{ width: `${part * 100}%` }}
        className={cn('block h-full min-w-[2px] rounded-e-[3px]', light ? 'bg-teal/40' : 'bg-teal')}
      />
    </span>
  );
}

const at = (r: number, turn: number) => `${(Math.sin(turn * 2 * Math.PI) * r).toFixed(2)} ${(-Math.cos(turn * 2 * Math.PI) * r).toFixed(2)}`;

/** One type dark, the rest light. No colour key: 13 colours cannot be told apart. */
function Share({
  ids,
  now,
  total,
  picked,
  onPick,
  name,
  percent,
  intro,
  label,
}: {
  ids: string[];
  now: Map<string, number>;
  total: number;
  picked: string;
  onPick: (id: string) => void;
  name: (id: string) => string;
  percent: (id: string) => string;
  intro: string;
  label: string;
}) {
  const t = useT('crime');
  let end = 0;
  const arcs = ids.map((id) => {
    const start = end;
    end += now.get(id)! / total;
    const big = end - start > 0.5 ? 1 : 0;
    return { id, d: `M${at(100, start)}A100 100 0 ${big} 1 ${at(100, end)}L${at(62, end)}A62 62 0 ${big} 0 ${at(62, start)}Z` };
  });

  return (
    <div className="rise flex flex-col gap-3.5">
      <p className="text-ink-soft">{intro}</p>
      <div className="flex flex-wrap items-start gap-x-7 gap-y-4">
        <div className="flex flex-[1_1_260px] flex-col items-center gap-3">
          <div className="relative w-full max-w-[260px]">
            <svg viewBox="-104 -104 208 208" role="img" aria-label={label} className="block w-full">
              {arcs.map((arc) => (
                <path
                  key={arc.id}
                  d={arc.d}
                  fill="var(--teal)"
                  fillOpacity={arc.id === picked ? 1 : 0.32}
                  stroke="var(--surface)"
                  strokeWidth={2}
                  onClick={() => onPick(arc.id)}
                  className="cursor-pointer transition-[fill-opacity]"
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-[36px] font-semibold leading-tight">{percent(picked)}</span>
              <span className="text-ink-soft">{t('types.ofAll')}</span>
            </div>
          </div>
          <p aria-live="polite" className="text-center text-[17px]">
            <b>{name(picked)}</b>
            <br />
            {t('types.ofTotal', { count: fmtN(now.get(picked)!), total: fmtN(total) })}
          </p>
        </div>
        <div className="flex flex-[1_1_260px] flex-col">
          {ids.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === picked}
              onClick={() => onPick(id)}
              className={cn(
                'flex min-h-12 items-center justify-between gap-3 rounded-md px-3 py-1.5 text-start leading-snug',
                id === picked ? 'bg-teal-soft font-bold' : 'font-medium',
              )}
            >
              {name(id)}
              <span className="flex-none tabular-nums">{percent(id)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

type Pair = { a: number; b: number; id: string; text: string };

function Compare({
  crime,
  pairs,
  pair: { a, b, id: value },
  onPair,
  name,
}: {
  crime: CrimeData;
  pairs: Pair[];
  pair: Pair;
  onPair: (id: string) => void;
  name: (id: string) => string;
}) {
  const t = useT('crime');
  const early = figures(crime.heads.byYear[String(a)]);
  const late = figures(crime.heads.byYear[String(b)]);
  const both = ranked(late).filter((id) => early.has(id));
  const gaps = [...new Set([...early.keys(), ...late.keys()])].filter((id) => id !== OTHER && !both.includes(id));
  const most = Math.max(...both.flatMap((id) => [early.get(id)!, late.get(id)!]));

  return (
    <>
      <Segmented label={t('types.pairs')} options={pairs} value={value} onChange={onPair} />
      <div key={`${crime.city}-${value}`} className="rise flex flex-col gap-3.5">
        <p className="text-ink-soft">{t('types.lighter', { city: crime.cityName })}</p>
        {b === REGROUPED_IN && (
          <p className="rounded-md bg-accent-soft px-3.5 py-3">{t('types.law', { year: String(b), before: String(a) })}</p>
        )}
        <ul>
          {both.map((id) => (
            <li key={id} className="flex flex-col gap-1 border-t border-line py-3">
              <span className="text-[17px]">{name(id)}</span>
              {([[a, early], [b, late]] as const).map(([y, by]) => (
                <span key={y} className="flex items-center gap-2.5">
                  <span className="w-9 flex-none text-ink-soft">{y}</span>
                  <Bar part={by.get(id)! / most} light={y === a} />
                  <b className="w-12 flex-none text-end tabular-nums">{fmtN(by.get(id)!)}</b>
                </span>
              ))}
            </li>
          ))}
        </ul>
        {gaps.length > 0 && <p className="text-ink-soft">{t('types.gaps', { names: gaps.map(name).join(', ') })}</p>}
      </div>
    </>
  );
}
