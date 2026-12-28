import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { quoteOf } from '@/components/guide/fir-refused';

const dir = path.resolve(__dirname, '../../locales');
const langs = fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isDirectory());

describe('the quote to show at the station', () => {
  it('covers every language', () => expect(langs).toHaveLength(13));

  it.each(langs)('%s: only the words inside the quote marks, to the end', (lang) => {
    const file = JSON.parse(fs.readFileSync(path.join(dir, lang, 'rights.json'), 'utf8'));
    const sentence: string = file.guides['fir-refused'].now.items.say;
    const quote = quoteOf(sentence)!;
    expect(quote.startsWith('“')).toBe(true);
    expect(sentence.endsWith(quote)).toBe(true);
    expect(quote.length).toBeLessThan(sentence.length);
    expect(quote).toContain('{safetyBnssFir}');
  });

  it('finds nothing without quote marks', () => expect(quoteOf('Say it plainly.')).toBeUndefined());
});
