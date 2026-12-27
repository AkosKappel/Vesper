import { Body, GeoVector, RotationAxis } from 'astronomy-engine';

const RADIANS = Math.PI / 180;
const DAY = 86_400_000;
/** Degrees a day that spots move to the right, as seen from the Earth. */
const TURN = 13.2;
/** Close to the edge a spot is too flat to be seen. */
const EDGE = 0.12;

/** From this strength on, a flare can disturb radio and send polar lights far from the poles. */
export const STRONG = 5e-5;

interface Spot {
  latitude: number;
  longitude: number;
  time: Date;
}

/**
 * Where a spot stands on the disc of the Sun with north at the top: from -1 to 1 to the right and
 * up. Null when it has turned out of sight.
 */
export function onSunDisc({ latitude, longitude, time }: Spot, now: Date) {
  const east = (longitude - (TURN * (now.getTime() - time.getTime())) / DAY) * RADIANS;
  const north = latitude * RADIANS;
  const tilt = tiltOfSun(now);
  const facing =
    Math.sin(north) * Math.sin(tilt) + Math.cos(north) * Math.cos(tilt) * Math.cos(east);
  if (Math.abs(east) > Math.PI / 2 || facing < EDGE) return null;
  return {
    x: -Math.sin(east) * Math.cos(north),
    y: Math.sin(north) * Math.cos(tilt) - Math.cos(north) * Math.sin(tilt) * Math.cos(east),
  };
}

/** How far the north pole of the Sun leans towards us: up to 7 degrees over the year. */
function tiltOfSun(time: Date): number {
  const { north } = RotationAxis(Body.Sun, time);
  const sun = GeoVector(Body.Sun, time, false);
  return Math.asin(-(north.x * sun.x + north.y * sun.y + north.z * sun.z) / sun.Length());
}

/** How many times the disc of the Earth would fit into an area given in millionths. */
export const earthsIn = (area: number) => area / 42;
