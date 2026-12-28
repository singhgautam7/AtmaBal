'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IconChevronDown, IconPrint } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n/client';

/**
 * Ticks and notes stay in this tab's memory. Empty lines print, to fill by hand.
 * The first card is open on a phone, all of them on a computer and in print.
 */
export function SafetyChecklist({ pictures }: { pictures: Record<string, ReactNode> }) {
  const t = useT('tools');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const cards = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const openAll = () => cards.current?.querySelectorAll('details').forEach((d) => (d.open = true));
    if (window.matchMedia('(min-width: 1024px)').matches) openAll();
    window.addEventListener('beforeprint', openAll);
    return () => window.removeEventListener('beforeprint', openAll);
  }, []);

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,700px)_minmax(0,1fr)] lg:items-start lg:gap-x-12">
      <div
        data-noprint
        className="flex flex-col gap-3 rounded-lg bg-accent-soft px-4 py-[18px] lg:col-start-2 lg:row-start-1"
      >
        <p>{t('safety.note')}</p>
        <Button className="self-start" onClick={() => window.print()}>
          <IconPrint size={19} />
          {t('safety.print')}
        </Button>
      </div>

      <div ref={cards} className="tool-print flex min-w-0 flex-col gap-3 lg:col-start-1 lg:row-start-1">
        {t.keys('safety.sections').map((s, i) => {
          const at = `safety.sections.${s}`;
          return (
            <details key={s} open={i === 0} className="fold rounded-lg border border-line-strong bg-surface px-3">
              <summary className="flex items-center gap-3 py-3">
                {pictures[s]}
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <h2 className="title-section">{t(`${at}.title`)}</h2>
                  <span className="text-ink-soft">{t(`${at}.note`)}</span>
                </span>
                <IconChevronDown size={19} strokeWidth={2} className="flex-none text-ink-faint" />
              </summary>
              <ul className="flex flex-col gap-1 pb-3">
                {t.keys(`${at}.items`).map((k) => {
                  const id = `${s}.${k}`;
                  return (
                    <li key={id}>
                      <label className="flex min-h-12 cursor-pointer items-center gap-3 text-[17px]">
                        <input
                          type="checkbox"
                          autoComplete="off"
                          checked={checked[id] ?? false}
                          onChange={(e) => setChecked((c) => ({ ...c, [id]: e.target.checked }))}
                          className="h-6 w-6 flex-none accent-accent"
                        />
                        {t(`${at}.items.${k}`)}
                      </label>
                    </li>
                  );
                })}
                {t.keys(`${at}.fill`).map((k) => {
                  const id = `${s}.${k}`;
                  return (
                    <li key={id}>
                      <label className="flex flex-col gap-1 text-[16px] font-semibold text-ink-soft">
                        {t(`${at}.fill.${k}`)}
                        <input
                          autoComplete="off"
                          value={notes[id] ?? ''}
                          onChange={(e) => setNotes((n) => ({ ...n, [id]: e.target.value }))}
                          className="min-h-12 w-full rounded-md border border-line-control bg-surface px-3 font-normal text-ink"
                        />
                      </label>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}
