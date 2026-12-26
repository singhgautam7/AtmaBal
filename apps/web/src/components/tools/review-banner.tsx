'use client';

import { IconQuestion } from '@/components/icons';
import { ExternalLink } from '@/components/ui/external-link';
import { Fold } from '@/components/ui/fold';
import { SOURCES } from '@/data/facts';
import { useLang, useT } from '@/i18n/client';
import { formatDate } from '@/i18n/dates';

/** Same label as on guide pages: no lawyer has read these pages yet. */
export function ReviewLabel() {
  const t = useT('common');
  return (
    <p className="inline-flex items-center gap-[7px] self-start rounded-[6px] border-[1.5px] border-dashed border-ink-faint py-[5px] ps-2 pe-[11px] text-[15px] font-semibold leading-snug text-ink-soft">
      <IconQuestion size={17} strokeWidth={1.8} className="flex-none" />
      {t('guide.reviewLawyerNone')}
    </p>
  );
}

/** Closed fold with the law, its sources and the date they were read. */
export function LawFold({ title, text, sources }: { title: string; text: string; sources: string[] }) {
  const t = useT('common');
  const lang = useLang();
  const list = sources.flatMap((id) => (SOURCES[id] ? [SOURCES[id]] : []));
  const checked = list.map((s) => s.checkedOn).sort().at(-1);
  const date =
    checked && formatDate(lang, checked);
  return (
    <div className="border-t border-line">
      <Fold title={<span className="text-[16px] text-ink-soft">{title}</span>}>
        <p className="text-[16px]">{text}</p>
        <ul className="mt-2 list-disc ps-5 text-[16px]">
          {list.map((s) => (
            <li key={s.url}>
              <ExternalLink href={s.url} className="inline-block py-2 text-ink-soft underline underline-offset-4">
                {s.title}
              </ExternalLink>
            </li>
          ))}
        </ul>
        {date && <p className="text-[16px] text-ink-faint">{t('guide.sourcesDate', { date })}</p>}
      </Fold>
    </div>
  );
}
