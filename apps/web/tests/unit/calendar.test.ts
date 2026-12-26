import { describe, expect, it } from 'vitest';
import { addDays, addMonths, monthDays } from '@/lib/calendar';

describe('calendar', () => {
  it('steps over month, year and leap day', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });
  it('keeps to the end of a shorter month', () => {
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-28');
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
  });
  it('lays out a month from Sunday', () => {
    const days = monthDays('2026-12-26'); // 1 December 2026 is a Tuesday.
    expect(days.slice(0, 3)).toEqual([null, null, '2026-12-01']);
    expect(days.at(-1)).toBe('2026-12-31');
  });
});
