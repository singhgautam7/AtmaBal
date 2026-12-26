import { cn } from '@/lib/cn';

export const WARM_TILE =
  'press flex w-full items-center gap-3.5 rounded-lg bg-accent-soft px-3.5 py-2 text-start text-ink lg:min-h-[104px] lg:gap-5 lg:px-6 lg:py-4';
export const HALF_TILE =
  'press flex min-h-20 items-center justify-center gap-2.5 rounded-lg border-[1.5px] px-3 py-2 text-[18px] font-bold leading-tight long:text-[16px] lg:min-h-[100px] lg:text-[21px]';
export const HALF_OFF = cn(HALF_TILE, 'border-line-control bg-surface text-ink');
export const PANEL = 'flex flex-col gap-3 rounded-lg border border-line-strong bg-surface p-4';
/** Full-width 64px action. */
export const ACTION =
  'press flex min-h-16 w-full items-center justify-center rounded-pill border-[1.5px] border-line-control px-4 py-2 text-center text-[17px] font-bold leading-tight text-ink';
export const FIELD =
  'min-h-16 w-full rounded-md border border-line-control bg-surface px-3 text-[17px] text-ink';
