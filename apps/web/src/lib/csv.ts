/**
 * Rows to CSV text for spreadsheets. Starts with a byte-order mark so Excel reads
 * Indian scripts. A cell that looks like a formula gets a leading apostrophe.
 */
export function toCsv(rows: string[][]): string {
  const cell = (s: string) => `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  return '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
}
