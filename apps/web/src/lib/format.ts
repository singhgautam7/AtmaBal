/** Indian-locale number formatting (lakh/crore grouping). */
export function fmtN(value: number): string {
  return Math.round(value).toLocaleString('en-IN');
}
