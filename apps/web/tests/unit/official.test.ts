import { describe, expect, it } from 'vitest';
import text from '../../locales/en/official.json';
import { OFFICIAL_IDS, OFFICIAL_SITES, splitNames } from '../../src/data/official';

describe('official websites', () => {
  it.each(OFFICIAL_IDS)('%s: button names are in the English steps, every step has a picture', (id) => {
    const steps: Record<string, string> = text.sites[id].steps;
    const all = Object.values(steps).join(' ');
    const found = splitNames(all, OFFICIAL_SITES[id].buttons).filter((_, i) => i % 2);
    for (const name of OFFICIAL_SITES[id].buttons) expect(found).toContain(name);
    expect(Object.keys(OFFICIAL_SITES[id].stepArt)).toEqual(Object.keys(steps));
  });
});
