import { describe, expect, it } from 'vitest';
import options from '../../locales/en/options.json';
import { SOURCES } from '@/data/facts';
import { CARDS, OUTCOMES, type OptionCard } from '@/data/options';
import { toCsv } from '@/lib/csv';

describe('options form data', () => {
  it('offers "not deciding yet" for every situation', () => {
    for (const cards of Object.values(OUTCOMES)) expect(cards).toContain('notDeciding');
  });

  it('has text, and known sources wherever it states a law', () => {
    for (const [id, card] of Object.entries<OptionCard>(CARDS)) {
      const text: Record<string, string> = options.cards[id as keyof typeof options.cards];
      expect(Boolean(text.law)).toBe(Boolean(card.sources));
      for (const s of card.sources ?? []) expect(SOURCES[s], s).toBeDefined();
    }
  });
});

describe('toCsv', () => {
  it('escapes quotes and disarms formulas', () => {
    expect(toCsv([['a "b"', '=1+1']])).toBe('﻿"a ""b""","\'=1+1"');
  });
});
