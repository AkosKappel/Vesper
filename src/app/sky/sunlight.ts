import { Body, GeoVector, RotationAxis } from 'astronomy-engine';
import type { Coordinates } from './night';

const RADIANS = Math.PI / 180;

/**
 * The place on a world that has the Sun straight above it, for lighting a globe. For the Earth it is
 * up to a degree off, because the library turns it with a simple formula: `nightSide` is exact.
 */
export function underTheSun(world: 'Moon' | 'Mars' | 'Earth', time: Date): Coordinates {
  const body = Body[world];
  const { ra, spin, north } = RotationAxis(body, time);
  // From the world to the Sun, seen from the middle of the Earth.
  const sun = GeoVector(Body.Sun, time, false);
  const here = GeoVector(body, time, false);
  const [x, y, z] = [sun.x - here.x, sun.y - here.y, sun.z - here.z];

  // Longitudes are counted from the point where the equator of the world rises through ours.
  const [nodeX, nodeY] = [-Math.sin(ra * 15 * RADIANS), Math.cos(ra * 15 * RADIANS)];
  const alongNode = x * nodeX + y * nodeY;
  const ahead =
    x * (-north.z * nodeY) + y * (north.z * nodeX) + z * (north.x * nodeY - north.y * nodeX);
  const upward = x * north.x + y * north.y + z * north.z;
  const longitude = Math.atan2(ahead, alongNode) / RADIANS - spin;
  return {
    latitude: Math.asin(upward / Math.hypot(x, y, z)) / RADIANS,
    longitude: ((((longitude + 180) % 360) + 360) % 360) - 180,
  };
}
