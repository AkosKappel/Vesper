import { SkyPoint } from './pass';

/** Degrees of the horizon that are shown. A pass covers at most about half of the circle. */
export const FIELD_OF_VIEW = 220;

/** Difference between two directions, from -180 to 180. */
export function turn(from: number, to: number): number {
  return ((((to - from) % 360) + 540) % 360) - 180;
}

/** Position from the left edge in percent, for someone who faces `facing`. */
export function across(azimuth: number, facing: number): number {
  return 50 + (turn(facing, azimuth) / FIELD_OF_VIEW) * 100;
}

/** Where a satellite is at a moment, or null outside its pass. */
export function pointAt(track: SkyPoint[], time: Date): SkyPoint | null {
  const next = track.findIndex((point) => point.time >= time);
  if (next < 0 || (next === 0 && track[0].time > time)) return null;
  const to = track[next];
  const from = track[Math.max(0, next - 1)];
  const length = to.time.getTime() - from.time.getTime();
  const part = length ? (time.getTime() - from.time.getTime()) / length : 0;
  return {
    time,
    azimuth: (from.azimuth + turn(from.azimuth, to.azimuth) * part + 360) % 360,
    altitude: from.altitude + (to.altitude - from.altitude) * part,
  };
}

/** SVG path in a box of 100 by 90, where the lower edge is the horizon. */
export function trackPath(track: SkyPoint[], facing: number): string {
  return track
    .map(({ azimuth, altitude }, index) => {
      const x = across(azimuth, facing).toFixed(2);
      return `${index ? 'L' : 'M'}${x} ${(90 - altitude).toFixed(2)}`;
    })
    .join('');
}

/** The compass points that are in view, with their position in percent. */
export function compass(facing: number, labels: string[]): { label: string; x: number }[] {
  return labels
    .map((label, index) => ({ label, x: across(index * 45, facing) }))
    .filter(({ x }) => x > 3 && x < 97);
}
