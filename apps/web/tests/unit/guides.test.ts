import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { PICTURES, type ArtName } from '@/components/art/pictures';
import { ICONS } from '@/components/icon';
import { ROUTE_ICONS } from '@/components/route-icons';
import { readSteps } from '@/components/ui/picture-steps';
import { GUIDES } from '@/data/guides';
import type { Block } from '@/data/guides/types';
import { at, makeT, type Messages } from '@/i18n/translate';

const en = (ns: string): Messages =>
  JSON.parse(fs.readFileSync(path.join(process.cwd(), 'locales/en', `${ns}.json`), 'utf8')) as Messages;

/** Drawn by a component, not by `order` or `folds`. */
const DRAWN: Record<string, string[]> = {
  'periods/products': ['sections.pad', 'sections.tampon', 'sections.cup', 'sections.pants'],
  'rights/fir-refused': ['sections.refused'],
};

/** Conditions, consent and "not deciding yet" are never folded. */
const NEVER_FOLD = ['consent', 'minor', 'under18', 'kids', 'wait', 'report', 'reasons', 'groups', 'home', 'money'];

/** The text path a key of `art`, `icons` or `hideText` names, or undefined. */
function named(guide: (typeof GUIDES)[number], key: string): unknown {
  const root = at(en(guide.ns), `guides.${guide.key}`) as Messages;
  const parts = key.split('.');
  // 'path.station' is the first stop of the path: the station, named by now.title.
  if (key === 'path.station') return at(root, 'now.title');
  if (parts[0] === 'path') return at(root, `sections.refused.items.${parts[1]}`);
  const item = [...parts.slice(0, -1), 'items', parts.at(-1)].join('.');
  return at(root, item) ?? at(root, key);
}

describe.each(GUIDES.map((g) => [g.slug, g] as const))('%s', (slug, guide) => {
  const root = at(en(guide.ns), `guides.${guide.key}`) as Messages;
  const keys = (k: string) => Object.keys((root[k] as Messages | undefined) ?? {});

  test('every picture, icon and hidden row names real text', () => {
    for (const [key, name] of Object.entries(guide.art ?? {})) {
      expect(named(guide, key), key).toBeDefined();
      expect(PICTURES).toHaveProperty([name!]);
    }
    for (const [key, name] of Object.entries(guide.icons ?? {})) {
      expect(named(guide, key), key).toBeDefined();
      expect(ICONS).toHaveProperty([name!]);
    }
    for (const key of guide.hideText ?? []) expect(named(guide, key), key).toBeDefined();
    if (guide.topic) expect(PICTURES).toHaveProperty([guide.topic]);
  });

  test('order and folds draw every section and question exactly once', () => {
    const all = [...keys('sections').map((k) => `sections.${k}`), ...keys('more').map((k) => `more.${k}`)];
    const drawn = [...guide.order, ...guide.folds].filter((b) => b.includes('.'));
    expect([...drawn, ...(DRAWN[slug] ?? [])].sort()).toEqual(all.sort());
    for (const block of ['care', 'doctor', 'now'] as const) {
      const elsewhere = block === 'now' && (guide.order.includes('choices') || guide.order.includes('extra'));
      if (root[block] && !elsewhere) expect(guide.order, block).toContain(block);
    }
    expect(guide.order.includes('folds')).toBe(true);
  });

  test('nothing that must stay open is folded', () => {
    for (const fold of guide.folds) {
      const [kind, key] = fold.split('.') as [string, string];
      expect(NEVER_FOLD, fold).not.toContain(key);
      if (kind === 'sections') {
        const calls = (guide.actions?.[`section:${key}`] ?? []).filter((a) => a.kind === 'call');
        expect(calls, fold).toEqual([]);
      }
    }
  });

  test('care and doctor stay together, so phones keep the written order', () => {
    const urgent = guide.order.flatMap((b: Block, i) => (b === 'care' || b === 'doctor' ? [i] : []));
    if (urgent.length === 2) expect(urgent[1]! - urgent[0]!).toBe(1);
  });
});

test('every route icon exists', () => {
  for (const name of Object.values(ROUTE_ICONS)) expect(ICONS).toHaveProperty([name!]);
});

const t = (messages: Messages) => makeT('en', (key) => at(messages, key) as string, messages);
const list = {
  now: {
    items: { a: 'Rest.', b: 'Drink water. Small sips.', c: 'Go to a doctor if it hurts.' },
    labels: { a: 'Rest', b: 'Drink water', c: 'See someone' },
  },
};

describe('readSteps', () => {
  test('never says the label twice', () => {
    const rows = readSteps(t(list), { items: 'now.items', art: { 'now.a': 'bed' as ArtName } });
    expect(rows.map((r) => [r.label, r.text])).toEqual([
      ['Rest', undefined],
      ['Drink water', 'Small sips.'],
      ['See someone', 'Go to a doctor if it hurts.'],
    ]);
    expect(rows[0]!.art).toBe('bed');
  });

  test('hideText shows the label alone, by item key or path', () => {
    expect(readSteps(t(list), { items: 'now.items', hideText: ['now.c'] })[2]!.text).toBeUndefined();
    expect(readSteps(t(list), { items: 'now.items', hideText: ['c'] })[2]!.text).toBeUndefined();
  });

  test('labels are all or none, counting only the rows shown', () => {
    const some = { now: { items: list.now.items, labels: { b: 'Drink water' } } };
    const rows = readSteps(t(some), { items: 'now.items', hideText: ['b'] });
    expect(rows.map((r) => r.label)).toEqual([undefined, undefined, undefined]);
    expect(rows[1]!.text).toBe('Drink water. Small sips.');
    expect(readSteps(t(some), { items: 'now.items', only: ['b'] })[0]!.label).toBe('Drink water');
  });
});
