import { moonDay, moonLook, moonView, nextPhases, sunHeight } from './moon';
import { gainedDaylight, nextSeason, sunDay } from './sun';

const BRATISLAVA = { latitude: 48.148, longitude: 17.107 };
const LONGYEARBYEN = { latitude: 78.22, longitude: 15.65 };
const NOW = new Date('2026-12-27T18:00:00Z');
const minutes = (a: Date | null, b: string) => Math.abs(a!.getTime() - Date.parse(b)) / 60_000;

describe('sunDay', () => {
  it('knows a winter day in Bratislava', () => {
    const day = sunDay(NOW, BRATISLAVA);

    expect(minutes(day.daylight.start, '2026-12-27T06:43:00Z')).toBeLessThan(3);
    expect(minutes(day.daylight.end, '2026-12-27T15:03:00Z')).toBeLessThan(3);
    // 90 - 48.15 - 23.3 degrees.
    expect(day.noonAltitude).toBeCloseTo(18.5, 0);
    expect(gainedDaylight(day, BRATISLAVA) / 1000).toBeGreaterThan(10);
    expect(day.blue.evening.start).toEqual(day.golden.evening.end);
    expect(day.golden.evening.start!.getTime()).toBeLessThan(day.daylight.end!.getTime());
  });

  it('knows days without a sunrise and without a sunset', () => {
    const winter = sunDay(NOW, LONGYEARBYEN);
    expect([winter.length, winter.daylight.start, winter.daylight.end]).toEqual([0, null, null]);

    const summer = sunDay(new Date('2026-06-21T12:00:00Z'), LONGYEARBYEN);
    expect(summer.length).toBe(86_400_000);
  });
});

describe('nextSeason', () => {
  it('finds the next one, also in the next year', () => {
    const { season, time } = nextSeason(NOW);

    expect(season).toBe('march');
    expect(minutes(time, '2027-03-20T20:25:00Z')).toBeLessThan(2);
  });
});

describe('moonDay', () => {
  it('knows when the Moon is up', () => {
    const { rise, highest, set, phase } = moonDay(new Date('2026-12-28T02:00:00Z'), BRATISLAVA);

    expect(minutes(rise, '2026-12-27T19:36:00Z')).toBeLessThan(3);
    expect(rise!.getTime()).toBeLessThan(highest.getTime());
    expect(highest.getTime()).toBeLessThan(set!.getTime());
    expect(phase).toBe(5);
  });

  it('knows the distance at the closest and the farthest', () => {
    const distances = Array.from({ length: 60 }, (_, day) =>
      moonLook(new Date(NOW.getTime() + day * 86_400_000)),
    ).map(({ distance }) => distance);

    expect(Math.min(...distances)).toBeGreaterThan(356_000);
    expect(Math.min(...distances)).toBeLessThan(371_000);
    expect(Math.max(...distances)).toBeLessThan(407_000);
  });

  it('lists the next four phases in order', () => {
    const phases = nextPhases(NOW);

    expect(phases.map(({ phase }) => phase)).toEqual([6, 0, 2, 4]);
    // Last quarter on 30 December 2026.
    expect(minutes(phases[0].time, '2026-12-30T19:00:00Z')).toBeLessThan(60);
  });
});

describe('moonView', () => {
  const near = (place: typeof BRATISLAVA, time: string) => moonView(new Date(time), place);

  it('always shows the same side', () => {
    for (let day = 0; day < 28; day += 3) {
      const time = new Date(NOW.getTime() + day * 86_400_000);
      const { latitude, longitude } = moonView(time, BRATISLAVA).toMap(0, 0, 1);
      // The Moon sways by up to 8 degrees, seen from the middle of the Earth.
      expect(Math.abs(latitude)).toBeLessThan(9);
      expect(Math.abs(longitude)).toBeLessThan(9);
    }
  });

  it('puts a place on the disc and finds it there again', () => {
    const view = moonView(NOW, BRATISLAVA);
    const tycho = { latitude: -43.3, longitude: -11.2 };
    const [x, y, z] = view.toDisc(tycho);

    expect(Math.hypot(x, y, z)).toBeCloseTo(1, 6);
    expect(z).toBeGreaterThan(0.5);
    const back = view.toMap(x, y, z);
    expect(back.latitude).toBeCloseTo(tycho.latitude, 6);
    expect(back.longitude).toBeCloseTo(tycho.longitude, 6);
  });

  it('knows how high the Sun stands there', () => {
    // A waning Moon: the west of its near side still has day, the east already night.
    const view = moonView(NOW, BRATISLAVA);
    const height = (longitude: number) =>
      sunHeight(view.toDisc({ latitude: 0, longitude }), view.light);
    expect(height(-60)).toBeGreaterThan(40);
    expect(height(60)).toBeLessThan(0);
  });

  it('is lit from the front when full and turned upside down in the south', () => {
    const FULL = '2026-12-24T01:30:00Z';
    expect(near(BRATISLAVA, FULL).light[2]).toBeGreaterThan(0.98);

    const north = moonView(moonDay(NOW, BRATISLAVA).highest, BRATISLAVA);
    const sydney = { latitude: -33.87, longitude: 151.21 };
    const south = moonView(moonDay(NOW, sydney).highest, sydney);
    expect(north.toMap(0, 0.9, 0.43).latitude).toBeGreaterThan(30);
    expect(south.toMap(0, 0.9, 0.43).latitude).toBeLessThan(-30);
    // A waning Moon is lit on the left in the north and on the right in the south.
    expect(north.light[0]).toBeLessThan(0);
    expect(south.light[0]).toBeGreaterThan(0);
  });
});
