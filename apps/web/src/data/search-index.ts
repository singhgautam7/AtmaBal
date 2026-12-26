/**
 * Builds the search index for one language, at build time: every page in
 * meta.json, every guide and every helpline. A page's own text file is searched
 * too when it is named after the page.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pageI18n } from '@/i18n/server';
import { makeT, type Messages } from '@/i18n/translate';
import type { SearchEntry } from '@/lib/search';
import { FACT_VALUES } from './facts/values';
import { GUIDES } from './guides';
import { HELPLINES } from './helplines';

const hasText = (ns: string) => fs.existsSync(path.join(process.cwd(), 'locales', 'en', `${ns}.json`));

/** Fills facts into raw text. Other placeholders are dropped. */
const fill = (s: string) => s.replace(/\{(\w+)\}/g, (_, id: string) => FACT_VALUES[id] ?? '');

function strings(node: string | Messages | undefined): string[] {
  if (node === undefined) return [];
  return typeof node === 'string' ? [fill(node)] : Object.values(node).flatMap(strings);
}

export function buildSearchIndex(locale: string): SearchEntry[] {
  // Routes come from English; the text is then read in one language only.
  const english = pageI18n('en').messages(['meta']).meta!;
  const routes = Object.keys(english.pages as Messages).filter((r) => r !== 'home' && r !== 'search');
  const own = routes.filter(hasText);
  const spaces = [...new Set(['search', 'helplines', ...own, ...GUIDES.map((g) => g.ns)])];
  const i18n = pageI18n(locale, spaces);
  const text = i18n.messages([...spaces, 'meta']);
  const at = (ns: string, key: string) => {
    const node = key.split('.').reduce<string | Messages | undefined>(
      (n, part) => (typeof n === 'object' ? n[part] : undefined),
      text[ns],
    );
    return strings(node).join(' ');
  };
  const words = (route: string) => at('search', `synonyms.${route}`);

  const pages = routes
    .filter((route) => !GUIDES.some((g) => g.slug === route))
    .map((route) => ({
      route,
      title: at('meta', `pages.${route}.title`),
      text: at('meta', `pages.${route}.card`),
      words: words(route),
      body: [at('meta', `pages.${route}.description`), ...(own.includes(route) ? strings(text[route]) : [])].join(' '),
    }));

  const guides = GUIDES.map((g) => {
    const root = `guides.${g.key}`;
    const t = makeT('en', (key) => at(g.ns, key), text[g.ns]!);
    return {
      route: g.slug,
      title: at(g.ns, `${root}.title`),
      text: at(g.ns, `${root}.card`),
      words: words(g.slug),
      body: [
        at(g.ns, `${root}.answer`),
        ...t.keys(`${root}.sections`).map((k) => at(g.ns, `${root}.sections.${k}.title`)),
        ...t.keys(`${root}.more`).map((k) => at(g.ns, `${root}.more.${k}.q`)),
      ].join(' '),
    };
  });

  const lines = Object.values(HELPLINES).map((h) => ({
    route: 'helplines',
    title: `${at('helplines', `lines.${h.id}.name`)} · ${h.number}`,
    text: at('helplines', `lines.${h.id}.what`),
    words: '',
    body: h.categories.map((c) => at('helplines', `categories.${c}`)).join(' '),
  }));

  return [...pages, ...guides, ...lines];
}
