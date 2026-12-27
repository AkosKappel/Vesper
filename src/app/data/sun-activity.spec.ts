import { parseFlares, parseSunspots } from './sun-activity';

describe('sun activity', () => {
  it('keeps groups of the last day that still have spots', () => {
    const row = { observed_date: '2026-12-27', region: 4598, latitude: 17, longitude: 4 };
    const rows = [
      { ...row, number_spots: 4, area: 20 },
      { ...row, region: 4596, number_spots: null, area: null },
      { ...row, observed_date: '2026-12-26', number_spots: 2, area: 10 },
    ];

    expect(parseSunspots(rows)).toEqual([
      {
        region: 4598,
        latitude: 17,
        longitude: 4,
        spots: 4,
        area: 20,
        time: new Date('2026-12-28T00:00:00Z'),
      },
    ]);
    expect(() => parseSunspots({})).toThrow();
  });

  it('reads flares and drops broken rows', () => {
    const flare = { max_time: '2026-12-27T14:05:00Z', max_class: 'X1.2', max_xrlong: 1.2e-4 };

    expect(parseFlares([flare, { ...flare, max_time: 'soon' }, {}])).toEqual([
      { time: new Date('2026-12-27T14:05:00Z'), name: 'X1.2', strength: 1.2e-4 },
    ]);
  });
});
