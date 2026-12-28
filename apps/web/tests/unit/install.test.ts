import fs from 'node:fs';
import { expect, test } from 'vitest';
import { parentHref } from '@/components/install/back-href';
import { INSTALL_KEYS, installHelp } from '@/components/install/install-help';
import { manifestFor } from '@/components/install/manifest';
import { outlineFor } from '@/components/install/outline';
import { locales } from '@/i18n/routing';
import en from '../../locales/en/common.json';

const android = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko)';

test('picks the help for the phone', () => {
  expect(installHelp('anything', true)).toBe('prompt');
  expect(installHelp('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Safari/604.1', false)).toBe('ios');
  expect(installHelp('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Instagram 300.0', false)).toBe('inApp');
  expect(installHelp(`${android} Chrome/130.0 Mobile Safari/537.36`, false)).toBe('android');
  expect(installHelp(`${android} SamsungBrowser/27.0 Chrome/125.0 Mobile Safari/537.36`, false)).toBe('samsung');
  expect(installHelp('Mozilla/5.0 (Android 14; Mobile; rv:130.0) Gecko/130.0 Firefox/130.0', false)).toBe('firefox');
  expect(installHelp('Mozilla/5.0 (Linux; Android 13; wv) Chrome/120 Mobile [FB_IAB/FB4A]', false)).toBe('inApp');
  expect(installHelp('Something else', false)).toBe('both');
});

test('every install string is in English, and no other', () => {
  expect(Object.keys(en.install)).toEqual([...INSTALL_KEYS]);
});

test('outline and back arrow follow the route', () => {
  expect(outlineFor('/en/')).toBe('list');
  expect(outlineFor('/hi/periods/pain/')).toBe('guide');
  expect(outlineFor('/en/travel/')).toBe('guide');
  expect(outlineFor('/en/map/?type=police')).toBe('map');
  expect(outlineFor('/en/crime/')).toBe('numbers');
  expect(outlineFor('/en/periods/doctor-note/')).toBe('form');
  for (const page of ['', 'map', 'guides', 'calm']) expect(parentHref('en', page)).toBeUndefined();
  expect(parentHref('en', 'unsafe')).toBe('/en/');
  expect(parentHref('hi', 'periods/pain')).toBe('/hi/periods/');
});

test('every language has a manifest with real icons, all one app', () => {
  expect(locales).toHaveLength(13);
  for (const locale of locales) {
    const m = manifestFor(locale);
    expect([m.id, m.scope, m.start_url, m.name, m.short_name]).toEqual(['/en/', '/', `/${locale}/`, 'Atma Bal', 'Atma Bal']);
    expect(m.dir).toBe(locale === 'ur' ? 'rtl' : 'ltr');
    expect(m.shortcuts.map((s) => s.url)).toEqual([`/${locale}/unsafe/`, `/${locale}/map/`]);
    for (const { src } of m.icons) expect(fs.existsSync(`public${src}`), src).toBe(true);
  }
});

test('the old manifest address still serves the English one', () => {
  expect(JSON.parse(fs.readFileSync('public/manifest.webmanifest', 'utf8'))).toEqual(manifestFor('en'));
});
