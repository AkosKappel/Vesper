import { Observer, Rotation_EQJ_HOR } from 'astronomy-engine';
import { Coordinates } from './night';
import { SkyPoint } from './pass';

const RADIANS = Math.PI / 180;

/** Direction of length 1: to the east, to the north and up. */
export type Vector = readonly [east: number, north: number, up: number];
export type Direction = Pick<SkyPoint, 'azimuth' | 'altitude'>;

/** Where someone looks, and how much of the sky fits on the longer side of the picture. */
export interface View extends Direction {
  field: number;
}
export interface Size {
  width: number;
  height: number;
}
export interface Point {
  x: number;
  y: number;
}

export function toVector({ azimuth, altitude }: Direction): Vector {
  const [a, h] = [azimuth * RADIANS, altitude * RADIANS];
  return [Math.sin(a) * Math.cos(h), Math.cos(a) * Math.cos(h), Math.sin(h)];
}

export function toDirection([east, north, up]: Vector): Direction {
  return {
    azimuth: (Math.atan2(east, north) / RADIANS + 360) % 360,
    altitude: Math.asin(Math.min(1, Math.max(-1, up))) / RADIANS,
  };
}

/** Turns positions of the star catalogue into directions at a place. Fast enough for all stars. */
export function skyAt(time: Date, place: Coordinates): (ra: number, dec: number) => Vector {
  const { rot } = Rotation_EQJ_HOR(time, new Observer(place.latitude, place.longitude, 0));
  return (ra, dec) => {
    const [a, d] = [ra * RADIANS, dec * RADIANS];
    const from = [Math.cos(a) * Math.cos(d), Math.sin(a) * Math.cos(d), Math.sin(d)];
    const along = (axis: number) =>
      rot[0][axis] * from[0] + rot[1][axis] * from[1] + rot[2][axis] * from[2];
    // The library's axes point north, west and up.
    return [-along(1), along(0), along(2)];
  };
}

/** Pixels for one radian in the middle of the picture. */
export const scaleOf = ({ field }: View, { width, height }: Size) =>
  Math.max(width, height) / 4 / Math.tan((field / 4) * RADIANS);

/**
 * Stereographic projection, which keeps the shapes of constellations. Null for what is far behind
 * the back.
 */
export function projection(view: View, size: Size): (vector: Vector) => Point | null {
  const [a, h] = [view.azimuth * RADIANS, view.altitude * RADIANS];
  const scale = scaleOf(view, size);
  const forward = toVector(view);
  const right = [Math.cos(a), -Math.sin(a), 0];
  const above = [-Math.sin(a) * Math.sin(h), -Math.cos(a) * Math.sin(h), Math.cos(h)];
  const dot = (one: readonly number[], two: readonly number[]) =>
    one[0] * two[0] + one[1] * two[1] + one[2] * two[2];
  return (vector) => {
    const depth = dot(vector, forward);
    if (depth < -0.5) return null;
    const factor = (2 / (1 + depth)) * scale;
    return {
      x: size.width / 2 + dot(vector, right) * factor,
      y: size.height / 2 - dot(vector, above) * factor,
    };
  };
}

/** The horizon is a circle in this projection, with the sky inside. Only for views above it. */
export function horizonCircle(view: View, size: Size): Point & { radius: number } {
  const h = view.altitude * RADIANS;
  const scale = scaleOf(view, size);
  return {
    x: size.width / 2,
    y: size.height / 2 - (2 / Math.tan(h)) * scale,
    radius: (2 / Math.sin(h)) * scale,
  };
}

export const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (vector: Vector): Vector => {
  const length = Math.sqrt(dot(vector, vector));
  return [vector[0] / length, vector[1] / length, vector[2] / length];
};
