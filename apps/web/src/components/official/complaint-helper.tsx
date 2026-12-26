'use client';

import { useCallback, useRef, useState } from 'react';
import { useUnsavedWarning } from '@/components/tools/use-unsaved-warning';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { copyText } from '@/components/ui/copy-button';
import { FACT_VALUES } from '@/data/facts/values';
import { useT } from '@/i18n/client';
import { checkComplaint } from '@/lib/complaint-text';

const MIN = Number(FACT_VALUES.officialMinChars);
const MAX = Number(FACT_VALUES.officialMaxChars);
const box = 'w-full rounded-md border border-line-control bg-surface p-3 text-ink';

/** Text is held in memory only. */
export function ComplaintHelper() {
  const t = useT('official');
  const [text, setText] = useState('');
  const [copied, setCopied] = useState('');
  const [failed, setFailed] = useState(false);
  const source = useRef<HTMLTextAreaElement>(null);
  const clean = useRef<HTMLTextAreaElement>(null);
  const { length, found, cleaned, enough } = checkComplaint(text, MIN);

  const saved = useCallback(() => setCopied(cleaned), [cleaned]);
  useUnsavedWarning(cleaned !== '' && cleaned !== copied, saved);

  const copy = async () => {
    const ok = await copyText(cleaned);
    setFailed(!ok);
    if (ok) saved();
    else (clean.current ?? source.current)?.select();
  };

  return (
    <Card as="section" variant="outlined" className="flex flex-col gap-3" data-noprint>
      <h2 className="title-section">{t('helper.title')}</h2>
      <p>{t('helper.intro')}</p>
      <label className="flex flex-col gap-1.5 font-bold">
        {t('helper.label')}
        <textarea
          ref={source}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          autoComplete="off"
          className={`${box} font-normal`}
        />
      </label>
      <p>
        {t('helper.count', { count: length })} {enough ? t('helper.enough') : t('helper.short', { left: MIN - length })}
        {length > MAX && ` ${t('helper.long')}`}
      </p>
      {found.length > 0 && (
        <div className="rise flex flex-col gap-3">
          <p className="font-bold">{t('helper.found', { symbols: found.join('  ') })}</p>
          <label className="flex flex-col gap-1.5 font-bold">
            {t('helper.cleanedLabel')}
            <textarea ref={clean} readOnly value={cleaned} rows={8} className={`${box} font-normal`} />
          </label>
          <p className="text-ink-soft">{t('helper.cleanedNote')}</p>
        </div>
      )}
      <Button onClick={copy} disabled={!cleaned}>{t('helper.copy')}</Button>
      <p role="status">{failed ? t('helper.failed') : copied && copied === cleaned ? t('helper.copied') : ''}</p>
    </Card>
  );
}
