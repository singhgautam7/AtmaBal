/**
 * bun run check:links
 *
 * Opens every source and official link once and reports ok, changed, blocked
 * or failed. Run by hand. Government sites often block scripts, so this only
 * warns; it never fails a build. Open "blocked" ones yourself.
 */
import { SOURCES, FACTS } from '../src/data/facts';
import { HELPLINES } from '../src/data/helplines';
import { OFFICIAL_SITES, PLATFORM_LINKS } from '../src/data/official';

const urls = new Set<string>([
  ...Object.values(SOURCES).map((s) => s.url),
  ...Object.values(FACTS).map((f) => f.sourceUrl),
  ...Object.values(HELPLINES).flatMap((h) => [h.sourceUrl, h.fallback?.sourceUrl ?? '']),
  ...Object.values(OFFICIAL_SITES).flatMap((s) => [s.url, ...Object.values(s.extraUrls)]),
  ...PLATFORM_LINKS.map((p) => p.url),
]);
urls.delete('');

type Result = 'ok' | 'changed' | 'blocked' | 'failed';

async function visit(url: string): Promise<[Result, string]> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(20_000),
      headers: { 'user-agent': 'Mozilla/5.0', accept: 'text/html,application/pdf,*/*' },
    });
    await res.body?.cancel();
    if ([401, 403, 405, 406, 429, 503].includes(res.status)) return ['blocked', String(res.status)];
    if (!res.ok) return ['failed', String(res.status)];
    const from = new URL(url);
    const to = new URL(res.url);
    const moved = from.pathname.length > 1 && to.pathname.length <= 1;
    return from.host.replace('www.', '') !== to.host.replace('www.', '') || moved ? ['changed', `now ${res.url}`] : ['ok', ''];
  } catch (e) {
    return ['failed', e instanceof Error ? e.message : String(e)];
  }
}

const queue = [...urls];
const counts: Record<Result, number> = { ok: 0, changed: 0, blocked: 0, failed: 0 };
await Promise.all(
  Array.from({ length: 12 }, async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      const [result, note] = await visit(url);
      counts[result] += 1;
      if (result !== 'ok') console.log(`${result.padEnd(8)} ${url} ${note}`);
    }
  }),
);
console.log(counts);
