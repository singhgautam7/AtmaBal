/** Month maths for the date picker, on 'YYYY-MM-DD' strings in UTC so no time zone can shift a day. */
const at = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (d: Date) => d.toISOString().slice(0, 10);

export const addDays = (iso: string, days: number) => toIso(new Date(at(iso).getTime() + days * 864e5));

/** The same day in another month, or that month's last day when it is shorter. */
export function addMonths(iso: string, months: number): string {
  const d = at(iso);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months + 1, 0));
  last.setUTCDate(Math.min(d.getUTCDate(), last.getUTCDate()));
  return toIso(last);
}

/** Days of the month, after one null for each weekday before the 1st. Weeks start on Sunday. */
export function monthDays(iso: string): (string | null)[] {
  const first = `${iso.slice(0, 7)}-01`;
  const count = Number(addDays(addMonths(first, 1), -1).slice(8));
  return [...Array<null>(at(first).getUTCDay()).fill(null), ...Array.from({ length: count }, (_, i) => addDays(first, i))];
}
