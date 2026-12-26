'use client';

import { useEffect, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from 'react';
import { cn } from '@/lib/cn';

/**
 * Opens from a button: a bottom sheet on phones, a small panel under the button
 * on wide screens. A native modal <dialog>, so focus stays inside, and
 * Escape and the phone's back button close it.
 */
export function PopSheet({
  open,
  onClose,
  anchor,
  align = 'left',
  label,
  className,
  children,
  ...props
}: Omit<ComponentProps<'dialog'>, 'open' | 'onClose' | 'ref'> & {
  open: boolean;
  onClose: () => void;
  /** The button it opens from. */
  anchor: RefObject<HTMLElement | null>;
  align?: 'left' | 'right';
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const from = useRef<number | null>(null);
  const [used, setUsed] = useState(open);
  if (open && !used) setUsed(true);

  useEffect(() => {
    const dialog = ref.current!;
    if (!open) return dialog.close();
    const box = anchor.current!.getBoundingClientRect();
    const page = document.documentElement;
    dialog.style.setProperty('--pop-top', `${box.bottom + window.scrollY + 8}px`);
    dialog.style.setProperty('--pop-left', align === 'left' ? `${box.left}px` : 'auto');
    dialog.style.setProperty('--pop-right', align === 'right' ? `${page.clientWidth - box.right}px` : 'auto');
    dialog.style.setProperty('--pop-min', `${box.width}px`);
    if (!dialog.open) dialog.showModal();
  }, [open, align, anchor]);

  const drag = (y: number | null) => {
    ref.current!.style.translate = y ? `0 ${y}px` : '';
  };

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      // The dialog has no padding of its own, so a click on it is a click outside.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn('pop-sheet', className)}
      {...props}
    >
      {used && (
        <div className="px-4 pb-6 lg:p-3">
          <div
            aria-hidden
            onPointerDown={(e) => {
              from.current = e.clientY;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => from.current !== null && drag(Math.max(0, e.clientY - from.current))}
            onPointerUp={(e) => {
              if (from.current !== null && e.clientY - from.current > 70) onClose();
              from.current = null;
              drag(null);
            }}
            onPointerCancel={() => {
              from.current = null;
              drag(null);
            }}
            className="-mx-4 flex h-8 cursor-grab touch-none items-center justify-center lg:hidden"
          >
            <span className="h-[5px] w-11 rounded-pill bg-line-control" />
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
