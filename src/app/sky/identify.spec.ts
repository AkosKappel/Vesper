import { testPass } from '../testing';
import { flightDirection, matchLights, matchPasses, Observation } from './identify';

const BRATISLAVA = { latitude: 48.148, longitude: 17.107 };

/** Of the test pass: west at 16:42, high in the south at 16:45, east at 16:48. */
const seen = (changes: Partial<Observation> & { at?: string } = {}): Observation => {
  const { at = '2026-12-27T16:45:00Z', ...rest } = changes;
  return { time: new Date(at), azimuth: null, altitude: null, heading: null, ...rest };
};

const FAINT = { satellite: 694, name: 'ATLAS CENTAUR 2' };
const TRAIN = { satellite: 70000, name: 'STARLINK-1', train: 22 };

describe('matchPasses', () => {
  const station = testPass();

  it('recognizes the space station from the time alone', () => {
    expect(matchPasses([station], seen(), BRATISLAVA)).toEqual([{ what: station, likely: true }]);
  });

  it.each([
    ['a clock that is a few minutes off', { at: '2026-12-27T16:51:00Z' }, 1],
    ['another time', { at: '2026-12-27T17:05:00Z' }, 0],
    ['the direction in which it was high', { azimuth: 180, altitude: 62 }, 1],
    ['the direction in which it began', { azimuth: 270, altitude: 15 }, 1],
    ['the opposite side of the sky', { azimuth: 0, altitude: 15 }, 0],
    ['the way it flew', { heading: 90 }, 1],
    ['the opposite way', { heading: 270 }, 0],
  ])('compares %s', (_name, changes, count) => {
    expect(matchPasses([station], seen(changes), BRATISLAVA)).toHaveLength(count);
  });

  it('puts bright ones first and is never sure about faint ones', () => {
    const faint = testPass(FAINT);

    expect(matchPasses([faint, station], seen(), BRATISLAVA)).toEqual([
      { what: station, likely: true },
      { what: faint, likely: false },
    ]);
  });

  it('prefers a faint one that fits better', () => {
    const faint = testPass(FAINT);
    const later = testPass({ at: '2026-12-27T16:53:00Z' });

    expect(matchPasses([later, faint], seen(), BRATISLAVA)[0].what).toBe(faint);
  });

  it('gives a train more time to fly by', () => {
    const at = '2026-12-27T17:00:00Z';

    expect(matchPasses([station], seen({ at }), BRATISLAVA)).toEqual([]);
    expect(matchPasses([testPass(TRAIN)], seen({ at }), BRATISLAVA)).toHaveLength(1);
  });

  it('knows what the twilight hides', () => {
    // The Sun is 4.8 degrees below the horizon, and on the day 1 degree above it.
    const twilight = '2026-12-27T15:32:00Z';
    const day = '2026-12-27T14:50:00Z';
    const both = (at: string) => [testPass({ at }), testPass({ ...FAINT, at })];

    expect(matchPasses(both(twilight), seen({ at: twilight }), BRATISLAVA)).toHaveLength(1);
    expect(matchPasses(both(day), seen({ at: day }), BRATISLAVA)).toEqual([]);
  });
});

describe('flightDirection', () => {
  const at = (azimuth: number) => ({ time: new Date(0), azimuth, altitude: 10 });

  it.each([
    ['across the sky', 270, 90, 90],
    ['low in the north', 315, 45, 90],
    ['low in the south', 225, 135, 90],
    ['to the north', 180, 0, 0],
  ])('follows a flight %s', (_name, start, end, expected) => {
    const difference = Math.abs(flightDirection({ start: at(start), end: at(end) }) - expected);
    expect(Math.min(difference, 360 - difference)).toBeLessThan(0.01);
  });
});

describe('matchLights', () => {
  // Sirius stands in the south-east (147 degrees), 19 degrees high.
  const night = '2026-12-27T21:00:00Z';
  const names = (observation: Observation) =>
    matchLights(observation, BRATISLAVA).map(({ what }) => what.name);

  it('recognizes a bright star by its direction', () => {
    const [first] = matchLights(seen({ at: night, azimuth: 135, altitude: 15 }), BRATISLAVA);

    expect(first).toMatchObject({ what: { name: 'Sirius', kind: 'star' }, likely: true });
  });

  it('is not sure without a direction, and names the brightest first', () => {
    const matches = matchLights(seen({ at: night }), BRATISLAVA);

    expect(matches[0].what.magnitude).toBeLessThan(-1);
    expect(matches.every(({ likely }) => !likely)).toBe(true);
    expect(matches.map(({ what }) => what.name)).not.toContain('Moon');
  });

  it('knows only Venus by day', () => {
    expect(names(seen({ at: '2026-12-27T12:00:00Z' }))).toEqual(['Venus']);
  });
});
