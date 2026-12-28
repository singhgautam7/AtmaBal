'use client';

import { useState, type ComponentType } from 'react';
import {
  IconAlert,
  IconGirl,
  IconGlobe,
  IconLetter,
  IconMood,
  IconPeople,
  IconRights,
  type IconProps,
} from '@/components/icons';
import { CallButton, CallTrouble } from '@/components/ui/call-button';
import { ExternalLink } from '@/components/ui/external-link';
import { HELPLINES, type HelpCategory, type HelplineId } from '@/data/helplines';
import { useLang, useT } from '@/i18n/client';
import { formatDate } from '@/i18n/dates';
import { cn } from '@/lib/cn';

const CATEGORY_ICONS: Record<HelpCategory, ComponentType<IconProps>> = {
  emergency: IconAlert,
  women: IconPeople,
  child: IconGirl,
  online: IconGlobe,
  legal: IconRights,
  mental: IconMood,
};

/** A number takes the icon of its first category, except the Commission. */
const lineIcon = (id: HelplineId) => (id === 'ncw' ? IconLetter : CATEGORY_ICONS[HELPLINES[id].categories[0]!]);

export function HelplineDirectory() {
  const t = useT('helplines');
  const lang = useLang();
  const [category, setCategory] = useState<HelpCategory | 'all'>('all');
  const all = Object.values(HELPLINES);
  const shown = category === 'all' ? all : all.filter((h) => h.categories.includes(category));

  return (
    <>
      <div role="group" aria-label={t('filterLabel')} className="flex flex-wrap gap-2">
        {(['all', ...t.keys('categories')] as (HelpCategory | 'all')[]).map((c) => {
          const Mark = c === 'all' ? null : CATEGORY_ICONS[c];
          return (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                'press inline-flex min-h-12 items-center gap-2 rounded-pill border-[1.5px] px-4',
                category === c ? 'border-accent-fill bg-accent-fill font-bold text-on-fill' : 'border-line-control',
              )}
            >
              {Mark && <Mark size={18} />}
              {c === 'all' ? t('all') : t(`categories.${c}`)}
            </button>
          );
        })}
      </div>
      <ul className="grid items-start gap-3 lg:grid-cols-2">
        {shown.map((h) => {
          const key = `lines.${h.id}`;
          const Mark = lineIcon(h.id);
          return (
            <li key={h.id} className="flex min-w-0 flex-col gap-3 rounded-lg border border-line-strong bg-surface p-3">
              <div className="flex gap-3">
                <span className="flex size-11 flex-none items-center justify-center rounded-md bg-accent-soft text-accent-deep">
                  <Mark size={22} />
                </span>
                <div className="flex min-w-0 flex-col">
                  <h2 className="font-sans text-[17px] font-bold leading-snug">{t(`${key}.name`)}</h2>
                  <p className="text-ink-soft">
                    {t(`${key}.what`)} {t.has(`${key}.hours`) && <strong>{t(`${key}.hours`)}</strong>}
                  </p>
                </div>
              </div>
              {/* The call on a touch screen is the dark pill. The heading already names it, and
                  a mouse screen keeps "Call this from any phone" under the number. */}
              <CallButton
                id={h.id}
                spokenName={t(`${key}.name`)}
                className="[&>a.touch-only]:border-emergency [&>a.touch-only]:bg-emergency [&>a.touch-only]:text-on-emergency"
              />
              <div>
                <CallTrouble id={h.id} className="peer border-t border-line" />
                {/* Part of the fold above: shows when it is open, and on paper. */}
                <p className="hidden px-1 text-[15px] text-ink-faint peer-open:block print:block">
                  {t('checked', { date: formatDate(lang, h.checkedOn) })}{' '}
                  <ExternalLink href={h.sourceUrl} className="inline-flex min-h-12 items-center underline">
                    {t('source', { title: h.sourceTitle })}
                  </ExternalLink>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
