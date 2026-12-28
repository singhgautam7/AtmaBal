'use client';

import { useT } from '@/i18n/client';
import { HELPLINES, type HelplineId } from '@/data/helplines';
import { IconCopy, IconPhone } from '@/components/icons';
import { cn } from '@/lib/cn';
import { CopyButton } from './copy-button';

export type CallVariant = 'emergency' | 'hero' | 'row' | 'compact' | 'step';

/** "Call not connecting?" Native <details>, so it opens without JavaScript. */
export function CallTrouble({ id, className }: { id: HelplineId; className?: string }) {
  const t = useT('common');
  const { fallback } = HELPLINES[id];
  return (
    <details className={cn('fold', className)}>
      <summary className="flex min-h-12 items-center justify-center px-3 py-2 text-center text-[16px] font-semibold leading-tight underline underline-offset-4">
        {t('call.trouble')}
      </summary>
      <ul className="list-disc space-y-1.5 py-3 ps-9 pe-4 text-[16px]">
        <li>{t('call.troubleSim')}</li>
        <li>{t('call.troubleShort')}</li>
        {fallback && (
          <li>
            <a href={`tel:${fallback.dial}`} className="inline-flex min-h-12 items-center text-current underline">
              {t('call.troubleFallback', { number: fallback.number })}
            </a>
          </li>
        )}
        <li>{t('call.troubleInApp')}</li>
      </ul>
    </details>
  );
}

/**
 * A helpline: always a real tel: link and a Copy button. Which layout shows is
 * decided only by CSS (touch or mouse). The site never says a call was made.
 *
 * emergency: its own dark card. hero: inside an emergency surface you provide.
 * row: white list row with a name. compact: two pills, takes the text colour.
 * step: both buttons on one line in a picture step, for touch and mouse.
 */
