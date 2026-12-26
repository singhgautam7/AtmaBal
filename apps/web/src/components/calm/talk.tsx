'use client';

import { IconPhone } from '@/components/icons';
import { CopyButton } from '@/components/ui/copy-button';
import { HELPLINES } from '@/data/helplines';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';

/** Tele-MANAS: a tel: link and Copy. Touch gets "call" wording, a mouse gets the big number. */
export function TalkRow({ className }: { className?: string }) {
  const t = useT('calm');
  const common = useT('common');
  const { number, dial } = HELPLINES.mental;
  const spoken = dial.split('').join(' ');
  return (
    <section
      aria-label={t('hub.talkAria')}
      className={cn('flex flex-none items-stretch rounded-lg border-[1.5px] border-line-control bg-surface text-start', className)}
    >
      <a
        href={`tel:${dial}`}
        aria-label={`${common('call.action', { number: spoken })}, ${t('hub.talkName')}`}
        className="flex min-h-[62px] flex-1 items-center gap-3 py-2 ps-3.5 pe-2 text-ink"
      >
        <span className="touch-only text-accent-deep">
          <IconPhone size={25} />
        </span>
        <span aria-hidden className="mouse-only text-[30px] font-bold leading-none">
          {number}
        </span>
        <span className="flex flex-col leading-snug">
          <span className="touch-only text-[17px] font-bold">{t('hub.talk')}</span>
          <span className="mouse-only text-[17px] font-bold">{t('hub.talkName')}</span>
          <span className="touch-only text-ink-soft">{t('hub.talkNote')}</span>
          <span className="mouse-only text-ink-soft">{t('hub.talkNoteDesktop')}</span>
        </span>
      </a>
      <CopyButton
        value={dial}
        ariaLabel={common('call.copyAria', { number: spoken })}
        className="min-w-[76px] flex-none px-3 border-s border-line-strong text-[16px] font-semibold"
      />
    </section>
  );
}
