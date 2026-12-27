// Lets the app open without a connection, with the last data. Written by hand because it needs
// three rules only. Files with a hash in their name never change, everything else is asked for
// first and taken from the cache when there is no answer in time.
const CACHE = 'vesper';
const PATIENCE = 4000;
const DATA = ['https://api.open-meteo.com', 'https://services.swpc.noaa.gov', self.location.origin];

const isHashed = ({ origin, pathname }) =>
  origin === self.location.origin && /-[A-Z0-9]{8}\.(js|css|woff2)$/.test(pathname);
const isWanted = (url) => DATA.includes(url.origin) && url.pathname !== '/api/health';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// The first visit loads everything before this worker is in charge, so the page sends a list.
self.addEventListener('message', ({ data }) => {
  const urls = data.filter((url) => isWanted(new URL(url)));
  caches.open(CACHE).then((cache) => Promise.allSettled(urls.map((url) => cache.add(url))));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !isWanted(url)) return;

  if (isHashed(url)) event.respondWith(fromCache(request));
  // Every address of the app is the same page.
  else if (request.mode === 'navigate') event.respondWith(fromNetwork(event, '/', dropOldFiles));
  else event.respondWith(fromNetwork(event, request.url));
});

async function fromCache(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  // A file that no longer exists is answered with the page itself.
  const isPage = response.headers.get('Content-Type')?.includes('html');
  if (response.ok && !isPage) await cache.put(request, response.clone());
  return response;
}

async function fromNetwork(event, key, beforeSaving) {
  const cache = await caches.open(CACHE);
  const answer = fetch(event.request).then(async (response) => {
    if (response.ok) {
      const copy = response.clone();
      await beforeSaving?.(cache, response.clone());
      await cache.put(key, copy);
    }
    return response;
  });
  event.waitUntil(answer.catch(() => undefined));

  const cached = await cache.match(key);
  if (!cached) return answer;
  const tooLate = new Promise((resolve) => setTimeout(resolve, PATIENCE, cached));
  return Promise.race([
    answer.then((response) => (response.ok ? response : cached)),
    tooLate,
  ]).catch(() => cached);
}

/** A changed page means a new version, whose files have other names. */
async function dropOldFiles(cache, response) {
  const previous = await cache.match('/');
  if (!previous || (await previous.text()) === (await response.text())) return;
  const requests = await cache.keys();
  await Promise.all(
    requests.filter(({ url }) => isHashed(new URL(url))).map((request) => cache.delete(request)),
  );
}
