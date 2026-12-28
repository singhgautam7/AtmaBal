import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** A white card with a picture; the whole card is the link. */
export function PictureChoice({
  href,
  picture,
  title,
  text,
  row,
  current,
}: {
  href: string;
  /** A finished <ArtTile />. */
  picture?: ReactNode;
  title: string;
  text?: string;
  /** Picture at the start (rows) instead of on top (grids). */
  row?: boolean;
  /** The chosen or open one. */
  current?: boolean;
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={current ? 'true' : undefined}
      className={cn(
        'press flex h-full gap-3 rounded-lg border border-line-strong bg-surface p-3 text-ink aria-[current]:outline-[2.5px] aria-[current]:outline-ink',
        row ? 'items-center' : 'flex-col items-center text-center',
      )}
    >
      {picture}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[17px] font-bold leading-snug">{title}</span>
        {text && <span className="leading-snug text-ink-soft">{text}</span>}
      </span>
    </Link>
  );
}
