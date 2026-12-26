import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { search, type SearchEntry } from '@/lib/search';

// The built index, so run a build first. Skipped on a clean checkout.
const FILE = new URL('../../out/search-index/en.json', import.meta.url);

describe.skipIf(!existsSync(FILE))('search, real index', () => {
  const index = existsSync(FILE) ? (JSON.parse(readFileSync(FILE, 'utf8')) as SearchEntry[]) : [];

  it.each([
    ['period dard', /^periods\/pain$/],
    ['pad nahi hai', /^periods\/no-pad$/],
    ['FIR nahi likh rahe', /^rights\/fir-refused$/],
    ['photo viral', /^photos(\/shared)?$/],
    ['neend nahi aati', /^calm\/sleep$/],
    ['office me harassment', /^work(\/harassment)?$/],
    ['blackmail', /^photos(\/threat)?$/],
    ['fir', /^rights\/fir-refused$/],
    ['late period', /^periods\/late$/],
    ['hospital', /^map$/],
    ['breathing', /^calm$/],
    ['how to file an FIR', /^rights\/fir-refused$/],
    ['my husband hits me', /^options$/],
    ['leaked photo', /^photos/],
    ['panic attack', /^calm\/overwhelmed$/],
    ['someone is following me', /^(unsafe|options)$/],
    ['suicide', /^calm\/overwhelmed$/],
    ['hopsital', /^map$/],
  ])('%s', (query, route) => {
    expect(search(index, query)[0]?.route).toMatch(route);
  });
});
