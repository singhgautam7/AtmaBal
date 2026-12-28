/**
 * bun run i18n:check            check every language
 * bun run i18n:check --stamp hi record that `hi` now matches today's English
 *
 * Checks: missing or extra keys, broken ICU, placeholders that differ from
 * English or are unknown, empty values, facts typed into text, and English
 * that changed after it was translated. Problems in a `ready` language fail.
 * A missing optional key (src/i18n/optional.ts) is only counted; `--labels hi`
 * lists each one.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createTranslator } from 'use-intl/core';
import { FACT_VALUES } from '../src/data/facts/values';
import { isOptional } from '../src/i18n/optional';

type Tree = { [key: string]: string | Tree };
const SOURCE = 'en';
const KINDS = ['ui', 'legal', 'medical', 'safety'];

export function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    if (key === '_meta' && !prefix) continue;
    const id = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.set(id, value);
    else for (const [k, v] of flatten(value, id)) out.set(k, v);
  }
  return out;
}

/** Names of `{placeholders}`, including plural and select arguments. */
export function placeholders(text: string): string[] {
  return [...new Set([...text.matchAll(/\{\s*([A-Za-z_]\w*)\s*(?=[,}])/g)].map((m) => m[1] ?? ''))].sort();
}

export function icuError(text: string, lang: string): string | null {
  let error: string | null = null;
  const values = Object.fromEntries(placeholders(text).map((p) => [p, 1]));
  const t = createTranslator({
    locale: lang,
    messages: { x: text } as never,
    onError: (e) => {
      error = e.message;
    },
  }) as unknown as (key: string, values: Record<string, number>) => string;
  t('x', values);
  return error;
}

const HELPLINES = Object.entries(FACT_VALUES).filter(([id]) => id.startsWith('tel_'));

/** Facts must come from data files, so one change fixes every language. */
export function typedFact(text: string): string | null {
  const line = HELPLINES.find(([, number]) => new RegExp(`(?<![\\d.])${number}(?![\\d.])`).test(text));
  if (line) return `use {${line[0]}}`;
  if (/https?:\/\/|www\./.test(text)) return 'web address in text';
  if (/\b(section|article)\s+\d/i.test(text)) return 'law section number in text';
  if (/(₹|\bRs\.?|\bRe\.?)\s*\d/.test(text)) return 'money amount in text';
  if (/\b\d{5,}\b/.test(text)) return 'long number in text';
  if (/\b(19|20)\d\d\b/.test(text)) return 'year in text';
  return null;
}

const hash = (text: string) => createHash('sha1').update(text).digest('hex').slice(0, 8);
const read = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8')) as Tree;

export function check(root: string, list?: string): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const languages = read(path.join(root, 'languages.json')) as unknown as { code: string; ready: boolean }[];
  const files = fs.readdirSync(path.join(root, SOURCE)).filter((f) => f.endsWith('.json'));
  const english = new Map(files.map((f) => [f, flatten(read(path.join(root, SOURCE, f)))]));

  for (const { code, ready } of languages) {
    const dir = path.join(root, code);
    const say = (ready ? errors : warnings).push.bind(ready ? errors : warnings);
    if (!fs.existsSync(dir)) {
      say(`${code}: no folder yet`);
      continue;
    }
    const stampFile = path.join(dir, '_source.json');
    const stamps = fs.existsSync(stampFile) ? (read(stampFile) as Record<string, Record<string, string>>) : {};

    for (const file of files) {
      const full = path.join(dir, file);
      const source = english.get(file) ?? new Map<string, string>();
      if (!fs.existsSync(full)) {
        say(`${code}/${file}: missing`);
        continue;
      }
      const tree = read(full);
      const meta = tree._meta as unknown as { kind?: string; complete?: boolean; reviewed?: boolean } | undefined;
      if (!meta || !KINDS.includes(meta.kind ?? '') || typeof meta.complete !== 'boolean' || typeof meta.reviewed !== 'boolean') {
        say(`${code}/${file}: _meta needs kind, complete, reviewed`);
      }
      if (ready && !meta?.complete) say(`${code}/${file}: not complete`);

      const mine = flatten(tree);
      let labels = 0;
      for (const key of source.keys()) {
        if (mine.has(key)) continue;
        if (!isOptional(file.replace('.json', ''), key)) say(`${code}/${file}: missing key ${key}`);
        else if (list === code) warnings.push(`${code}/${file}: label missing ${key}`);
        else labels++;
      }
      if (labels) warnings.push(`${code}/${file}: label missing (${labels})`);
      for (const [key, text] of mine) {
        const where = `${code}/${file}: ${key}`;
        const original = source.get(key);
        if (original === undefined) {
          say(`${where}: extra key`);
          continue;
        }
        if (!text.trim()) say(`${where}: empty`);
        const icu = icuError(text, code);
        if (icu) say(`${where}: ${icu}`);
        const fact = typedFact(text);
        if (fact) say(`${where}: ${fact}: "${text.slice(0, 60)}"`);
        if (/[\u2013\u2014]/.test(text)) say(`${where}: long dash`);
        if (code !== SOURCE) {
          if (placeholders(text).join() !== placeholders(original).join()) say(`${where}: placeholders differ from English`);
          if (stamps[file]?.[key] !== hash(original)) say(`${where}: English changed since translation`);
        }
      }
    }
    for (const f of fs.readdirSync(dir)) {
      if (f.endsWith('.json') && f !== '_source.json' && !files.includes(f)) say(`${code}/${f}: no English file`);
    }
  }
  return { errors, warnings };
}

export function stamp(root: string, code: string): void {
  const files = fs.readdirSync(path.join(root, SOURCE)).filter((f) => f.endsWith('.json'));
  const out = Object.fromEntries(
    files.map((f) => [f, Object.fromEntries([...flatten(read(path.join(root, SOURCE, f)))].map(([k, v]) => [k, hash(v)]))]),
  );
  fs.writeFileSync(path.join(root, code, '_source.json'), `${JSON.stringify(out, null, 1)}\n`);
}

if (import.meta.main) {
  const root = path.join(import.meta.dirname, '..', 'locales');
  const at = process.argv.indexOf('--stamp');
  const code = at > 0 ? process.argv[at + 1] : undefined;
  if (code) {
    stamp(root, code);
    console.log(`Recorded today's English for ${code}`);
  }
  const labels = process.argv.indexOf('--labels');
  const { errors, warnings } = check(root, labels > 0 ? process.argv[labels + 1] : undefined);
  for (const w of warnings) console.log(`warn  ${w}`);
  for (const e of errors) console.error(`error ${e}`);
  console.log(`${errors.length} errors, ${warnings.length} warnings`);
  if (errors.length) process.exit(1);
}
