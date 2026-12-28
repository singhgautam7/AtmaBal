'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CopyButton } from '@/components/ui/copy-button';
import { PopSheet } from '@/components/ui/pop-sheet';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { installHelp, isInstalled, type InstallHelp } from './install-help';
import { Picture, type StepPicture } from './step-pictures';

type Step = readonly [StepPicture, string];

const STEPS: Record<'ios' | 'android' | 'samsung' | 'firefox', readonly Step[]> = {
  ios: [['share', 'share'], ['plus', 'toHome'], ['grid', 'add']],
  android: [['dots', 'menu'], ['plus', 'chromeAdd'], ['grid', 'confirm']],
  samsung: [['lines', 'samsungMenu'], ['plus', 'samsungAdd'], ['grid', 'samsungHome']],
  firefox: [['dots', 'menu'], ['plus', 'firefoxAdd'], ['grid', 'add']],
};

const read = () => ({
  help: installHelp(navigator.userAgent, Boolean(window.installPrompt)),
  done: Boolean(window.installDone),
});

function Steps({ of }: { of: keyof typeof STEPS }) {
  const t = useT('common');
  return (
    <ol className="flex flex-col gap-2">
      {STEPS[of].map(([picture, key], i) => (
        <li key={key} className="flex items-center gap-3">
          <span className="flex h-12 w-12 flex-none items-center justify-center rounded-md bg-accent-soft text-accent-deep">
            <Picture name={picture} />
          </span>
          <span className="leading-snug">
            {i + 1}. {t(`install.${key}`)}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function InstallRow({ variant, locale }: { variant: 'menu' | 'home'; locale: string }) {
  const t = useT('common');
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<{ help: InstallHelp; done: boolean } | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    setInstalled(isInstalled());
    const change = () => setView((shown) => shown && read());
    window.addEventListener('installchange', change);
    return () => window.removeEventListener('installchange', change);
  }, []);

  // From her tap only. The browser's offer works once.
  const add = async () => {
    const offer = window.installPrompt;
    if (!offer) return setView(read());
    window.installPrompt = null;
    await offer.prompt();
    const { outcome } = await offer.userChoice;
    if (outcome === 'accepted') window.installDone = true;
    setView(read());
  };

  if (installed) return null;

  return (
    // Not on a computer, and not once it is opened from her phone.
    <div data-noprint className="flex-none [@media(display-mode:standalone)]:hidden [@media(pointer:fine)_and_(min-width:64rem)]:hidden">
      <button
        ref={button}
        type="button"
        onClick={() => {
          setView(read());
          setOpen(true);
        }}
        className={cn(
          'flex w-full items-center gap-3 text-start text-[17px] text-ink',
          variant === 'menu'
            ? 'min-h-12 px-3.5 font-medium'
            : 'press min-h-14 rounded-lg border border-line-control bg-surface px-4 font-semibold',
        )}
      >
        <span className="flex-none text-accent-deep">
          <Picture name="plus" />
        </span>
        {t('install.row')}
      </button>

      <PopSheet
        open={open}
        onClose={() => setOpen(false)}
        anchor={button}
        label={t('install.row')}
        className="lg:max-w-[420px]"
        // Escape closes this panel, not the menu behind it.
        onKeyDown={(e) => e.key === 'Escape' && e.stopPropagation()}
      >
        <div className="flex flex-col gap-3">
          <h2 className="title-section">{t('install.row')}</h2>
          {/* Always first, never folded: someone else may use this phone. */}
          <p data-install-warning className="rounded-md border border-accent-line bg-accent-soft p-3 font-semibold">
            {t('install.warning')}
          </p>
          {view?.done ? (
            <p role="status">{t('install.done')}</p>
          ) : view?.help === 'prompt' ? (
            <Button onClick={() => void add()}>{t('install.button')}</Button>
          ) : view?.help === 'inApp' ? (
            <>
              <p>{t('install.inApp')}</p>
              <CopyButton
                value={`${window.location.origin}/${locale}/`}
                className="rounded-pill border-[1.5px] border-line-control bg-surface px-5 font-semibold"
              >
                {t('install.copy')}
              </CopyButton>
            </>
          ) : view?.help === 'both' ? (
            <>
              <h3 className="font-bold">{t('install.iphone')}</h3>
              <Steps of="ios" />
              <h3 className="font-bold">{t('install.android')}</h3>
              <Steps of="android" />
            </>
          ) : (
            view && <Steps of={view.help} />
          )}
          <button type="button" onClick={() => setOpen(false)} className="min-h-12 font-semibold underline underline-offset-4">
            {t('close')}
          </button>
        </div>
      </PopSheet>
    </div>
  );
}
