import { nightAt } from './night';
import { entersShadow, leavesShadow } from './pass';
import { findPasses } from './passes';
import { Satellite } from './satellite';

const BRATISLAVA = { latitude: 48.148, longitude: 17.107 };

const ISS: Satellite = {
  OBJECT_NAME: 'ISS (ZARYA)',
  OBJECT_ID: '1998-067A',
  EPOCH: '2026-12-26T16:04:20.616384',
  MEAN_MOTION: 15.50007816,
  ECCENTRICITY: 0.0006566,
  INCLINATION: 51.6322,
  RA_OF_ASC_NODE: 67.3895,
  ARG_OF_PERICENTER: 170.3643,
  MEAN_ANOMALY: 189.7473,
  NORAD_CAT_ID: 25544,
  BSTAR: 0.00010664,
  MEAN_MOTION_DOT: 0.00005637,
  MEAN_MOTION_DDOT: 0,
};

const evening = new Date('2026-12-27T18:00:00Z');

function passesTonight(satellites: Satellite[]) {
  const night = nightAt(evening, BRATISLAVA);
  if (!('dark' in night) || !night.dark) throw new Error('It is dark in December');
  return findPasses({ satellites, place: BRATISLAVA, dark: night.dark });
}

/** Seconds between a moment and the expected one. */
const secondsFrom = (time: Date, expected: string) =>
  Math.abs(time.getTime() - Date.parse(expected)) / 1000;

// Expected values from JPL Horizons, 2026-12-27: direction and height for this place, and the
// moment of leaving the shadow from its positions of the Sun and the station.
describe('findPasses', () => {
  const [first, second, ...rest] = passesTonight([ISS]);

  it('finds the two passes in sunlight and leaves out the four in shadow', () => {
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expect(rest).toEqual([]);
  });

  it('agrees with Horizons on a pass that begins in the shadow', () => {
    expect(secondsFrom(first.start.time, '2026-12-28T04:08:24Z')).toBeLessThan(5);
    expect(leavesShadow(first)).toBe(true);
    expect(secondsFrom(first.end.time, '2026-12-28T04:10:34Z')).toBeLessThan(5);
    expect(first.end.azimuth).toBeCloseTo(108.2, 0);
    expect(entersShadow(first)).toBe(false);
  });

  it('agrees with Horizons on the highest point', () => {
    expect(secondsFrom(second.highest.time, '2026-12-28T05:43:40Z')).toBeLessThan(10);
    expect(second.highest.altitude).toBeCloseTo(23.29, 0);
    expect(Math.abs(second.highest.azimuth - 219.96)).toBeLessThan(2);
    expect(secondsFrom(second.end.time, '2026-12-28T05:46:25Z')).toBeLessThan(5);
  });

  it('skips an orbit that cannot be calculated', () => {
    expect(passesTonight([{ ...ISS, MEAN_MOTION: 0 }])).toEqual([]);
  });
});