export function CallButton({
  id,
  variant = 'compact',
  label,
  spokenName = label,
  trouble,
  className,
}: {
  id: HelplineId;
  variant?: CallVariant;
  /** Who she is calling, for example the helpline's name. */
  label?: string;
  /** The same, only for screen readers, where the page already shows it nearby. */
  spokenName?: string;
  trouble?: boolean;
  className?: string;
}) {
  const t = useT('common');
  const { number, dial } = HELPLINES[id];
  const action = t('call.action', { number });
  // Screen readers read the digits one by one.
  const spoken = [t('call.action', { number: dial.split('').join(' ') }), spokenName].filter(Boolean).join(', ');
  const link = { href: `tel:${dial}`, 'aria-label': spoken };
  const copyAria = t('call.copyAria', { number: dial.split('').join(' ') });
  const showTrouble = trouble ?? (variant === 'emergency' || variant === 'row');

  if (variant === 'row') {
    return (
      <div className={cn('rounded-lg border border-line-control bg-surface', className)}>
        <div className="flex flex-wrap items-stretch">
          <a {...link} className="press flex min-h-[72px] flex-1 items-center gap-4 px-4 py-2 text-ink">
            <IconPhone size={24} className="touch-only flex-none text-accent-deep" />
            <span aria-hidden className="call-number mouse-only text-[32px] font-bold leading-none tracking-tight">
              {number}
            </span>
            <span className="flex flex-col leading-snug">
              <span className="touch-only text-[18px] font-bold leading-tight">{action}</span>
              {label && (
                <span className="text-[16px] text-ink-soft [@media(hover:hover),(pointer:fine)]:font-bold [@media(hover:hover),(pointer:fine)]:text-ink">
                  {label}
                </span>
              )}
              <span className="mouse-only text-[15px] text-ink-faint">{t('call.anyPhone')}</span>
            </span>
          </a>
          <CopyButton value={dial} ariaLabel={copyAria} className="border-s border-line-strong px-5 text-[16px] font-semibold" />
        </div>
        {showTrouble && <CallTrouble id={id} className="border-t border-line" />}
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div className={cn(
          'flex flex-wrap items-end gap-2',
          // With "Call not connecting?" the number is the whole card and the buttons sit under it.
          showTrouble ? 'flex-1 content-between gap-3' : 'justify-between',
          className,
        )}>
        <a
          {...link}
          className="touch-only press min-h-14 flex-auto grow-[99] items-center justify-center gap-2.5 rounded-pill bg-on-emergency px-3.5 py-1.5 text-emergency"
        >
          <IconPhone size={21} strokeWidth={2} />
          <span className="flex flex-col text-[19px] font-bold leading-tight">
            {action}
            <span className="text-[14px] font-medium">{t('call.opens')}</span>
          </span>
        </a>
        <a {...link} className={cn('mouse-only min-h-12 flex-col text-on-emergency', showTrouble && 'basis-full')}>
          <span className={cn('font-bold tracking-tight', showTrouble ? 'text-[190px] leading-[0.8]' : 'text-[104px] leading-[0.9]')}>
            {number}
          </span>
          <span className="mt-3 text-[18px]">{t('call.anyPhone')}</span>
        </a>
        <CopyButton
          value={dial}
          ariaLabel={copyAria}
          className="min-h-14 rounded-pill border-[1.5px] border-current px-5 text-[16px] [@media(pointer:coarse)]:grow font-semibold [@media(hover:hover),(pointer:fine)]:bg-on-emergency [@media(hover:hover),(pointer:fine)]:text-emergency"
        >
          <span className="touch-only">{t('call.copy')}</span>
          <span className="mouse-only items-center gap-2 font-bold">
            <IconCopy size={20} />
            {t('call.copyNumber')}
          </span>
        </CopyButton>
        {showTrouble && (
          <CallTrouble
            id={id}
            className="[&:not([open])>summary]:min-h-14 [&:not([open])>summary]:rounded-pill [&:not([open])>summary]:border-[1.5px] [&:not([open])>summary]:px-6 [&:not([open])>summary]:no-underline open:basis-full"
          />
        )}
      </div>
    );
  }

  if (variant === 'emergency') {
    return (
      <div className={cn(
          // Fills a phone screen down to the 181 row, and gives way on a short one.
          'grid min-h-[clamp(150px,calc(100svh-518px),262px)] grid-cols-[minmax(0,1fr)_auto] overflow-hidden long:grid-cols-[5fr_6fr] rounded-lg bg-emergency text-on-emergency',
          className,
        )}>
        <a {...link} className="row-span-2 flex min-h-[150px] long:col-span-2 long:row-span-1 flex-col justify-center gap-2 px-4 py-4 text-on-emergency">
          <span className="touch-only items-center gap-2.5 text-[36px] font-bold leading-none not-[:lang(en)]:text-[31px] not-[:lang(en)]:leading-tight">
            <IconPhone size={32} strokeWidth={2} />
            {action}
          </span>
          <span className="touch-only text-[16px]">{t('call.opens')}</span>
          <span className="mouse-only text-[104px] font-bold leading-[0.9] tracking-tight">{number}</span>
          <span className="mouse-only text-[18px]">{t('call.anyPhone')}</span>
          {label && <span className="text-[16px]">{label}</span>}
        </a>
        <CopyButton
          value={dial}
          ariaLabel={copyAria}
          className="min-h-16 w-28 border-s border-current/30 px-2 long:w-auto long:border-s-0 long:border-t text-center text-[16px] font-semibold leading-tight"
        >
          {t('call.copyNumber')}
        </CopyButton>
        {showTrouble && (
          <CallTrouble id={id} className="w-28 border-s border-t border-current/30 long:w-auto [&:not([open])>summary]:px-1 open:col-span-2 open:w-auto open:border-s-0" />
        )}
      </div>
    );
  }

  // Beside a picture there is less room, and both buttons should share a line.
  const narrow = variant === 'step';
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <a
        {...link}
        className={cn(
          'press min-h-[52px] flex-auto grow-[99] items-center justify-center rounded-pill border-[1.5px] border-current py-1.5 font-bold text-current',
          narrow ? 'flex gap-1.5 px-2.5 text-[16px] lg:px-5' : 'touch-only gap-2 px-4 text-[17px]',
        )}
      >
        <IconPhone size={20} strokeWidth={2} />
        {action}
      </a>
      {!narrow && (
        <a {...link} className="mouse-only min-h-12 flex-1 flex-col justify-center text-current">
          <span className="text-[26px] font-bold leading-tight">{number}</span>
          <span className="text-[15px]">{label ?? t('call.anyPhone')}</span>
        </a>
      )}
      <CopyButton
        value={dial}
        ariaLabel={copyAria}
        className={cn(
          'min-h-[52px] rounded-pill border-[1.5px] border-current/60 text-[16px] font-semibold [@media(pointer:coarse)]:grow',
          narrow ? 'px-3' : 'px-4',
        )}
      />
      {narrow && <span className="mouse-only w-0 min-w-full text-[15px] text-ink-soft">{t('call.anyPhone')}</span>}
      {showTrouble && <CallTrouble id={id} className="basis-full" />}
    </div>
  );
}
