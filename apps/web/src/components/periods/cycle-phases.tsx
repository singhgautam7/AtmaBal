'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Fold } from '@/components/ui/fold';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { curveAt, dayFor, phaseOf, type Phase } from '@/lib/cycle';
import { OESTROGEN, PROGESTERONE } from './hormone-paths';

const KEYS = ['period', 'after', 'between', 'before'] as const;
const DOT = [
  { r: 7, className: 'fill-accent stroke-accent' },
  { r: 5.5, className: 'fill-surface stroke-teal' },
  { r: 7.5, className: 'fill-ink stroke-ink' },
  { r: 5.5, className: 'fill-teal stroke-teal' },
] as const;

/**
 * Ring, part buttons and the part's text, as two blocks for the parent to lay
 * out. `today` is her day in the cycle, or null for the fixed example.
 */
export function CyclePhases({
  length,
  today,
  art,
}: {
  length: number;
  today: number | null;
  /** One finished picture per part, from the server. */
  art: ReactNode[];
}) {
  const t = useT('periods');
  const [picked, setPicked] = useState<Phase | null>(null);
  const day =
    picked === null ? (today ?? dayFor(0, length)) : today !== null && phaseOf(today, length) === picked ? today : dayFor(picked, length);
  const phase = phaseOf(day, length);
  const at = `cycle.phases.${KEYS[phase]}`;

  const ring = useRef<SVGGElement>(null);
  const marker = useRef<SVGGElement>(null);
  const position = useRef<number | null>(null);

  // Ring and hormone marker move together (handoff section 8).
  useEffect(() => {
    const to = day - 1;
    const from = position.current ?? 0;
    const ms = position.current === null ? 1600 : 700;
    const paint = (x: number) => {
      position.current = x;
      ring.current?.setAttribute('transform', `rotate(${((x / length) * 360).toFixed(2)})`);
      marker.current?.setAttribute('transform', `translate(${(curveAt(x + 1, length) * 280).toFixed(1)} 0)`);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return paint(to);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const q = Math.min(1, Math.max(0, (now - start) / ms));
      paint(from + (to - from) * (1 - (1 - q) ** 3));
      if (q < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [day, length]);

  return (
    <>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="relative mx-auto w-full max-w-[250px]">
          <svg viewBox="-124 -124 248 248" role="img" aria-label={t('phasesGuide.ringAria')} className="block w-full">
            {Array.from({ length }, (_, i) => {
              const angle = (i / length) * 2 * Math.PI - Math.PI / 2;
              const k = phaseOf(i + 1, length);
              return (
                <circle
                  key={i}
                  cx={(Math.cos(angle) * 104).toFixed(1)}
                  cy={(Math.sin(angle) * 104).toFixed(1)}
                  r={DOT[k].r}
                  strokeWidth="2"
                  className={DOT[k].className}
                  opacity={k === phase ? 1 : 0.4}
                />
              );
            })}
            <g ref={ring}>
              <circle cy="-104" r="13" fill="none" strokeWidth="3" className="stroke-ink" />
            </g>
          </svg>
          <p className="absolute inset-0 flex items-center justify-center px-12 text-center font-display text-[26px] font-semibold leading-tight">
            {t(`${at}.name`)}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 long:grid-cols-1">
          {KEYS.map((key, i) => (
            <button
              key={key}
              type="button"
              aria-pressed={i === phase}
              onClick={() => setPicked(i as Phase)}
              className={cn(
                'press flex min-h-[62px] items-center gap-2 rounded-md border-[2.5px] bg-surface px-2 py-1.5 text-start leading-tight',
                i === phase ? 'border-ink' : 'border-transparent shadow-[inset_0_0_0_1px_var(--line-control)]',
              )}
            >
              <svg aria-hidden viewBox="-9 -9 18 18" width="18" height="18" className="flex-none">
                <circle r="7" strokeWidth="2" className={DOT[i]!.className} />
              </svg>
              <span className="flex flex-col">
                <span className="font-bold">{t(`cycle.phases.${key}.name`)}</span>
                <span className="text-[14px] text-ink-soft">{t(`cycle.phases.${key}.medical`)}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="flex min-w-0 flex-col gap-3 self-start rounded-md bg-teal-soft p-3.5">
        {today !== null && (
          <p className="flex flex-wrap gap-x-2 font-bold text-teal">
            <span>{t(day === today ? 'cycle.mayBeHere' : 'cycle.another')}</span>
            <span>{t('cycle.day', { day })}</span>
          </p>
        )}
        <h3 className="sr-only">{t(`${at}.name`)}</h3>
        <div className="flex items-center gap-3">
          {art[phase]}
          <p key={phase} className="rise min-w-0 flex-1">
            <strong className="block">{t('cycle.helpLabel')}</strong>
            {t(`${at}.help`)}
          </p>
        </div>
        <p key={`notice-${phase}`} className="rise">
          <strong className="block">{t('cycle.noticeLabel')}</strong>
          {t(`${at}.notice`)}
        </p>
        {phase === 2 && <p className="rise font-semibold">{t('cycle.states.guess')}</p>}
        <div className="border-t border-line-control">
          <Fold title={t('cycle.hormonesLabel')}>
            <div className="flex flex-col gap-3">
              <svg aria-hidden viewBox="0 0 280 80" className="block h-auto w-full">
                <path d={OESTROGEN} fill="none" strokeWidth="2.5" className="stroke-accent-deep" />
                <path d={PROGESTERONE} fill="none" strokeWidth="2.5" strokeDasharray="6 4" className="stroke-teal" />
                <g ref={marker}>
                  <path d="M0 4V74" strokeWidth="2" className="stroke-ink" />
                  <circle cy="74" r="4" className="fill-ink" />
                </g>
              </svg>
              <p className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[14px] text-ink-soft">
                {(['oestrogen', 'progesterone'] as const).map((hormone, i) => (
                  <span key={hormone} className="flex items-center gap-1.5">
                    <svg aria-hidden width="22" height="4">
                      <path
                        d="M0 2h22"
                        strokeWidth="3"
                        strokeDasharray={i ? '5 3' : undefined}
                        className={i ? 'stroke-teal' : 'stroke-accent-deep'}
                      />
                    </svg>
                    {t(`cycle.${hormone}`)}
                  </span>
                ))}
                <span>{t('cycle.notToScale')}</span>
              </p>
              <p>{t(`${at}.hormones`)}</p>
            </div>
          </Fold>
        </div>
      </div>
    </>
  );
}
