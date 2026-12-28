import { FACT_VALUES } from '@/data/facts/values';
import { formatDate } from './dates';

export type Values = Record<string, string | number>;
export type Messages = { [key: string]: string | Messages };

/** One namespace's text. Verified facts fill `{placeholders}` by themselves. */
export interface T {
  (key: string, values?: Values): string;
  has(key: string): boolean;
  /** Child keys at a path, in file order. For lists: keys('now.items'). */
  keys(path?: string): string[];
}

export function at(messages: Messages, path: string): string | Messages | undefined {
  return path
    .split('.')
    .reduce<string | Messages | undefined>(
      (node, part) => (typeof node === 'object' ? node[part] : undefined),
      messages,
    );
}

const DATES = Object.entries(FACT_VALUES).filter(([, v]) => /^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(v));
const cache = new Map<string, Values>();

/** The facts, with dates like "1 July 2024" in the language of the page. */
function factsIn(lang: string): Values {
  const facts = cache.get(lang) ?? {
    ...FACT_VALUES,
    ...Object.fromEntries(DATES.map(([id, v]) => [id, formatDate(lang, `${v} UTC`)])),
  };
  cache.set(lang, facts);
  return facts;
}

export function makeT(
  lang: string,
  translate: (key: string, values?: Values) => string,
  messages: Messages,
): T {
  const facts = factsIn(lang);
  const t = (key: string, values?: Values) => translate(key, { ...facts, ...values });
  return Object.assign(t, {
    has: (key: string) => at(messages, key) !== undefined,
    keys: (path?: string) => {
      const node = path ? at(messages, path) : messages;
      return typeof node === 'object' ? Object.keys(node).filter((k) => k !== '_meta') : [];
    },
  });
}
