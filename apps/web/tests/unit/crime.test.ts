import { describe, expect, it } from 'vitest';
import type { CrimeHeads, CrimeHeadYear } from '@/data/types';
import { figures, ranked, share, yearBefore, yearPairs } from '@/lib/crime';

const totals = { '2020': 50, '2021': 80, '2022': 100, '2023': 120, '2024': 90 };

describe('crime maths', () => {
  it('compares only from 2022', () => {
    expect([2020, 2021, 2022, 2023, 2024].map((y) => yearBefore(totals, y))).toEqual([null, null, null, 100, 120]);
    expect(yearPairs({ availableYears: [2021, 2022, 2023, 2024] } as CrimeHeads)).toEqual([[2022, 2023], [2023, 2024], [2022, 2024]]);
    expect(yearPairs({ availableYears: [2022, 2023] } as CrimeHeads)).toEqual([[2022, 2023]]);
  });

  it('sorts from most to least, other last, and a null figure is absent, never zero', () => {
    const data = {
      items: [{ id: 'a', cases: 0 }, { id: 'b', cases: null }, { id: 'c', cases: 5 }],
      otherCases: 99,
    } as unknown as CrimeHeadYear;
    expect(ranked(figures(data))).toEqual(['c', 'a', 'other']);
    expect(ranked(figures(undefined))).toEqual([]);
  });

  it('says "under 1%" only for a real figure', () => {
    expect([share(0, 900), share(4, 900), share(9, 900), share(897, 4748)]).toEqual([0, null, 1, 19]);
  });
});
