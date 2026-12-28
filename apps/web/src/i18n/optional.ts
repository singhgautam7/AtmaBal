/**
 * Text a language may lack: the v3 labels and a few new words. A page without
 * one shows today's sentence alone, never English. `bun run i18n:check` warns.
 * An entry ending in a dot covers everything under it.
 */
const OPTIONAL: Partial<Record<string, string[]>> = {
  common: ['guide.playAgain', 'close', 'install.', 'slow.'],
  rights: ['guides.fir-refused.now.large'],
  official: ['shared.under18Label'],
};

export function isOptional(ns: string, key: string): boolean {
  // These labels are older than v3 and every language has them.
  if (ns === 'about' && key.startsWith('methodology.labels.')) return false;
  if (key.split('.').some((part) => part === 'labels' || part === 'stepLabels')) return true;
  return OPTIONAL[ns]?.some((o) => (o.endsWith('.') ? key.startsWith(o) : key === o)) ?? false;
}
