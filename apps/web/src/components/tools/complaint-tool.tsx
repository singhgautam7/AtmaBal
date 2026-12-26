'use client';

import { useCallback, useRef, useState } from 'react';
import { IconCopy, IconPrint } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { copyText } from '@/components/ui/copy-button';
import { useLang, useT } from '@/i18n/client';
import { formatDate } from '@/i18n/dates';
import { useUnsavedWarning } from './use-unsaved-warning';

const FIELDS = [
  'yourName',
  'yourAddress',
  'yourPhone',
  'station',
  'city',
  'incidentDate',
  'incidentTime',
  'incidentPlace',
  'what',
  'people',
  'witnesses',
  'siteDate',
] as const;
type Field = (typeof FIELDS)[number];
const LONG: Field[] = ['what', 'people', 'witnesses'];
const BLANK = '______________';
const INPUT = 'w-full rounded-md border border-line-control bg-surface px-3 py-2 text-[16px] font-normal text-ink';

/**
 * A written complaint that fills itself in. What she types lives only in this
 * tab's memory. Empty fields print as blank lines to fill by hand.
 */
export function ComplaintTool() {
  const t = useT('tools');
  const lang = useLang();
  const [values, setValues] = useState<Partial<Record<Field, string>>>({});
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<'idle' | 'copied' | 'selected'>('idle');
  const paper = useRef<HTMLPreElement>(null);
  useUnsavedWarning(dirty, useCallback(() => setDirty(false), []));

  const typed = (key: Field) => values[key]?.trim() ?? '';
  const filled = Object.fromEntries(FIELDS.map((f) => [f, typed(f) || BLANK]));
  const line = (key: string) => t(`complaint.letter.${key}`, filled);
  const today = formatDate(lang, new Date(), { dateStyle: 'long' });

  const letter = [
    today,
    [line('to'), line('sho'), line('station'), filled.city].join('\n'),
    line('subject'),
    line('salutation'),
    typed('yourPhone') ? `${line('intro')} ${line('phone')}` : line('intro'),
    `${line('incident')}\n${typed('what') || `${BLANK}\n\n${BLANK}\n\n${BLANK}`}`,
    `${line('people')}\n${line('witnesses')}`,
    ...(typed('siteDate') ? [line('website')] : []),
    line('request'),
    line('closing'),
    [filled.yourName, typed('yourPhone')].filter(Boolean).join('\n'),
  ].join('\n\n');

  const copy = async () => {
    if (await copyText(letter)) {
      setState('copied');
      setDirty(false);
    } else {
      setState('selected');
      if (paper.current) window.getSelection()?.selectAllChildren(paper.current);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
      <div data-noprint className="flex flex-col gap-3">
        {FIELDS.map((f) => {
          const props = {
            value: values[f] ?? '',
            autoComplete: 'off',
            className: INPUT,
            onChange: (e: { target: { value: string } }) => {
              setValues((v) => ({ ...v, [f]: e.target.value }));
              setDirty(true);
              setState('idle');
            },
          };
          return (
            <label key={f} className="flex flex-col gap-1 text-[16px] font-semibold text-ink-soft">
              {t(`complaint.fields.${f}`)}
              {LONG.includes(f) ? (
                <textarea rows={f === 'what' ? 5 : 2} {...props} />
              ) : (
                <input {...props} className={`${INPUT} min-h-12`} />
              )}
            </label>
          );
        })}
      </div>

      <div className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-28">
        <section
          aria-label={t('complaint.letterLabel')}
          className="tool-print rounded-lg border border-line-strong bg-surface p-4"
        >
          <pre
            ref={paper}
            className="whitespace-pre-wrap font-sans text-[16px] leading-relaxed text-ink [overflow-wrap:anywhere]"
          >
            {letter}
          </pre>
        </section>
        <div data-noprint className="flex flex-wrap gap-2">
          <Button className="flex-1" onClick={() => window.print()}>
            <IconPrint size={19} />
            {t('complaint.print')}
          </Button>
          <Button variant="outline" className="flex-1" onClick={copy}>
            <IconCopy size={19} />
            {state === 'copied' ? t('complaint.copied') : t('complaint.copy')}
          </Button>
        </div>
        <p role="status" data-noprint className="text-[16px]">
          {state === 'selected' ? t('complaint.selected') : ''}
        </p>
      </div>
    </div>
  );
}
