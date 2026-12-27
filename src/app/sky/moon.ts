import {
  Body,
  Equator,
  GeoMoon,
  Horizon,
  Illumination,
  KM_PER_AU,
  MoonPhase,
  NextMoonQuarter,
  Observer,
  RotationAxis,
  SearchHourAngle,
  SearchMoonQuarter,
  SearchRiseSet,
} from 'astronomy-engine';
import { positionOf } from './bodies';
import { skyAt, toVector, Vector } from './dome';
import { Coordinates } from './night';

const HALF_DAY = 43_200_000;
const RADIANS = Math.PI / 180;

export interface MoonDay {
  /** When the Moon stands highest, the time closest to the one asked for. */
  highest: Date;
  altitude: number;
  rise: Date | null;
  set: Date | null;
  /** One of eight phases, from new moon (0) over full moon (4). */
  phase: number;
  /** Lit part from 0 to 1. */
  lit: number;
  /** Kilometres from the middle of the Earth. */
  distance: number;
}

export function moonDay(time: Date, place: Coordinates): MoonDay {
  const observer = new Observer(place.latitude, place.longitude, 0);
  const highest = SearchHourAngle(Body.Moon, observer, 0, new Date(time.getTime() - HALF_DAY)).time
    .date;
  return {
    highest,
    altitude: positionOf('Moon', highest, place).altitude,
    rise: SearchRiseSet(Body.Moon, observer, 1, highest, -0.6)?.date ?? null,
    set: SearchRiseSet(Body.Moon, observer, -1, highest, 0.6)?.date ?? null,
    ...moonLook(highest),
  };
}

export function moonLook(time: Date): Pick<MoonDay, 'phase' | 'lit' | 'distance'> {
  return {
    phase: Math.round(MoonPhase(time) / 45) % 8,
    lit: Illumination(Body.Moon, time).phase_fraction,
    distance: GeoMoon(time).Length() * KM_PER_AU,
  };
}

/** The next new, half and full moons, as phases 0, 2, 4 and 6. */
export function nextPhases(now: Date): { phase: number; time: Date }[] {
  const quarters = [SearchMoonQuarter(now)];
  while (quarters.length < 4) quarters.push(NextMoonQuarter(quarters[quarters.length - 1]));
  return quarters.map(({ quarter, time }) => ({ phase: quarter * 2, time: time.date }));
}

export interface MoonView {
  /** Where the sunlight comes from: to the right, up and towards the viewer. */
  light: Vector;
  /** Degrees on the Moon for a point of the visible ball, in the same directions. */
  toMap: (x: number, y: number, z: number) => Coordinates;
  /** The other way around: right, up and towards the viewer. Behind the edge the last is negative. */
  toDisc: (place: Coordinates) => Vector;
}

/** Degrees of the Sun above the horizon at a point of the Moon. */
export const sunHeight = (point: Vector, light: Vector) =>
  Math.asin(Math.min(1, Math.max(-1, dot(point, light)))) / RADIANS;

/** How the Moon hangs in the sky of a place: which side is lit, and how far it is tilted. */
export function moonView(time: Date, place: Coordinates): MoonView {
  const moon = toVector(positionOf('Moon', time, place));
  const right = unit(cross(moon, [0, 0, 1]));
  const top = cross(right, moon);
  const seen = (vector: Vector): Vector => [
    dot(vector, right),
    dot(vector, top),
    -dot(vector, moon),
  ];

  // The Moon's own axes: its north pole, and the point in the middle of the side facing us.
  const { ra, dec, spin } = RotationAxis(Body.Moon, time);
  const locate = skyAt(time, place);
  const pole = locate(ra * 15, dec);
  const node = locate(ra * 15 + 90, 0);
  const ahead = cross(pole, node);
  const [cos, sin] = [Math.cos(spin * RADIANS), Math.sin(spin * RADIANS)];
  const middle: Vector = [
    node[0] * cos + ahead[0] * sin,
    node[1] * cos + ahead[1] * sin,
    node[2] * cos + ahead[2] * sin,
  ];
  const [north, front, east] = [pole, middle, cross(pole, middle)].map(seen);

  return {
    light: seen(sunDirection(time, place)),
    toMap: (x, y, z) => {
      const point: Vector = [x, y, z];
      return {
        latitude: Math.asin(Math.min(1, Math.max(-1, dot(point, north)))) / RADIANS,
        longitude: Math.atan2(dot(point, east), dot(point, front)) / RADIANS,
      };
    },
    toDisc: ({ latitude, longitude }) => {
      const flat = Math.cos(latitude * RADIANS);
      const parts = [
        Math.sin(latitude * RADIANS),
        flat * Math.cos(longitude * RADIANS),
        flat * Math.sin(longitude * RADIANS),
      ];
      return [0, 1, 2].map(
        (axis) => north[axis] * parts[0] + front[axis] * parts[1] + east[axis] * parts[2],
      ) as unknown as Vector;
    },
  };
}

function sunDirection(time: Date, place: Coordinates): Vector {
  const observer = new Observer(place.latitude, place.longitude, 0);
  const { ra, dec } = Equator(Body.Sun, time, observer, true, true);
  return toVector(Horizon(time, observer, ra, dec));
}

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (vector: Vector): Vector => {
  const length = Math.sqrt(dot(vector, vector));
  return [vector[0] / length, vector[1] / length, vector[2] / length];
};
