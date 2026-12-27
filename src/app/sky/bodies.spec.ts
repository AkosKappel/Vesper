import { moonDuring, planetsDuring } from './bodies';
import { Night, nightAt } from './night';

const BRATISLAVA = { latitude: 48.148, longitude: 17.107 };
const night = nightAt(new Date('2026-12-27T18:00:00Z'), BRATISLAVA) as Night;

const minutesFrom = (time: Date | null, expected: string) =>
  Math.abs((time?.getTime() ?? 0) - Date.parse(expected)) / 60_000;

// Expected values from JPL Horizons in steps of 5 minutes, 2026-12-27.
describe('planetsDuring', () => {
  const planets = planetsDuring(night.dark!, BRATISLAVA);

  it('lists the visible planets, brightest first, without Mercury below the horizon', () => {
    expect(planets.map(({ planet }) => planet)).toEqual(['Venus', 'Jupiter', 'Mars', 'Saturn']);
  });

  it.each([
    ['Venus', '03:55', '06:05', '06:05', 155.3, 24.1, -4.6],
    ['Jupiter', '20:25', '06:05', '02:20', 179.1, 55.3, -2.4],
    ['Mars', '21:30', '06:05', '03:15', 180.6, 52.8, 0],
    ['Saturn', '15:40', '22:00', '17:00', 179.7, 42.8, 0.7],
  ])('agrees with Horizons on %s', (name, start, end, best, azimuth, altitude, magnitude) => {
    const planet = planets.find((item) => item.planet === name)!;
    const at = (time: string) => `2026-12-${time < '12' ? 28 : 27}T${time}:00Z`;

    expect(minutesFrom(planet.start, at(start))).toBeLessThan(8);
    expect(minutesFrom(planet.end, at(end))).toBeLessThan(8);
    expect(minutesFrom(planet.highest.time, at(best))).toBeLessThan(15);
    expect(Math.abs(planet.highest.azimuth - azimuth)).toBeLessThan(4);
    expect(planet.highest.altitude).toBeCloseTo(altitude, 0);
    expect(Math.abs(planet.magnitude - magnitude)).toBeLessThan(0.15);
  });
});

describe('moonDuring', () => {
  it('agrees with Horizons on rising, height and the lit part', () => {
    const moon = moonDuring(night, BRATISLAVA);

    expect(minutesFrom(moon.rise, '2026-12-27T19:38:00Z')).toBeLessThan(5);
    expect(moon.set).toBeNull();
    expect(moon.showing?.highest.altitude).toBeCloseTo(50.8, 0);
    expect(Math.abs(moon.lit - 0.777)).toBeLessThan(0.02);
    expect(moon.phase).toBe(5);
  });
});
