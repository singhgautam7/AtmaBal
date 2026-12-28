import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect, test } from 'vitest';
import { check, icuError, placeholders, stamp, typedFact } from '../../scripts/i18n-check';
import { scan, findHardcodedText } from '../../scripts/hardcoded-text';
import { isOptional } from '../../src/i18n/optional';

const meta = { kind: 'ui', complete: true, reviewed: false };
function fixture(en: object, hi: object) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'atmabal-i18n-'));
  const write = (f: string, v: unknown) => {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), JSON.stringify(v));
  };
  write('languages.json', [{ code: 'en', ready: true }, { code: 'hi', ready: true }]);
  write('en/a.json', { _meta: meta, ...en });
  write('hi/a.json', { _meta: meta, ...hi });
  return { root, write };
}

test('the real text files pass', () => {
  expect(check(path.join(process.cwd(), 'locales')).errors).toEqual([]);
});

test('finds missing, extra, empty, broken and changed text', () => {
  const { root, write } = fixture(
    { hi: 'Hello {name}', bye: 'Bye', n: '{n, plural, one {# day} other {# days}}' },
    { hi: 'नमस्ते {nam}', n: '{n, plural, one {# दिन}', more: 'x' },
  );
  stamp(root, 'hi');
  const text = check(root).errors.join('\n');
  expect(text).toContain('missing key bye');
  expect(text).toContain('more: extra key');
  expect(text).toContain('hi: placeholders differ');
  expect(text).toMatch(/a\.json: n: .*(INVALID|MISSING|EXPECT)/i);
  write('hi/a.json', { _meta: meta, hi: 'नमस्ते {name}', bye: '', n: '{n, plural, other {# दिन}}' });
  expect(check(root).errors).toEqual(['hi/a.json: bye: empty']);
  write('en/a.json', { _meta: meta, hi: 'Hi {name}', bye: 'Bye', n: '{n, plural, one {# day} other {# days}}' });
  expect(check(root).errors.join()).toContain('hi: English changed since translation');
});

test('an optional label may be missing, but is checked when there', () => {
  const { root, write } = fixture({ x: 'Hi', labels: { x: 'Say {name}' } }, { x: 'नमस्ते' });
  stamp(root, 'hi');
  expect(check(root)).toEqual({ errors: [], warnings: ['hi/a.json: label missing (1)'] });
  expect(check(root, 'hi').warnings).toEqual(['hi/a.json: label missing labels.x']);
  write('hi/a.json', { _meta: meta, x: 'नमस्ते', labels: { x: 'बोलें' } });
  expect(check(root).errors).toEqual(['hi/a.json: labels.x: placeholders differ from English']);
  // The older labels of the methodology page are not optional.
  expect(isOptional('about', 'methodology.labels.none')).toBe(false);
  expect(isOptional('common', 'install.title')).toBe(true);
});

test('helpers', () => {
  expect(placeholders('{a} {n, plural, one {# x} other {{b} y}}')).toEqual(['a', 'b', 'n']);
  expect(icuError('fine {x}', 'en')).toBeNull();
  expect(icuError('broken {x', 'en')).not.toBeNull();
  expect(typedFact('Call 112 now')).toBe('use {tel_emergency}');
  expect(typedFact('Change every 4 to 8 hours')).toBeNull();
});

test('no component has text typed into it', () => {
  expect(findHardcodedText('x.tsx', '<a aria-label="Go home">Home {ok ? "Yes please" : t("no")}</a>')).toHaveLength(3);
  expect(findHardcodedText('x.tsx', '<a aria-label={t("x")} className="flex">{t("y")} · 1</a>')).toEqual([]);
  expect(scan(path.join(process.cwd(), 'src'))).toEqual([]);
});
