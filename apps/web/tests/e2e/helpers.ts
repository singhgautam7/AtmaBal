import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

export const ORIGIN = 'http://localhost:3222';

const file = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

/** Every English route in the built sitemap, as a path. */
export const ROUTES = [...file('out/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => new URL(m[1]!).pathname)
  .filter((p) => p.startsWith('/en/'));

/** English text of one namespace, so tests follow the wording. */
export const text = (ns: string, lang = 'en') => JSON.parse(file(`locales/${lang}/${ns}.json`));

/** An empty map style: the map starts, nothing leaves the machine. */
export const fakeTiles = (page: Page) =>
  page.route('https://tiles.openfreemap.org/**', (r) =>
    r.fulfill({ json: { version: 8, sources: {}, layers: [] }, headers: { 'access-control-allow-origin': '*' } }),
  );

/** She picked a theme earlier. The device's own setting only counts for "system". */
export const savedTheme = (page: Page, theme: 'light' | 'dark' | 'system') =>
  page.addInitScript((t) => localStorage.setItem('theme', t), theme);
