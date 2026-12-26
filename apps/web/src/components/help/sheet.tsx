'use client';

import { useRef, useState, type ReactNode } from 'react';

/** Phone sheet heights from the design. */
const SNAPS = [110, 436, 640];

/**
 * The list: a draggable bottom sheet on phones, a side panel on wide screens.
 * The handle is also a button that steps through the heights.
 */
export function Sheet({
  height,
  onHeight,
  resizeLabel,
  floating,
  children,
}: {
  height: number;
  onHeight: (h: number) => void;
  resizeLabel: string;
  /** Sits just above the sheet on phones. */
  floating: ReactNode;
  children: ReactNode;
}) {
  const start = useRef<{ y: number; h: number; moved: boolean } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const moved = useRef(false);

  const end = () => {
    if (!start.current) return;
    start.current = null;
    if (drag !== null && moved.current) {
      onHeight(SNAPS.reduce((a, b) => (Math.abs(b - drag) < Math.abs(a - drag) ? b : a)));
    }
    setDrag(null);
  };

  return (
    <div
      style={{ '--sheet': `${drag ?? height}px` } as React.CSSProperties}
      className={`absolute inset-x-0 bottom-0 z-20 flex h-[var(--sheet)] max-h-[calc(100%-8px)] flex-col rounded-t-sheet bg-paper shadow-sheet lg:bottom-6 lg:left-6 lg:right-auto lg:top-[92px] lg:h-auto lg:max-h-none lg:w-[400px] lg:rounded-lg lg:border lg:border-line-strong ${
        drag === null ? 'transition-[height] duration-[260ms] ease-[cubic-bezier(.22,1,.36,1)]' : ''
      }`}
    >
      <div className="absolute bottom-full right-4 mb-3 lg:hidden">{floating}</div>
      <button
        type="button"
        aria-label={resizeLabel}
        onPointerDown={(e) => {
          start.current = { y: e.clientY, h: e.currentTarget.parentElement!.offsetHeight, moved: false };
          moved.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          const by = start.current.y - e.clientY;
          if (Math.abs(by) > 4) moved.current = true;
          if (moved.current) setDrag(Math.max(90, Math.min(644, start.current.h + by)));
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onClick={() => {
          if (moved.current) moved.current = false;
          else onHeight(SNAPS[(SNAPS.indexOf(height) + 1) % SNAPS.length]!);
        }}
        className="-mb-3 flex h-12 flex-none cursor-grab touch-none items-center justify-center lg:hidden"
      >
        <span className="h-[5px] w-11 rounded-pill bg-line-control" />
      </button>
      {children}
    </div>
  );
}
