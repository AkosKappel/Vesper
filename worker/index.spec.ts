import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseSatellites } from './celestrak';
import worker from './index';

const CSV = `OBJECT_NAME,OBJECT_ID,EPOCH,MEAN_MOTION,ECCENTRICITY,INCLINATION,RA_OF_ASC_NODE,ARG_OF_PERICENTER,MEAN_ANOMALY,EPHEMERIS_TYPE,CLASSIFICATION_TYPE,NORAD_CAT_ID,ELEMENT_SET_NO,REV_AT_EPOCH,BSTAR,MEAN_MOTION_DOT,MEAN_MOTION_DDOT\r
ISS (ZARYA),1998-067A,2026-12-26T16:04:20.616384,15.50007816,.0006566,51.6322,67.3895,170.3643,189.7473,0,U,25544,999,60159,.10664E-3,.5637E-4,0\r
BROKEN,2000-001A,2026-12-26T16:04:20.616384,,.0006566,51.6,67.3,170.3,189.7,0,U,100001,999,1,0,0,0\r
`;

function setup(stored: string | null = null) {
  const values = new Map(stored ? [['satellites', stored]] : []);
  const limit = vi.fn<RateLimit['limit']>(async () => ({ success: true }));
  const env = {
    API_LIMIT: { limit },
    ASSETS: { fetch: async (url: URL) => new Response(`file ${url.pathname}`) },
    DATA: {
      get: async (key: string, type?: string) => {
        const value = values.get(key) ?? null;
        return type === 'json' && value ? JSON.parse(value) : value;
      },
      put: async (key: string, value: string) => void values.set(key, value),
    },
  } as unknown as Env;
  const get = (path: string, init?: RequestInit) =>
    worker.fetch(new Request(`https://vesper.test${path}`, init) as never, env);
  const update = () => worker.scheduled({} as ScheduledController, env);
  return { get, update, limit };
}

afterEach(() => vi.unstubAllGlobals());

describe('satellite file', () => {
  it('reads numbers and drops incomplete rows', () => {
    const satellites = parseSatellites(CSV);

    expect(satellites).toHaveLength(1);
    expect(satellites[0]).toMatchObject({
      OBJECT_NAME: 'ISS (ZARYA)',
      NORAD_CAT_ID: 25544,
      BSTAR: 0.00010664,
    });
  });
});

describe('worker', () => {
  it('serves what the scheduled job stored', async () => {
    vi.stubGlobal('fetch', async () => new Response(CSV));
    const { get, update } = setup();

    expect((await get('/api/satellites')).status).toBe(503);
    await update();
    const response = await get('/api/satellites');

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ satellites: [{ NORAD_CAT_ID: 25544 }] });
  });

  it('works without the list of new launches', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.stubGlobal('fetch', async (url: string) =>
      url.includes('last-30-days') ? new Response('', { status: 403 }) : new Response(CSV),
    );
    const { get, update } = setup();
    await update();

    expect(await (await get('/api/satellites')).json()).toMatchObject({
      satellites: [{ NORAD_CAT_ID: 25544 }],
    });
  });

  it.each([
    ['an error', () => new Response('blocked', { status: 403 })],
    ['a page without satellites', () => new Response('<html>Maintenance</html>')],
  ])('keeps the old data and asks only once when CelesTrak sends %s', async (_name, answer) => {
    const fetch = vi.fn(async () => answer());
    vi.stubGlobal('fetch', fetch);
    const { get, update } = setup('{"old":true}');

    await expect(update()).rejects.toThrow('CelesTrak');

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(await (await get('/api/satellites')).json()).toEqual({ old: true });
  });

  it.each([
    ['fresh', new Date().toISOString(), 200],
    ['old', '2026-01-01T00:00:00Z', 503],
  ])('reports %s data to the monitoring', async (_name, updated, status) => {
    const { get } = setup(JSON.stringify({ updated, satellites: [] }));

    expect((await get('/api/health')).status).toBe(status);
  });

  it('reports missing data to the monitoring', async () => {
    // Uptime monitors ask with HEAD.
    const head = await setup().get('/api/health', { method: 'HEAD' });
    expect([head.status, await head.text()]).toEqual([503, '']);
    expect((await setup().get('/api/health')).status).toBe(503);
  });

  it('answers pages of the app with its file, and a missing file with 404', async () => {
    const { get, limit } = setup();

    for (const path of ['/asteroids', '/explore/planets', '/sky?name=St.%20Moritz&lat=46.5']) {
      expect(await (await get(path)).text()).toBe('file /');
    }
    for (const path of ['/chunk-ABCD1234.js', '/media/font-ABCD1234.woff2']) {
      const response = await get(path);
      expect(response.status).toBe(404);
      expect(response.headers.get('Cache-Control')).toBe('no-store');
    }
    expect(limit).not.toHaveBeenCalled();
  });

  it('limits each visitor, a whole network for IPv6', async () => {
    const { get, limit } = setup('{}');
    const from = (address: string) =>
      get('/api/satellites', { headers: { 'CF-Connecting-IP': address } });

    for (const address of ['2001:db8:1:2:3::4', '2001:db8::1', '192.0.2.7']) await from(address);
    expect(limit.mock.calls.map(([{ key }]) => key)).toEqual([
      '2001:db8:1:2',
      '2001:db8:0:0',
      '192.0.2.7',
    ]);

    limit.mockResolvedValueOnce({ success: false });
    const refused = await from('192.0.2.7');
    expect(refused.status).toBe(429);
    expect(refused.headers.get('Retry-After')).toBe('60');
  });

  it('refuses unknown addresses and methods', async () => {
    const { get } = setup();

    expect((await get('/api/unknown')).status).toBe(404);
    expect((await get('/api/satellites', { method: 'POST' })).status).toBe(405);
  });
});
