'use client';

import { useState, type ReactNode } from 'react';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';

/** Old-browser and permission-denied fallback: select the text and copy it. */
function selectAndCopy(value: string): boolean {
  const area = document.createElement('textarea');
  area.value = value;
  area.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return selectAndCopy(value);
  }
}

export function CopyButton({
  value,
  children,
  ariaLabel,
  className,
}: {
  value: string;
  /** Button content. Default: "Copy". */
  children?: ReactNode;
  ariaLabel?: string;
  className?: string;
}) {
  const t = useT('common');
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const copy = async () => {
    const ok = await copyText(value);
    setState(ok ? 'copied' : 'failed');
    if (ok) setTimeout(() => setState('idle'), 2500);
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={ariaLabel}
        className={cn('press inline-flex min-h-12 min-w-12 items-center justify-center gap-2', className)}
      >
        {state === 'copied' ? t('call.copied') : (children ?? t('call.copy'))}
      </button>
      <span role="status" className="sr-only">
        {state === 'copied' ? t('call.copied') : ''}
      </span>
      {state === 'failed' && (
        <span role="alert" className="basis-full text-[15px]">
          {t('call.copyFailed')}{' '}
          <input
            readOnly
            autoFocus
            value={value}
            onFocus={(e) => e.currentTarget.select()}
            className="min-h-12 w-full rounded-md border border-line-control bg-surface px-3 text-ink"
          />
        </span>
      )}
    </>
  );
}
