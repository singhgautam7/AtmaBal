'use client';

import { useCallback, useState } from 'react';
import { IconDownload, IconPrint } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n/client';
import { toCsv } from '@/lib/csv';
import { useUnsavedWarning } from './use-unsaved-warning';

const COLS = ['when', 'what', 'where', 'witnesses', 'evidence', 'ref'] as const;
type Row = Partial<Record<(typeof COLS)[number], string>>;

/** A log kept in this tab's memory. Blank rows print, to fill by hand. */
export function IncidentLogTool() {
  const t = useT('tools');
  const [rows, setRows] = useState<Row[]>([{}, {}, {}]);
  const [siteDate, setSiteDate] = useState('');
  const [dirty, setDirty] = useState(false);
  const saved = useCallback(() => setDirty(false), []);
  useUnsavedWarning(dirty, saved);

  const cell = (i: number, key: (typeof COLS)[number], className: string, label?: string) => (
    <textarea
      rows={2}
      autoComplete="off"
      aria-label={label}
      value={rows[i]?.[key] ?? ''}
      onChange={(e) => {
        setRows((all) => all.map((r, n) => (n === i ? { ...r, [key]: e.target.value } : r)));
        setDirty(true);
      }}
      className={className}
    />
  );

  const download = () => {
    const table = [COLS.map((c) => t(`log.cols.${c}`)), ...rows.map((r) => COLS.map((c) => r[c] ?? ''))];
    if (siteDate.trim()) table.push([t('log.siteDate'), siteDate]);
    const url = URL.createObjectURL(new Blob([toCsv(table)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'table.csv'; // neutral file name on a shared phone
    a.click();
    URL.revokeObjectURL(url);
    saved();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="tool-print flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:hidden">
          {rows.map((_, i) => (
            <fieldset key={i} className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4">
              <legend className="sr-only">{t('log.entry', { number: i + 1 })}</legend>
              <p aria-hidden className="font-bold">
                {t('log.entry', { number: i + 1 })}
              </p>
              {COLS.map((c) => (
                <label key={c} className="flex flex-col gap-1 text-[16px] font-semibold text-ink-soft">
                  {t(`log.cols.${c}`)}
                  {cell(i, c, 'w-full rounded-md border border-line-control bg-surface px-3 py-2 text-[16px] font-normal text-ink')}
                </label>
              ))}
            </fieldset>
          ))}
        </div>

        <div className="hidden overflow-x-auto rounded-lg border border-line-strong bg-surface sm:block">
          <table className="w-full border-collapse text-[16px] [&_th]:text-start">
            <thead>
              <tr className="border-b border-line-strong">
                {COLS.map((c) => (
                  <th key={c} scope="col" className="px-2 py-2 align-bottom font-semibold">
                    {t(`log.cols.${c}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((_, i) => (
                <tr key={i} className="border-b border-line align-top last:border-b-0">
                  {COLS.map((c) => (
                    <td key={c} className="border-e border-line p-0 last:border-e-0">
                      {cell(
                        i,
                        c,
                        'block min-h-[72px] w-full bg-transparent px-2 py-2 text-[16px] text-ink',
                        `${t('log.entry', { number: i + 1 })}, ${t(`log.cols.${c}`)}`,
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <label className="flex flex-col gap-1 text-[16px] font-semibold text-ink-soft">
          {t('log.siteDate')}
          <input
            autoComplete="off"
            value={siteDate}
            onChange={(e) => {
              setSiteDate(e.target.value);
              setDirty(true);
            }}
            className="min-h-12 w-full max-w-[360px] rounded-md border border-line-control bg-surface px-3 font-normal text-ink"
          />
        </label>
      </div>

      <div data-noprint className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setRows((all) => [...all, {}])}>
          {t('log.add')}
        </Button>
        <Button onClick={() => window.print()}>
          <IconPrint size={19} />
          {t('log.print')}
        </Button>
        <Button variant="outline" onClick={download}>
          <IconDownload size={19} />
          {t('log.download')}
        </Button>
      </div>
    </div>
  );
}
