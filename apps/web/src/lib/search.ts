/** Search that runs in the browser over a small static index. Pure and unit tested. */
export interface SearchEntry {
  /** Route without language: 'periods/late'. */
  route: string;
  title: string;
  /** One line shown under the title. */
  text: string;
  /** Other words people use, including Hinglish. */
  words: string;
  /** Everything else worth matching. */
  body: string;
}

export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, '')
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
}

/** True when one letter added, dropped, changed or swapped turns `a` into `b`. */
function oneEditApart(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  const rest = (s: string, skip: number) => s.slice(i + skip);
  return (
    rest(a, 1) === rest(b, 1) ||
    rest(a, 1) === rest(b, 0) ||
    rest(a, 0) === rest(b, 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(a, 2) === rest(b, 2))
  );
}

/** Prefix match, or one typo for words of five letters or more. */
function matches(query: string, words: string[]): boolean {
  return words.some((w) => w.startsWith(query) || (query.length >= 5 && oneEditApart(query, w)));
}

/**
 * Pages that match more of her words, in better places, come first. The title
 * beats other words, which beat the body. A whole word counts three times one
 * that only starts the same ("fir" is not "first"), and short words such as
 * "me" count less. A word that is found nowhere does not hide the rest.
 */
export function search(index: SearchEntry[], query: string, limit = 12): SearchEntry[] {
  const wanted = tokens(query);
  const scored = index
    .map((entry) => {
      const fields: [string[], number][] = [
        [tokens(entry.title), 10],
        [tokens(entry.words), 5],
        [tokens(`${entry.text} ${entry.body}`), 1],
      ];
      let found = 0;
      const sum = wanted.reduce((total, q) => {
        const best = Math.max(...fields.map(([words, weight]) => (words.includes(q) ? 3 * weight : matches(q, words) ? weight : 0)));
        if (best) found += 1;
        return total + (best * Math.min(q.length, 4)) / 4;
      }, 0);
      return { entry, score: (sum * found) / wanted.length };
    })
    .sort((a, b) => b.score - a.score);
  // Weak matches are only shown when there is nothing much better.
  const least = (scored[0]?.score ?? 0) / 4;
  return scored
    .filter((r) => r.score > 0 && r.score >= least)
    .slice(0, limit)
    .map((r) => r.entry);
}
