import satellites from '../../../e2e/satellites.json';
import { groundTrack } from './ground-track';
import { distanceBetween, groundPointAt, mapPath, nightSide } from './world';

const BRATISLAVA = { latitude: 48.15, longitude: 17.11 };

describe('ground track', () => {
  const station = satellites.satellites.find(({ NORAD_CAT_ID }) => NORAD_CAT_ID === 25544)!;
  const track = groundTrack({
    satellite: station,
    from: new Date('2026-12-28T04:00:00Z'),
    minutes: 20,
  });

  it('puts the space station near Bratislava during its pass', () => {
    // Highest over the eastern horizon at 05:08 local time, about 40 degrees up.
    const point = groundPointAt(track, new Date('2026-12-28T04:08:20Z'))!;

    expect(distanceBetween(point, BRATISLAVA)).toBeLessThan(700);
    expect(point.height).toBeGreaterThan(400);
    expect(point.height).toBeLessThan(440);
  });

  it('knows nothing outside of the track', () => {
    expect(groundPointAt(track, new Date('2026-12-28T03:59:00Z'))).toBeNull();
    expect(groundPointAt(track, new Date('2026-12-28T05:00:00Z'))).toBeNull();
  });
});

describe('world map', () => {
  it('measures distances along the ground', () => {
    const london = { latitude: 51.51, longitude: -0.13 };

    expect(distanceBetween(BRATISLAVA, london)).toBeCloseTo(1290, -2);
  });

  it('continues on the other side of the map', () => {
    const track = [
      { latitude: 0, longitude: 179 },
      { latitude: 1, longitude: -179 },
    ];

    expect(mapPath(track)).toBe('M359.0 90.0M1.0 89.0');
  });

  it('keeps the north dark in December and the south in June', () => {
    expect(nightSide(new Date('2026-12-21T12:00:00Z'))).toMatch(/^M0 0L/);
    expect(nightSide(new Date('2026-06-21T12:00:00Z'))).toMatch(/^M0 180L/);
  });

  it('has night at the date line when it is noon in Greenwich', () => {
    // In December the edge lies far in the south at midnight and far in the north at noon.
    const edge = nightSide(new Date('2026-12-21T12:00:00Z')).split('L').slice(1, -1);
    const y = (index: number) => Number(edge[index].split(' ')[1]);

    expect(y(0)).toBeGreaterThan(150);
    expect(y(45)).toBeLessThan(30);
  });
});
