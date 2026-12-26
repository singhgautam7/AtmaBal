import { describe, expect, it } from 'vitest';
import { formatDate } from '@/i18n/dates';
import { makeT } from '@/i18n/translate';

const LANGS = ['en', 'hi', 'bn', 'mr', 'te', 'ta', 'gu', 'kn', 'ml', 'pa', 'or', 'as', 'ur'];

describe('formatDate', () => {
  it('uses 0-9 digits in every language', () => {
    for (const lang of LANGS) {
      const text = formatDate(lang, '2026-12-26');
      expect(text, lang).toContain('2026');
      expect(text, lang).toContain('26');
      expect(text.replace(/[0-9]/g, ''), lang).not.toMatch(/\p{Nd}/u);
    }
  });

  it('names every month and day itself where Chrome cannot', () => {
    for (const lang of ['pa', 'or', 'as']) {
      for (let m = 1; m <= 12; m++) {
        const day = `2026-${String(m).padStart(2, '0')}-0${(m % 7) + 1}`;
        expect(formatDate(lang, day, { dateStyle: 'full', timeZone: 'UTC' }), lang).not.toMatch(/[A-Za-z]/);
      }
    }
  });

  it('keeps English as day, month, year', () => {
    expect(formatDate('en', '2026-12-26')).toBe('26 December 2026');
  });

  it('puts dates from the facts in the language of the page', () => {
    const date = (lang: string) => makeT(lang, (_, v) => String(v!.legalNewLawsDate), {})('any');
    expect(date('en')).toBe('1 July 2024');
    expect(date('hi')).toBe('1 जुलाई 2024');
    for (const lang of LANGS.slice(1)) expect(date(lang), lang).not.toMatch(/[A-Za-z]/);
  });
});
