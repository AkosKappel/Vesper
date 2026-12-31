import { coverAt, findEclipses } from './eclipses';

const BRATISLAVA = { latitude: 48.15, longitude: 17.11 };
const LUXOR = { latitude: 25.69, longitude: 32.64 };
/** Sees the whole eclipse of 2028-12-31. */
const TOKYO = { latitude: 35.7, longitude: 139.7 };
const between = (from: string, until: string, place = BRATISLAVA) =>
  findEclipses({ from: new Date(from), until: new Date(until), place });
const secondsFrom = (time: Date, expected: string) =>
  Math.abs(time.getTime() - Date.parse(expected)) / 1000;

describe('coverAt', () => {
  // Azimuth and height of the Moon minus the Sun, and both diameters in seconds of arc, from JPL
  // Horizons for Bratislava on 2027-08-02.
  it.each([
    ['08:30', 0.587416, 47.308527, 0.199528, 1890.318, 2032.475],
    ['09:00', 0.457112, 51.306368, -0.020536, 1890.326, 2034.011],
    ['09:30', 0.247592, 54.738036, -0.224359, 1890.334, 2035.219],
  ])('puts the Moon on the Sun at %s', (time, azimuth, height, higher, sun, moon) => {
    const { x, y, radius } = coverAt('Sun', new Date(`2027-08-02T${time}:00Z`), BRATISLAVA);
    const degrees = sun / 2 / 3600;

    expect(x).toBeCloseTo((azimuth * Math.cos((height * Math.PI) / 180)) / degrees, 1);
    expect(y).toBeCloseTo(higher / degrees, 1);
    expect(radius).toBeCloseTo(moon / sun, 2);
  });

  it('touches the Moon with the shadow at the first and last moment', () => {
    const [eclipse] = between('2028-12-01', '2029-01-10', TOKYO);
    for (const time of [eclipse.start, eclipse.end]) {
      const { x, y, radius } = coverAt('Moon', time, TOKYO);
      expect(Math.hypot(x, y)).toBeCloseTo(1 + radius, 1);
    }
  });

  it('darkens the lower left side of the Moon first when it rises', () => {
    // The Moon wanders to the east, and low in the east that is down and to the left.
    const { x, y } = coverAt('Moon', new Date('2028-12-31T15:30:00Z'), BRATISLAVA);
    expect(x).toBeLessThan(0);
    expect(y).toBeLessThan(0);
  });
});

describe('findEclipses', () => {
  // The Moon: all of NASA's catalogue. The Sun: JPL Horizons, by the distance of both discs.
  it('lists what a place sees in the coming years', () => {
    const list = between('2026-12-28', '2030-01-01');

    expect(
      list.map(({ body, type, best }) => [best.toISOString().slice(0, 10), body, type]),
    ).toEqual([
      ['2027-08-02', 'Sun', 'partial'],
      ['2028-01-12', 'Moon', 'partial'],
      ['2028-07-06', 'Moon', 'partial'],
      ['2028-12-31', 'Moon', 'total'],
      ['2029-06-12', 'Sun', 'partial'],
      ['2029-06-26', 'Moon', 'total'],
      ['2029-12-20', 'Moon', 'total'],
    ]);
  });

  it('knows where the Sun disappears completely', () => {
    const [eclipse] = between('2027-07-01', '2027-09-01', LUXOR);

    expect(eclipse.type).toBe('total');
    expect(eclipse.covered).toBe(1);
    const { start, end } = eclipse.full!;
    // From JPL Horizons, by the distance of both discs.
    expect((end.getTime() - start.getTime()) / 1000).toBeGreaterThan(370);
    expect((end.getTime() - start.getTime()) / 1000).toBeLessThan(390);
  });

  // The US Naval Observatory: begins at 17:21:56.6, sunset at 18:11, 87.2% covered.
  it('ends with the sunset', () => {
    const [eclipse] = between('2026-08-01', '2026-09-01');

    expect(secondsFrom(eclipse.start, '2026-08-12T17:21:57Z')).toBeLessThan(15);
    expect(secondsFrom(eclipse.end, '2026-08-12T18:11:00Z')).toBeLessThan(90);
    expect([eclipse.rises, eclipse.sets]).toEqual([false, true]);
    expect(eclipse.covered).toBeCloseTo(0.872, 1);
  });

  // NASA: greatest at 16:53:15 dynamical time, partial for 3 h 29 min and total for 1 h 11 min.
  it('knows the hours of a lunar eclipse', () => {
    const [eclipse] = between('2028-12-01', '2029-01-10', TOKYO);

    expect(secondsFrom(eclipse.best, '2028-12-31T16:52:04Z')).toBeLessThan(30);
    const minutes = ({ start, end }: { start: Date; end: Date }) => (+end - +start) / 60_000;
    expect(Math.abs(minutes(eclipse) - 209)).toBeLessThan(2);
    expect(Math.abs(minutes(eclipse.full!) - 71)).toBeLessThan(2);
  });

  it('keeps an eclipse until it is over', () => {
    expect(between('2027-08-02T09:50:00Z', '2027-09-01')).toHaveLength(1);
    expect(between('2027-08-02T11:00:00Z', '2027-09-01')).toHaveLength(0);
  });
});
