import { EN } from '../language/en';
import { across, compass, pointAt, trackPath } from './panorama';

describe('panorama', () => {
  it('puts west on the right when facing south', () => {
    expect(across(180, 180)).toBe(50);
    expect(across(270, 180)).toBeGreaterThan(50);
    expect(across(90, 180)).toBeLessThan(50);
  });

  it('continues across north', () => {
    expect(across(10, 350)).toBeCloseTo(50 + (20 / 220) * 100);
    expect(across(350, 10)).toBeCloseTo(50 - (20 / 220) * 100);
  });

  it('draws the horizon at the lower edge', () => {
    const time = new Date(0);

    expect(
      trackPath(
        [
          { time, azimuth: 180, altitude: 0 },
          { time, azimuth: 180, altitude: 90 },
        ],
        180,
      ),
    ).toBe('M50.00 90.00L50.00 0.00');
  });

  it('shows only the compass points in view', () => {
    expect(compass(180, EN.compass).map(({ label }) => label)).toEqual(['E', 'SE', 'S', 'SW', 'W']);
  });

  it('follows a satellite between two points, across north', () => {
    const at = (seconds: number) => new Date(1_800_000_000_000 + seconds * 1000);
    const track = [
      { time: at(0), azimuth: 350, altitude: 20 },
      { time: at(10), azimuth: 10, altitude: 40 },
    ];

    expect(pointAt(track, at(5))).toEqual({ time: at(5), azimuth: 0, altitude: 30 });
    expect(pointAt(track, at(0))?.altitude).toBe(20);
    expect(pointAt(track, at(-1))).toBeNull();
    expect(pointAt(track, at(11))).toBeNull();
  });
});
