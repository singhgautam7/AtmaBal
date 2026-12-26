'use client';

import { useState } from 'react';
import { CallButton } from '@/components/ui/call-button';
import { ExternalLink } from '@/components/ui/external-link';
import { HELPLINES, type HelpCategory } from '@/data/helplines';
import { useLang, useT } from '@/i18n/client';
import { formatDate } from '@/i18n/dates';
import { cn } from '@/lib/cn';

export function HelplineDirectory() {
  const t = useT('helplines');
  const lang = useLang();
  const [category, setCategory] = useState<HelpCategory | 'all'>('all');
  const all = Object.values(HELPLINES);
  const shown = category === 'all' ? all : all.filter((h) => h.categories.includes(category));

  return (
    <>
      <div role="group" aria-label={t('filterLabel')} className="flex flex-wrap gap-2">
        {['all', ...t.keys('categories')].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c as HelpCategory | 'all')}
            className={cn(
              'press min-h-12 rounded-pill border-[1.5px] px-4',
              category === c ? 'border-accent-fill bg-accent-fill font-bold text-on-fill' : 'border-line-control',
            )}
          >
            {c === 'all' ? t('all') : t(`categories.${c}`)}
          </button>
        ))}
      </div>
      <ul className="flex flex-col gap-5">
        {shown.map((h) => {
          const key = `lines.${h.id}`;
          return (
            <li key={h.id} className="flex flex-col gap-2">
              <h2 className="title-section">{t(`${key}.name`)}</h2>
              <p>
                {t(`${key}.what`)} {t.has(`${key}.hours`) && <strong>{t(`${key}.hours`)}</strong>}
              </p>
              <CallButton id={h.id} variant="row" label={t(`${key}.name`)} />
              <p className="text-[15px] text-ink-faint">
                {t('checked', { date: formatDate(lang, h.checkedOn) })}{' '}
                <ExternalLink href={h.sourceUrl} className="inline-flex min-h-12 items-center underline">
                  {t('source', { title: h.sourceTitle })}
                </ExternalLink>
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
