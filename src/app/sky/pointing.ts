import { turn } from './panorama';
import { SkyPoint } from './pass';

export type Aim = Pick<SkyPoint, 'azimuth' | 'altitude'>;

/** Turned from north, tipped forwards and tilted sideways, in degrees. */
export interface Orientation {
  alpha: number;
  beta: number;
  gamma: number;
}

const RADIANS = Math.PI / 180;
const CLOSE = 8;

/** Where the camera on the back of a phone points, by the rotations of the W3C specification. */
export function cameraAim({ alpha, beta, gamma }: Orientation): Aim {
  const [a, b, c] = [alpha * RADIANS, beta * RADIANS, gamma * RADIANS];
  const east = -(Math.cos(a) * Math.sin(c) + Math.sin(a) * Math.sin(b) * Math.cos(c));
  const north = -(Math.sin(a) * Math.sin(c) - Math.cos(a) * Math.sin(b) * Math.cos(c));
  const up = -(Math.cos(b) * Math.cos(c));
  return {
    azimuth: (Math.atan2(east, north) / RADIANS + 360) % 360,
    altitude: Math.asin(Math.min(1, Math.max(-1, up))) / RADIANS,
  };
}

/** The next movement on the way to a point in the sky: first sideways, then up or down. */
export function guide(aim: Aim, target: Aim): 'left' | 'right' | 'up' | 'down' | 'there' {
  const climb = target.altitude - aim.altitude;
  // Near the zenith a wide turn is a small step across the sky.
  const sideways = turn(aim.azimuth, target.azimuth) * Math.cos(target.altitude * RADIANS);
  if (Math.abs(sideways) > CLOSE) return sideways > 0 ? 'right' : 'left';
  if (Math.abs(climb) > CLOSE) return climb > 0 ? 'up' : 'down';
  return 'there';
}
