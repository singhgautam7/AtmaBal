'use client';

import { useEffect, useRef, useState } from 'react';
import { IconClose, IconScreen } from '@/components/icons';
import { Button } from '@/components/ui/button';

/**
 * The quote alone, as large as fits, to show across a desk. Escape and the
 * phone's back button close it.
 */
export function SayLarge({ quote, label, closeLabel }: { quote: string; label?: string; closeLabel: string }) {
  const opener = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);

  const fit = () => {
    const outer = box.current!;
    const p = text.current!;
    let size = window.matchMedia('(min-width: 1024px)').matches ? 84 : 42;
    p.style.fontSize = `${size}px`;
    // ponytail: steps down 2 px at a time; below 20 px the box scrolls instead.
    while (size > 20 && (outer.scrollHeight > outer.clientHeight || outer.scrollWidth > outer.clientWidth)) {
      size -= 2;
      p.style.fontSize = `${size}px`;
    }
  };

  const show = () => {
    // An entry of its own, so "back" closes this and stays on the page.
    history.pushState({ ...history.state, say: true }, '');
    dialog.current!.showModal();
    setOpen(true);
    fit();
  };

  const closed = () => {
    setOpen(false);
    if (history.state?.say) history.back();
    opener.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const back = () => dialog.current?.close();
    window.addEventListener('popstate', back);
    window.addEventListener('resize', fit);
    // Keep the screen on, where the browser allows it.
    let lock: WakeLockSentinel | undefined;
    let over = false;
    const wake = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock?.request('screen').then(
        (l) => {
          if (over) void l.release();
          else lock = l;
        },
        () => {},
      );
    };
    wake();
    document.addEventListener('visibilitychange', wake);
    return () => {
      over = true;
      window.removeEventListener('popstate', back);
      window.removeEventListener('resize', fit);
      document.removeEventListener('visibilitychange', wake);
      void lock?.release().catch(() => {});
    };
  }, [open]);

  return (
    <>
      {label ? (
        <Button ref={opener} variant="outline" onClick={show} data-noprint>
          {label}
        </Button>
      ) : (
        <Button ref={opener} variant="outline" className="size-12 px-0" onClick={show} aria-label={quote} data-noprint>
          <IconScreen size={22} />
        </Button>
      )}
      <dialog
        ref={dialog}
        onClose={closed}
        aria-label={quote}
        data-noprint
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink"
      >
        <div className="flex h-full flex-col px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(12px,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={closeLabel}
            className="press flex size-14 flex-none items-center justify-center self-end rounded-pill border border-line-control"
          >
            <IconClose size={24} />
          </button>
          <div ref={box} className="flex min-h-0 flex-1 overflow-auto">
            <p
              ref={text}
              className="m-auto max-w-[1000px] py-2 font-display leading-snug [overflow-wrap:normal] not-[:lang(en)]:leading-[1.6]"
            >
              {quote}
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
