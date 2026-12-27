import { PassForecast } from './sky/pass';

/** A pass from west to east for tests. Heights of 10 degrees mean the horizon, more the shadow. */
export function testPass(
  changes: Partial<PassForecast> & { at?: string; from?: number; top?: number; to?: number } = {},
): PassForecast {
  const { at = '2026-12-27T16:42:00Z', from = 10, top = 64, to = 10, ...rest } = changes;
  const start = Date.parse(at);
  const track = [
    { time: new Date(start), azimuth: 270, altitude: from },
    { time: new Date(start + 180_000), azimuth: 180, altitude: top },
    { time: new Date(start + 360_000), azimuth: 90, altitude: to },
  ];
  return {
    id: `25544-${start / 60_000}`,
    satellite: 25544,
    name: 'ISS (ZARYA)',
    start: track[0],
    highest: track[1],
    end: track[2],
    track,
    sunAltitude: -12,
    cloudCover: 0,
    ...rest,
  };
}
