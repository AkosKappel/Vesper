import { Body, Equator, Observer, SiderealTime } from 'astronomy-engine';
import { GroundPoint } from './ground-track';
import { Coordinates } from './night';

const RADIANS = Math.PI / 180;
const EARTH_RADIUS = 6371;

/** Between -180 and 180. */
const wrap = (longitude: number) => ((((longitude + 180) % 360) + 360) % 360) - 180;

/** Position on a map 360 wide and 180 high, with north at the top. */
export const onMap = ({ latitude, longitude }: Coordinates) => ({
  x: wrap(longitude) + 180,
  y: 90 - latitude,
});

/** Where a satellite is between two points of its track, null outside of it. */
export function groundPointAt(track: GroundPoint[], time: Date): GroundPoint | null {
  const next = track.findIndex((point) => point.time > time);
  if (next < 1) return null;
  const [from, to] = [track[next - 1], track[next]];
  const part = (time.getTime() - from.time.getTime()) / (to.time.getTime() - from.time.getTime());
  const between = (a: number, b: number) => a + (b - a) * part;
  return {
    time,
    latitude: between(from.latitude, to.latitude),
    longitude: wrap(from.longitude + wrap(to.longitude - from.longitude) * part),
    height: between(from.height, to.height),
    lit: from.lit,
  };
}

/** SVG path of a track. It starts again at the other side where it leaves the map. */
export function mapPath(track: Coordinates[]): string {
  let previous: number | null = null;
  return track
    .map((point) => {
      const { x, y } = onMap(point);
      const jump = previous === null || Math.abs(x - previous) > 180;
      previous = x;
      return `${jump ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join('');
}

/** Kilometres along the ground. */
export function distanceBetween(a: Coordinates, b: Coordinates): number {
  const cosine =
    Math.sin(a.latitude * RADIANS) * Math.sin(b.latitude * RADIANS) +
    Math.cos(a.latitude * RADIANS) *
      Math.cos(b.latitude * RADIANS) *
      Math.cos((a.longitude - b.longitude) * RADIANS);
  return Math.acos(Math.min(1, Math.max(-1, cosine))) * EARTH_RADIUS;
}

/** SVG path around the half of the world where the Sun is down. */
export function nightSide(time: Date): string {
  const { ra, dec } = Equator(Body.Sun, time, new Observer(0, 0, 0), true, true);
  const sunLongitude = wrap((ra - SiderealTime(time)) * 15);
  // The formula has no answer when the Sun is exactly over the equator.
  const tangent = Math.tan((Math.abs(dec) < 0.1 ? 0.1 : dec) * RADIANS);
  const edge = [];
  for (let longitude = -180; longitude <= 180; longitude += 4) {
    const latitude = Math.atan(-Math.cos((longitude - sunLongitude) * RADIANS) / tangent) / RADIANS;
    edge.push(`${longitude + 180} ${(90 - latitude).toFixed(1)}`);
  }
  const darkPole = dec > 0 ? 180 : 0;
  return `M0 ${darkPole}L${edge.join('L')}L360 ${darkPole}Z`;
}
