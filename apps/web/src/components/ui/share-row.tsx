'use client';

import { useState } from 'react';
import { useT } from '@/i18n/client';
import { IconCopy, IconPrint, IconShare } from '@/components/icons';
import { cn } from '@/lib/cn';
import { copyText } from './copy-button';
import { Toast } from './toast';

const BUTTON =
  'press flex min-h-12 flex-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-pill border-[1.5px] border-line-control px-2 text-[16px] font-semibold text-ink';

export function ShareRow({
  title,
  answer,
  list = [],
  className,
}: {
  title: string;
  answer: string;
  /** Shown on the saved picture. */
  list?: string[];
  className?: string;
}) {
  const t = useT('common');
  const [message, setMessage] = useState('');

  const say = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 2500);
  };

  const share = async () => {
    const url = window.location.href.split(/[?#]/)[0]!;
    if (navigator.share) {
      // Closing the share sheet rejects: nothing to do.
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    say((await copyText(url)) ? t('guide.linkCopied') : t('call.copyFailed'));
  };

  const print = () => {
    document.querySelectorAll('details').forEach((d) => (d.open = true));
    window.print();
  };

  const save = async () => {
    const { saveImage } = await import('./save-image');
    saveImage({ title, answer, list, site: `${t('brand')} · atmabal.in` });
  };

  return (
    <div data-noprint className={cn('flex flex-wrap gap-2', className)}>
      <button type="button" onClick={share} className={BUTTON}>
        <IconShare size={19} />
        {t('guide.share')}
      </button>
      <button type="button" onClick={print} className={BUTTON}>
        <IconPrint size={19} />
        {t('guide.print')}
      </button>
      <button type="button" onClick={save} className={BUTTON}>
        <IconCopy size={19} />
        {t('guide.saveImage')}
      </button>
      <Toast message={message} />
    </div>
  );
}
