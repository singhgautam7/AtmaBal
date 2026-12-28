import fs from 'node:fs';
import path from 'node:path';
import { createTranslator } from 'next-intl';
import type { Metadata } from 'next';
import { withDigits } from './dates';
import { defaultLocale, getLanguage, locales } from './routing';
import { at, makeT, type Messages, type T } from './translate';

/**
 * Build-time text loader. Pages list the namespaces they need. If any is
 * missing or incomplete in the chosen language, the WHOLE page is English with
 * a notice: languages are never mixed on a page.
 */
export interface PageI18n {
  /** Language in the URL. */
  locale: string;
  /** Language the text is really in. */
  lang: string;
  /** True when `lang` is English only because `locale` is not ready. */
  fallback: boolean;
  /** True when the text is a translation that no person has checked. */
  machine: boolean;
  t(ns: string): T;
  /** A word already translated in another file, or undefined. Does not count towards completeness. */
  borrow(ns: string, key: string): string | undefined;
  /** Raw text for client components. Pass only what they use. */
  messages(ns: readonly string[]): Record<string, Messages>;
}

const LOCALES_DIR = path.join(process.cwd(), 'locales');
const cache = new Map<string, Messages | null>();

function load(lang: string, ns: string): Messages | null {
  const id = `${lang}/${ns}`;
  const hit = cache.get(id);
  if (hit !== undefined && process.env.NODE_ENV === 'production') return hit;
  const file = path.join(LOCALES_DIR, lang, `${ns}.json`);
  const data = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Messages) : null;
  cache.set(id, data);
  return data;
}

function isComplete(lang: string, ns: string): boolean {
  const meta = load(lang, ns)?._meta as unknown as { complete?: boolean } | undefined;
  return meta?.complete === true;
}

function isReviewed(lang: string, ns: string): boolean {
  const meta = load(lang, ns)?._meta as unknown as { reviewed?: boolean } | undefined;
  return meta?.reviewed === true;
}

function pickLang(locale: string, ns: readonly string[]): string {
  return getLanguage(locale)?.ready && ns.every((n) => isComplete(locale, n)) ? locale : defaultLocale;
}

/** `common` and `meta` are always included. */
export function pageI18n(locale: string, namespaces: readonly string[] = []): PageI18n {
  const all = [...new Set(['common', 'meta', ...namespaces])];
  const lang = pickLang(locale, all);
  const get = (ns: string): Messages => {
    if (!all.includes(ns)) throw new Error(`Text file "${ns}" was not listed for this page`);
    const data = load(lang, ns);
    if (!data) throw new Error(`Missing locales/${lang}/${ns}.json`);
    return data;
  };
  return {
    locale,
    lang,
    fallback: lang !== locale,
    machine: lang !== defaultLocale && !all.every((ns) => isReviewed(lang, ns)),
    borrow: (ns, key) => {
      const data = load(lang, ns);
      const value = data ? at(data, key) : undefined;
      return typeof value === 'string' ? value : undefined;
    },
    t: (ns) => {
      const messages = get(ns);
      const translate = createTranslator({
        locale: withDigits(lang),
        messages: messages as never,
        onError: (e) => {
          throw e;
        },
      }) as unknown as (key: string) => string;
      return makeT(lang, translate, messages);
    },
    messages: (list) =>
      Object.fromEntries(
        list.map((ns) => {
          const { _meta, ...rest } = get(ns);
          void _meta;
          return [ns, rest];
        }),
      ),
  };
}

const BASE = 'https://atmabal.in';

/**
 * Page metadata. Sensitive pages keep the neutral tab title, so the browser
 * tab and history say nothing. Pass `title` only for pages women should be
 * able to find on Google (health, Calm, Near me).
 */
export function pageMetadata(
  i18n: PageI18n,
  namespaces: readonly string[],
  route: string,
  open?: { title: string; description: string },
): Metadata {
  const meta = i18n.t('meta');
  const url = (l: string) => `${BASE}/${l}/${route ? `${route}/` : ''}`;
  const all = ['common', 'meta', ...namespaces];
  const languages = Object.fromEntries(
    locales.filter((l) => pickLang(l, all) === l).map((l) => [l, url(l)]),
  );
  return {
    title: open ? { absolute: `${open.title} · ${meta('brand')}` } : { absolute: meta('neutral.title') },
    description: open ? open.description : meta('neutral.description'),
    alternates: { canonical: url(i18n.lang), languages: { ...languages, 'x-default': url('en') } },
    ...(i18n.fallback ? { robots: { index: false, follow: true } } : {}),
  };
}
