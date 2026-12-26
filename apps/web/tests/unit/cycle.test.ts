import { describe, expect, it } from 'vitest';
import { curveAt, cycle, dayFor, localToday, phaseOf } from '@/lib/cycle';

const at = (today: string, length = 28, last = '2026-12-03') => cycle(last, length, today)!;

describe('cycle', () => {
  it('next date is first day plus usual cycle, day today counts from 1', () => {
    expect(at('2026-12-26', 29)).toMatchObject({ next: '2027-01-01', day: 24, state: 'ok' });
    expect(at('2026-12-03')).toMatchObject({ day: 1, state: 'ok' });
  });
  it('crosses month ends, year ends and leap days', () => {
    expect(at('2027-01-31', 28, '2027-01-31').next).toBe('2027-02-28');
    expect(at('2028-02-28', 28, '2028-02-01').next).toBe('2028-02-29');
    expect(at('2028-03-01', 28, '2028-02-29')).toMatchObject({ day: 2, next: '2028-03-28' });
    expect(at('2027-01-01', 28, '2026-12-31').day).toBe(2);
  });
  it('is not moved by time of day', () => {
    expect(localToday(new Date(2026, 11, 26, 0, 1))).toBe('2026-12-26');
    expect(localToday(new Date(2026, 11, 26, 23, 59))).toBe('2026-12-26');
  });
  it('due, late, and long late at 90 days', () => {
    expect(at('2026-12-31').state).toBe('due');
    expect(at('2027-01-01')).toMatchObject({ state: 'late', daysLate: 1 });
    expect(at('2027-03-02').state).toBe('late'); // 89 days
    expect(at('2027-03-03').state).toBe('lateLong'); // 90 days
    expect(at('2027-03-03', 45).state).toBe('lateLong'); // also for an odd cycle
  });
  it('gives a phase only for 21 to 35 days', () => {
    expect(at('2026-12-10', 20).state).toBe('odd');
    expect(at('2026-12-10', 21).state).toBe('ok');
    expect(at('2026-12-10', 35).state).toBe('ok');
    expect(at('2026-12-10', 36)).toMatchObject({ state: 'odd', next: '2027-01-08' });
  });
  it('flags a future date and ignores non-dates', () => {
    expect(at('2026-12-02').state).toBe('future');
    for (const bad of ['', '0002-01-01', '2026-02-30']) expect(cycle(bad, 28, '2026-12-26')).toBeNull();
  });
});

describe('phases', () => {
  const parts = (n: number) => Array.from({ length: n }, (_, i) => phaseOf(i + 1, n)).join('');
  it('follows the rule at 21, 28 and 35 days', () => {
    expect(parts(28)).toBe('00000' + '1111111' + '222' + '3'.repeat(13));
    expect(parts(21)).toBe('00000' + '222' + '3'.repeat(13));
    expect(parts(35)).toBe('00000' + '1'.repeat(14) + '222' + '3'.repeat(13));
  });
  it('picks a day inside the chosen part', () => {
    for (const n of [22, 28, 35]) for (const p of [0, 1, 2, 3] as const) expect(phaseOf(dayFor(p, n), n)).toBe(p);
  });
  it('puts the marker in the middle on the middle day', () => {
    expect(curveAt(14, 28)).toBe(0.5);
    expect(curveAt(28, 28)).toBe(1);
  });
});
