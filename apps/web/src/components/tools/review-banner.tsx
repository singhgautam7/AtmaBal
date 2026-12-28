'use client';

import { ExternalLink } from '@/components/ui/external-link';
import { Fold } from '@/components/ui/fold';
import { SOURCES } from '@/data/facts';
import { useLang, useT } from '@/i18n/client';
import { formatDate } from '@/i18n/dates';

/** Same label as on guide pages: no lawyer has read these pages yet. */
export function ReviewLabel() {
  const t = useT('common');
  return <p className="text-[15px] text-ink-faint">{t('guide.reviewLawyerNone')}</p>;
}

/** Sources and the date they were read. */
export function SourceList({ sources }: { sources: string[] }) {
  const t = useT('common');
  const lang = useLang();
  const list = sources.flatMap((id) => (SOURCES[id] ? [SOURCES[id]] : []));
  const checked = list.map((s) => s.checkedOn).sort().at(-1);
  const date = checked && formatDate(lang, checked);
  return (
    <>
      <ul className="mt-2 list-disc ps-5 text-[16px]">
        {list.map((s) => (
          <li key={s.url} className="py-3">
            <ExternalLink href={s.url} className="py-[13px] text-ink-soft underline underline-offset-4">
              {s.title}
            </ExternalLink>
          </li>
        ))}
      </ul>
      {date && <p className="text-[16px] text-ink-faint">{t('guide.sourcesDate', { date })}</p>}
    </>
  );
}

/** Closed fold with the law, its sources and the date they were read. */
export function LawFold({ title, text, sources }: { title: string; text: string; sources: string[] }) {
  return (
    <div className="border-t border-line">
      <Fold title={<span className="text-[16px] text-ink-soft">{title}</span>}>
        <p className="text-[16px]">{text}</p>
        <SourceList sources={sources} />
      </Fold>
    </div>
  );
}
