import { beforeEach, describe, expect, it, vi } from 'vitest';
import code from '../public/sw.js?raw';

const ORIGIN = 'https://vesper.test';
const href = (key: Request | string) =>
  new URL(typeof key === 'string' ? key : key.url, ORIGIN).href;

/** Runs the service worker with a small cache and answers the way the browser would ask it. */
function start(network: (url: string) => Response) {
  const files = new Map<string, Response>();
  const cache = {
    put: async (key: Request | string, response: Response) => void files.set(href(key), response),
    match: async (key: Request | string) => files.get(href(key))?.clone(),
    keys: async () => [...files.keys()].map((url) => new Request(url)),
    delete: async (key: Request) => files.delete(href(key)),
  };
  const caches = { open: async () => cache, match: cache.match };
  const listeners: Record<string, (event: object) => void> = {};
  const self = {
    location: { origin: ORIGIN },
    addEventListener: (type: string, listener: (event: object) => void) =>
      (listeners[type] = listener),
  };
  const fetch = vi.fn(async (request: Request) => network(request.url));
  new Function('self', 'caches', 'fetch', code)(self, caches, fetch);

  const open = (path: string, mode = 'cors') => {
    let answer: Promise<Response> | undefined;
    listeners['fetch']({
      request: { url: ORIGIN + path, method: 'GET', mode },
      respondWith: (response: Promise<Response>) => (answer = response),
      waitUntil: () => undefined,
    });
    return answer!;
  };
  return { open, fetch, cache, caches };
}

describe('service worker', () => {
  beforeEach(() => void vi.spyOn(console, 'warn').mockImplementation(() => undefined));

  it('keeps the page of the app when a file or data is opened in the browser', async () => {
    const { open, fetch } = start((url) => new Response(`from ${url}`));
    await open('/asteroids', 'navigate');
    await open('/sitemap.xml', 'navigate');
    await open('/api/satellites', 'navigate');

    fetch.mockRejectedValue(new TypeError('offline'));
    expect(await (await open('/', 'navigate')).text()).toBe(`from ${ORIGIN}/asteroids`);
    expect(await (await open('/sitemap.xml', 'navigate')).text()).toBe(
      `from ${ORIGIN}/sitemap.xml`,
    );
  });

  it('answers from the network when storage is full or blocked', async () => {
    const { open, cache, caches } = start(() => new Response('good'));
    const text = async () =>
      Promise.all(
        ['/', '/api/satellites', '/chunk-ABCD1234.js'].map(async (path) =>
          (await open(path, path === '/' ? 'navigate' : 'cors')).text(),
        ),
      );

    cache.put = async () => Promise.reject(new DOMException('Full', 'QuotaExceededError'));
    expect(await text()).toEqual(['good', 'good', 'good']);

    caches.open = async () => Promise.reject(new DOMException('', 'SecurityError'));
    caches.match = async () => Promise.reject(new DOMException('', 'SecurityError'));
    expect(await text()).toEqual(['good', 'good', 'good']);
  });

  it('does not keep a missing script', async () => {
    const { open, fetch } = start(() => Response.json({ error: 'Not found' }, { status: 404 }));
    await open('/chunk-ABCD1234.js');
    await open('/chunk-ABCD1234.js');
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
