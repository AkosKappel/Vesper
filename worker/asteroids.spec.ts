import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseAsteroids } from './asteroids';
import worker from './index';

const ANSWER = {
  signature: { version: '1.5' },
  count: 2,
  fields: ['des', 'orbit_id', 'jd', 'cd', 'dist', 'dist_min', 'v_rel', 'h', 'fullname'],
  data: [
    [
      '2026 YP2',
      '2',
      '2461404.01',
      '2026-Dec-29 12:22',
      '0.0027707',
      '0.0027',
      '9.4567',
      '27.069',
      '  (2026 YP2)',
    ],
    [
      '2026 XX',
      '1',
      '2461404.01',
      '2026-Dec-30 12:22',
      '0.01',
      '0.0027',
      '9.4',
      null,
      '  (2026 XX)',
    ],
  ],
};

const env = { API_LIMIT: { limit: async () => ({ success: true }) } } as unknown as Env;

afterEach(() => vi.unstubAllGlobals());

describe('asteroids', () => {
  it('turns distance and brightness into kilometres and metres, and drops incomplete rows', () => {
    expect(parseAsteroids(ANSWER)).toEqual([
      {
        name: '2026 YP2',
        time: '2026-12-29T12:22:00.000Z',
        distance: 414491,
        speed: 9.5,
        smallest: 10,
        largest: 23,
      },
    ]);
  });

  it('accepts a week without asteroids, but not another form of answer', () => {
    expect(parseAsteroids({})).toEqual([]);
    expect(() => parseAsteroids({ data: [['1']] })).toThrow('JPL');
  });

  it('keeps the closest five for the main page and everything for the list', async () => {
    const data = Array.from({ length: 8 }, () => ANSWER.data[0]);
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      asked.push(url);
      return Response.json({ ...ANSWER, data });
    });
    const count = async (path: string) => {
      const request = new Request(`https://vesper.test${path}`) as never;
      return ((await (await worker.fetch(request, env)).json()) as unknown[]).length;
    };

    expect(await count('/api/asteroids')).toBe(5);
    expect(await count('/api/asteroids/all')).toBe(8);
    expect(asked[1]).toMatch(/date-min=\d{4}-\d\d-\d\d&date-max=\d{4}-\d\d-\d\d&sort=date$/);
  });

  it('lets Cloudflare keep answers for a day, but not errors', async () => {
    const fetch = vi.fn(async () => Response.json(ANSWER));
    vi.stubGlobal('fetch', fetch);
    for (const path of ['/api/asteroids', '/api/asteroids/all', '/api/comets']) {
      await worker.fetch(new Request(`https://vesper.test${path}`) as never, env);
    }

    expect(fetch).toHaveBeenCalledTimes(3);
    for (const call of fetch.mock.calls as unknown[][]) {
      expect(call[1]).toEqual({
        cf: { cacheTtlByStatus: { '200-299': 86_400, '300-599': -1 }, cacheEverything: true },
      });
    }
  });

  it.each([
    ['works', () => Response.json(ANSWER), 200],
    ['fails', () => new Response('', { status: 500 }), 502],
    ['sends no JSON', () => new Response('<html>'), 502],
  ])('answers when JPL %s', async (_name, answer, status) => {
    vi.stubGlobal('fetch', async () => answer());
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const response = await worker.fetch(
      new Request('https://vesper.test/api/asteroids') as never,
      env,
    );

    expect(response.status).toBe(status);
  });
});
