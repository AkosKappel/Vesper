import { findCrossings } from './crossings';
import { Satellite } from './satellite';

const ISS: Satellite = {
  OBJECT_NAME: 'ISS (ZARYA)',
  OBJECT_ID: '1998-067A',
  EPOCH: '2026-12-30T20:38:54.877632',
  MEAN_MOTION: 15.50071502,
  ECCENTRICITY: 0.00063807,
  INCLINATION: 51.6327,
  RA_OF_ASC_NODE: 46.6228,
  ARG_OF_PERICENTER: 185.8291,
  MEAN_ANOMALY: 174.2624,
  NORAD_CAT_ID: 25544,
  BSTAR: 0.00017272964,
  MEAN_MOTION_DOT: 0.00009442,
  MEAN_MOTION_DDOT: 0,
};
const SYDNEY = { latitude: -33.87, longitude: 151.21 };
const day = (start: string) => ({
  start: new Date(`${start}T12:00:00Z`),
  end: new Date(Date.parse(`${start}T12:00:00Z`) + 86_400_000),
});

// The expected heights and directions are from JPL Horizons, 2026-12-31, for the spots found here.
describe('findCrossings', () => {
  const [crossing, ...rest] = findCrossings({
    satellite: ISS,
    place: SYDNEY,
    ...day('2026-12-31'),
  });

  it('finds the spot on the ground from which the station crosses the Sun', () => {
    expect(rest).toEqual([]);
    expect(crossing.body).toBe('Sun');
    expect(Math.abs(+crossing.time - Date.parse('2026-12-31T23:55:00Z'))).toBeLessThan(1000);
    expect(crossing.altitude).toBeCloseTo(60.72, 1);
    expect(crossing.direction).toBeCloseTo(76.13, 1);
    expect(crossing.distance).toBeCloseTo(28.6, 0);
    expect(crossing.day).toBe(true);
  });

  it('knows that it misses the Sun as seen from the place, but not from the spot', () => {
    expect(crossing.secondsHere).toBe(0);
    const [there] = findCrossings({
      satellite: ISS,
      place: crossing.spot,
      ...day('2026-12-31'),
    });
    expect(there.distance).toBeLessThan(0.1);
    expect(there.secondsHere).toBeCloseTo(there.seconds, 2);
    // Half a degree, at 7.4 km a second and 481 km away.
    expect(there.seconds).toBeGreaterThan(0.5);
    expect(there.seconds).toBeLessThan(0.8);
  });

  it('tells a star in front of the Moon from a dark shape', () => {
    const place = { latitude: 48.15, longitude: 17.11 };
    const [dark, lit] = findCrossings({
      satellite: ISS,
      place,
      start: new Date('2027-01-12T12:00:00Z'),
      end: new Date('2027-01-14T00:00:00Z'),
    });
    expect([dark.body, dark.lit, dark.day]).toEqual(['Moon', false, false]);
    expect([lit.body, lit.lit, lit.day]).toEqual(['Moon', true, false]);
    expect(lit.altitude).toBeCloseTo(33.6, 1);
    expect(lit.direction).toBeCloseTo(226.11, 1);
  });

  it('skips an orbit that cannot be calculated', () => {
    const satellite = { ...ISS, MEAN_MOTION: 0 };
    expect(findCrossings({ satellite, place: SYDNEY, ...day('2026-12-31') })).toEqual([]);
  });
});
