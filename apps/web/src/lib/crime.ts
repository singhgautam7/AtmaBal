/** Crime page maths. Pure and unit tested. */
import type { CrimeHeadYear, CrimeHeads } from '@/data/types';

/** Comparisons start here. Earlier years had COVID lockdowns and are only shown. */
export const COMPARE_FROM = 2022;
/** From this year some types are grouped under the new penal code. */
export const REGROUPED_IN = 2024;
/** "All other types": the rest of the city total. Always last. */
export const OTHER = 'other';

/** The year before, if the two can be compared. */
export function yearBefore(totals: Record<string, number>, year: number): number | null {
  return year - 1 >= COMPARE_FROM ? (totals[String(year - 1)] ?? null) : null;
}

/** Published figures by type. A null figure is absence, never zero, so it is left out. */
export function figures(data: CrimeHeadYear | undefined): Map<string, number> {
  const known = (data?.items ?? []).flatMap((h) => (h.cases === null ? [] : [[h.id, h.cases] as const]));
  return new Map(data ? [...known, [OTHER, data.otherCases]] : []);
}

/** Type ids from most to least, with "All other types" last. */
export function ranked(by: Map<string, number>): string[] {
  return [...by.keys()].sort((a, b) => Number(a === OTHER) - Number(b === OTHER) || by.get(b)! - by.get(a)!);
}

/** Pairs of years to compare: each year with the next, then the first with the last. */
export function yearPairs(heads: CrimeHeads): [number, number][] {
  const years = heads.availableYears.filter((y) => y >= COMPARE_FROM);
  const pairs = years.slice(1).map((y, i): [number, number] => [years[i]!, y]);
  return years.length > 2 ? [...pairs, [years[0]!, years[years.length - 1]!]] : pairs;
}

/** Whole percent of the total. Null means "under 1%". */
export function share(cases: number, total: number): number | null {
  const pct = (cases / total) * 100;
  return pct > 0 && pct < 1 ? null : Math.round(pct);
}
