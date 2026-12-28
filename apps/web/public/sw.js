/*
 * Offline support. Pages: network first, saved copy when the network is slow or
 * gone. Build files and audio: saved copy first. Nothing she types is in any
 * request, and saved page addresses drop the query string. Other origins (map
 * tiles) are never cached.
 */
const params = new URL(self.location.href).searchParams;
const CACHE = 'atmabal-v7-' + (params.get('v') || '1');
const LANG = /^[a-z]{2,3}$/.test(params.get('lang') || '') ? params.get('lang') : 'en';
const TIMEOUT_MS = 4000;
const ASSET = /(?:\/_next\/)?static\/(?:chunks|css|media)\/[^"'\\\s)<>]+/g;

const isAsset = (path) => path.startsWith('/_next/static/') || path.startsWith('/audio/') || path.startsWith('/icons/');

// A request that hangs must not stall the whole install.
const limit = (url) => new Request(url, { signal: AbortSignal.timeout(20000) });

async function addOnce(cache, url) {
  if (!(await cache.match(url))) await cache.add(limit(url));
}

/** A page and every build file its HTML mentions, so it works unopened. */
async function savePage(cache, url) {
  const res = await fetch(limit(url));
  if (!res.ok) return;
  const html = await res.clone().text();
  await cache.put(url, res);
  const assets = new Set((html.match(ASSET) || []).map((a) => (a.startsWith('/_next/') ? a : '/_next/' + a)));
  await Promise.allSettled([...assets].map((a) => addOnce(cache, a)));
}

async function precache() {
  const cache = await caches.open(CACHE);
  const list = await (await fetch('/precache.json', { cache: 'no-store' })).json();
  const page = (p) => `/${LANG}/${p ? p + '/' : ''}`;
  // "I feel unsafe" comes first, in case the connection drops during the rest.
  await savePage(cache, page('unsafe')).catch(() => {});
  // The installed app may be in another language than the first visit: each language saves its own.
  const files = new Set([
    ...list.files,
    '/manifest.webmanifest',
    `/manifests/${LANG}.webmanifest`,
    `/search-index/${LANG}.json`,
  ]);
  // A few at a time, so a weak connection is not swamped. One failure never stops the rest.
  const jobs = [
    ...list.pages.filter((p) => p !== 'unsafe').map((p) => () => savePage(cache, page(p))),
    ...[...files].map((f) => () => addOnce(cache, f)),
  ];
  const next = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job().catch(() => {});
  };
  await Promise.all([next(), next(), next(), next()]);
}

/*
 * `next dev` keeps the same file names when the code changes, so a saved copy
 * breaks the page. A worker left behind on localhost removes itself there. Only
 * the dev server has a webpack.js without a hash. Never asked on the live site.
 */
let dev;
const isDev = () =>
  (dev ??= ['localhost', '127.0.0.1'].includes(self.location.hostname)
    ? fetch('/_next/static/chunks/webpack.js', { method: 'HEAD', cache: 'no-store' }).then((r) => r.ok, () => false)
    : Promise.resolve(false));

async function removeSelf() {
  await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
  await self.registration.unregister();
  for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url).catch(() => {});
}

self.addEventListener('install', (e) => {
  e.waitUntil(isDev().then((yes) => (yes ? undefined : precache())).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    isDev().then((yes) => (yes ? removeSelf() : undefined)),
  );
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.status === 200) {
    const cache = await caches.open(CACHE);
    cache.put(req, res.clone());
  }
  return res;
}

async function networkFirst(e, req, url) {
  const key = url.pathname;
  const network = fetch(req).then(async (res) => {
    if (res.status === 200) {
      const cache = await caches.open(CACHE);
      await cache.put(key, res.clone());
    }
    return res;
  });
  e.waitUntil(network.catch(() => {}));
  const slow = new Promise((resolve) => setTimeout(resolve, TIMEOUT_MS));
  try {
    const first = await Promise.race([network, slow]);
    if (first) return first;
    // Slow: use the saved copy if there is one, else keep waiting.
    return (await caches.match(key)) || (await network);
  } catch {
    const hit = await caches.match(key);
    if (hit) return hit;
    if (req.mode !== 'navigate') return Response.error();
    const lang = key.split('/')[1];
    return (
      (await caches.match(`/${lang}/offline/`)) || (await caches.match(`/${LANG}/offline/`)) || Response.error()
    );
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // ponytail: no Range support for cached audio; add 206 replies if <audio> files are ever shipped.
  e.respondWith(isAsset(url.pathname) ? cacheFirst(req) : networkFirst(e, req, url));
});
