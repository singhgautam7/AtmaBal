'use client';

import { useState } from 'react';
import { IconPrint } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n/client';

/** Ticks and notes stay in this tab's memory. Empty lines print, to fill by hand. */
export function SafetyChecklist() {
  const t = useT('tools');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  return (
    <div className="flex flex-col gap-4">
      <div data-noprint className="flex flex-col gap-3 rounded-lg bg-accent-soft px-4 py-[18px]">
        <p>{t('safety.note')}</p>
        <Button className="self-start" onClick={() => window.print()}>
          <IconPrint size={19} />
          {t('safety.print')}
        </Button>
      </div>

      <div className="tool-print flex flex-col gap-4">
        {t.keys('safety.sections').map((s) => {
          const at = `safety.sections.${s}`;
          return (
            <section key={s} className="rounded-lg border border-line bg-surface px-4 py-[18px]">
              <h2 className="title-section">{t(`${at}.title`)}</h2>
              <p className="mt-1 text-ink-soft">{t(`${at}.note`)}</p>
              <ul className="mt-2 flex flex-col gap-1">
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
            </section>
          );
        })}
      </div>
    </div>
  );
}
