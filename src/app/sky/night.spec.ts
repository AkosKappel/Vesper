import { Night, nightAt } from './night';

const BRATISLAVA = { latitude: 48.148, longitude: 17.107 };
const LONGYEARBYEN = { latitude: 78.22, longitude: 15.65 };

const near = (time: Date | undefined, expected: string) =>
  expect(Math.abs((time?.getTime() ?? 0) - Date.parse(expected))).toBeLessThan(90_000);

describe('nightAt', () => {
  // Expected values from JPL Horizons, 2026-12-27.
  it.each([
    ['by day', '2026-12-27T12:00:00Z'],
    ['in the evening', '2026-12-27T18:00:00Z'],
    ['after midnight', '2026-12-28T03:00:00Z'],
  ])('is the same night %s', (_name, now) => {
    const night = nightAt(new Date(now), BRATISLAVA) as Night;

    near(night.start, '2026-12-27T15:03:40Z');
    near(night.dark?.start, '2026-12-27T15:40:15Z');
    near(night.dark?.end, '2026-12-28T06:05:10Z');
    near(night.end, '2026-12-28T06:41:35Z');
  });

  it('says when the Sun sets again in the polar summer', () => {
    const night = nightAt(new Date('2026-06-21T12:00:00Z'), LONGYEARBYEN);

    expect('next' in night && night.next?.toISOString().slice(0, 7)).toBe('2026-08');
  });

  it('runs from noon to noon in the polar night', () => {
    const night = nightAt(new Date('2026-12-21T20:00:00Z'), LONGYEARBYEN) as Night;

    near(night.start, '2026-12-21T10:55:30Z');
    expect(night.end.getTime() - night.start.getTime()).toBe(86_400_000);
    expect(night.dark).toEqual({ start: night.start, end: night.end });
  });

  it('knows bright summer nights', () => {
    const helsinki = { latitude: 62.5, longitude: 25 };

    expect((nightAt(new Date('2026-06-21T12:00:00Z'), helsinki) as Night).dark).toBeNull();
  });

  it('works on the southern hemisphere, across the date line', () => {
    const auckland = { latitude: -36.85, longitude: 174.76 };
    const night = nightAt(new Date('2026-12-27T01:00:00Z'), auckland) as Night;

    expect(night.start.toISOString().slice(0, 13)).toBe('2026-12-27T07');
    expect(night.end.toISOString().slice(0, 13)).toBe('2026-12-27T17');
  });
});
