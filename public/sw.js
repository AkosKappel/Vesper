// Lets the app open without a connection, with the last data. Written by hand because it needs
// three rules only. Files with a hash in their name never change, everything else is asked for
// first and taken from the cache when there is no answer in time.
const CACHE = 'vesper';
const PATIENCE = 4000;
const DATA = ['https://api.open-meteo.com', 'https://services.swpc.noaa.gov', self.location.origin];

const isHashed = ({ origin, pathname }) =>
  origin === self.location.origin && /-[\w-]{8}\.(js|css|woff2)$/.test(pathname);
/** Addresses without a dot are pages of the app. The others are files and data, also when opened. */
const isPage = ({ pathname }) => !pathname.startsWith('/api/') && !/\.[^/]*$/.test(pathname);
const isWanted = (url) => DATA.includes(url.origin) && url.pathname !== '/api/health';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// The first visit loads everything before this worker is in charge, so the page sends a list.
self.addEventListener('message', ({ data }) => {
  const urls = data.filter((url) => isWanted(new URL(url)));
  caches
    .open(CACHE)
    .then((cache) => Promise.allSettled(urls.map((url) => cache.add(url))))
    .catch((error) => console.warn('Nothing can be saved for offline use', error));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !isWanted(url)) return;

  if (isHashed(url)) event.respondWith(fromCache(request));
  // Every address of the app is the same page.
  else if (request.mode === 'navigate' && isPage(url))
    event.respondWith(fromNetwork(event, '/', dropOldFiles));
  else event.respondWith(fromNetwork(event, request.url));
});

/** Undefined when nothing is saved or storage is blocked. */
const saved = (key) => caches.match(key, { cacheName: CACHE }).catch(() => undefined);

/** Storage can be full or blocked. Then nothing is saved, and the answer is still good. */
async function save(key, response, beforeSaving) {
  try {
    const cache = await caches.open(CACHE);
    await beforeSaving?.(cache, response.clone());
    await cache.put(key, response);
  } catch (error) {
    console.warn('Nothing can be saved for offline use', error);
  }
}

async function fromCache(request) {
  const cached = await saved(request);
  if (cached) return cached;
  const response = await fetch(request);
  // Earlier releases answered for a missing file with the page, and browsers may still keep that.
  const isHtml = response.headers.get('Content-Type')?.includes('html');
  if (response.ok && !isHtml) await save(request, response.clone());
  return response;
}

async function fromNetwork(event, key, beforeSaving) {
  const answer = fetch(event.request).then(async (response) => {
    if (response.ok) await save(key, response.clone(), beforeSaving);
    return response;
  });
  event.waitUntil(answer.catch(() => undefined));

  const cached = await saved(key);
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
