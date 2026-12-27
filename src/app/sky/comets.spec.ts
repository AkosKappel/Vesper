import { brightestComets, Comet, cometAt } from './comets';

const BOK: Comet = {
  name: 'C/2026 A2 (Bok)',
  eccentricity: 0.9976593,
  perihelion: 1.9377778,
  perihelionTime: 2461396.8523606,
  inclination: 82.3057709,
  node: 206.5879585,
  argument: 155.9375937,
  magnitude: 9.4,
  slope: 11.5,
};
const RANKIN: Comet = {
  name: 'C/2025 V2 (Rankin)',
  eccentricity: 1.0006039,
  perihelion: 1.9519434,
  perihelionTime: 2461487.4789011,
  inclination: 37.2903589,
  node: 138.0826248,
  argument: 102.728002,
  magnitude: 11.6,
  slope: 5.75,
};
const ENCKE: Comet = {
  name: '2P/Encke',
  eccentricity: 0.8470857,
  perihelion: 0.3391961,
  perihelionTime: 2460240.0675518,
  inclination: 11.3429009,
  node: 334.0135507,
  argument: 187.2805398,
  magnitude: 16,
  slope: 4.5,
};

describe('cometAt', () => {
  // Compared with JPL Horizons, seen from the middle of the Earth.
  it.each([
    [BOK, '2026-12-28', 343.90697, 16.30461, 1.90815, 14.11],
    [BOK, '2027-01-27', 359.52635, 5.18609, 2.37393, 14.706],
    [RANKIN, '2026-12-28', 227.02246, 11.57252, 2.53746, 15.601],
    [RANKIN, '2027-01-27', 246.56968, 12.07594, 2.20809, 15.13],
    // More than a whole orbit after its last visit.
    [ENCKE, '2026-12-28', 338.17479, 3.91158, 0.90552, 15.845],
    [ENCKE, '2027-02-06', 319.80067, -13.28674, 0.63054, 13],
  ])('finds $name on %s', (comet, day, ra, dec, distance, magnitude) => {
    const found = cometAt(comet, new Date(`${day}T00:00:00Z`));

    expect(Math.abs(found.position[0] - ra)).toBeLessThan(0.15);
    expect(Math.abs(found.position[1] - dec)).toBeLessThan(0.1);
    expect(found.distance).toBeCloseTo(distance, 2);
    expect(found.magnitude).toBeCloseTo(magnitude, 1);
  });
});

describe('brightestComets', () => {
  it('sorts by the best brightness of the coming year, away from the Sun', () => {
    const from = new Date('2026-12-28T00:00:00Z');
    const found = brightestComets({ comets: [RANKIN, BOK, ENCKE], from });

    expect(found.map(({ comet }) => comet.name)).toEqual([BOK.name, ENCKE.name, RANKIN.name]);
    expect(found[0].peak).toEqual(from);
    expect(found[1].peakMagnitude).toBeLessThan(found[2].peakMagnitude);
  });
});
