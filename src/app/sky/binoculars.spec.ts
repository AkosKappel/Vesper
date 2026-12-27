import { faintSky, jupiterMoons } from './binoculars';

const BRATISLAVA = { latitude: 48.148, longitude: 17.107 };
const SYDNEY = { latitude: -33.87, longitude: 151.21 };
const span = (start: string, end: string) => ({ start: new Date(start), end: new Date(end) });

describe('faintSky', () => {
  it('finds the hours without the Moon and what is up then', () => {
    const { moonless, milkyWay, targets } = faintSky(
      span('2026-12-27T16:40:00Z', '2026-12-28T05:00:00Z'),
      BRATISLAVA,
    );

    // The Moon rises at 19:36 UTC.
    expect(moonless?.start.toISOString()).toBe('2026-12-27T16:40:00.000Z');
    expect(moonless?.end.toISOString()).toBe('2026-12-27T19:35:00.000Z');
    expect(milkyWay).toBeNull();
    expect(targets.map(({ target }) => target)).toEqual([
      'pleiades',
      'orionNebula',
      'andromeda',
      'doubleCluster',
    ]);
  });

  it('knows the southern winter with the centre of the Milky Way overhead', () => {
    const { milkyWay, targets } = faintSky(
      span('2026-07-14T08:30:00Z', '2026-07-14T19:30:00Z'),
      SYDNEY,
    );

    expect(milkyWay!.highest.altitude).toBeGreaterThan(80);
    expect(targets.map(({ target }) => target)).toContain('omegaCentauri');
  });
});

describe('jupiterMoons', () => {
  it('agrees with JPL Horizons', () => {
    const moons = jupiterMoons(new Date('2026-12-28T02:20:00Z'));

    // Seconds of arc east of the planet (quantity 6), with its radius of 21.18 seconds.
    expect(moons.io).toBeCloseTo(-72.655 / 21.18, 1);
    expect(moons.europa).toBeCloseTo(47.652 / 21.18, 1);
    expect(moons.ganymede).toBeCloseTo(15.444 / 21.18, 1);
    expect(moons.callisto).toBeCloseTo(85.971 / 21.18, 1);
  });
});
