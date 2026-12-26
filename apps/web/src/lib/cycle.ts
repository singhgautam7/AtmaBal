/**
 * Period date estimate. All maths is on whole calendar days ('YYYY-MM-DD'), so
 * time zones and clock changes cannot move a date. Nothing is stored.
 */
import { facts } from '@/data/facts/periods';

export const MIN_LENGTH = 15;
export const MAX_LENGTH = 60;
/** Outside this usual cycle we give a rough date but no phase. */
const USUAL = { min: 21, max: 35 };
const LONG_LATE_DAYS = Number(facts.periodsNoPeriodDays!.value);

export type Phase = 0 | 1 | 2 | 3;

export type CycleState = 'future' | 'lateLong' | 'odd' | 'late' | 'due' | 'ok';

export interface Cycle {
  state: CycleState;
  /** 1 on the first day of the last period. */
  day: number;
  /** 'YYYY-MM-DD' of the next expected period. */
  next: string;
  daysLate: number;
}

const toIso = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);

/** Days since 1970, or null if this is not a real date from 2000 on. */
function dayNumber(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const n = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 864e5;
  // A half-typed year (0002) or an impossible day (31 April) is not a date yet.
  return Number(m[1]) >= 2000 && toIso(n) === iso ? n : null;
}

/** Today where she is, as 'YYYY-MM-DD'. */
export function localToday(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

export function cycle(last: string, length: number, today: string): Cycle | null {
  const from = dayNumber(last);
  const to = dayNumber(today);
  if (from === null || to === null) return null;
  const since = to - from;
  const daysLate = Math.max(0, since - length);
  const state: CycleState =
    since < 0
      ? 'future'
      : since >= LONG_LATE_DAYS
        ? 'lateLong'
        : length < USUAL.min || length > USUAL.max
          ? 'odd'
          : daysLate > 0
            ? 'late'
            : since === length
              ? 'due'
              : 'ok';
  return { state, day: since + 1, next: toIso(from + length), daysLate };
}

/** Days 1 to 5 period; the middle day (length - 14) and one each side is 'between'. */
export function phaseOf(day: number, length: number): Phase {
  const middle = length - 14;
  if (day <= 5) return 0;
  if (day < middle - 1) return 1;
  return day <= middle + 1 ? 2 : 3;
}

/** The day the ring points at when she picks a part that is not today's. */
export function dayFor(phase: Phase, length: number): number {
  const middle = length - 14;
  return [3, Math.max(6, Math.round((6 + middle - 2) / 2)), middle, middle + 8][phase]!;
}

/** Where the marker sits on the hormone drawing, 0 to 1. */
export function curveAt(day: number, length: number): number {
  const middle = length - 14;
  return day <= middle ? (0.5 * day) / middle : 0.5 + (0.5 * (day - middle)) / 14;
}
