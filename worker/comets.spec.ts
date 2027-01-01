import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseComets } from './comets';
import worker from './index';

const FIELDS = ['full_name', 'e', 'q', 'i', 'om', 'w', 'tp', 'M1', 'K1'];
const NOW = 2461402;
const comet = (name: string, e = '1.0', tp = '2461604.9', m1: string | null = '6.2') => [
  name,
  e,
  '1.499',
  '137.25',
  '177.92',
  '304.43',
  tp,
  m1,
  '16.',
];

const env = { API_LIMIT: { limit: async () => ({ success: true }) } } as unknown as Env;

afterEach(() => vi.unstubAllGlobals());

describe('comets', () => {
  it('keeps those that come near the Sun, without pieces and incomplete rows', () => {
    const data = [
      comet('     C/2026 O1 (PANSTARRS)'),
      comet('  2P/Encke', '0.847', '2460240'),
      comet('     C/2020 P4-C (ATLAS)'),
      comet(' 73P/Schwassmann-Wachmann 3-BT', '0.69'),
      comet('     C/2021 X1 (Gone)', '1.0', '2459900'),
      comet('     C/2026 Z1 (Unknown)', '1.0', '2461604.9', null),
    ];

    const comets = parseComets({ fields: FIELDS, data }, NOW);

    expect(comets.map(({ name }) => name)).toEqual(['C/2026 O1 (PANSTARRS)', '2P/Encke']);
    expect(comets[0]).toMatchObject({ perihelion: 1.499, node: 177.92, magnitude: 6.2, slope: 16 });
    expect(() => parseComets({}, NOW)).toThrow('JPL');
  });

  it.each([
    ['works', () => Response.json({ fields: FIELDS, data: [] }), 200],
    ['fails', () => new Response('', { status: 500 }), 502],
  ])('answers when JPL %s', async (_name, answer, status) => {
    vi.stubGlobal('fetch', async () => answer());
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const request = new Request('https://vesper.test/api/comets') as never;
    expect((await worker.fetch(request, env)).status).toBe(status);
  });
});
