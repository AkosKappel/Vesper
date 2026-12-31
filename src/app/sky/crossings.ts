import {
  Body,
  GeoVector,
  Illumination,
  KM_PER_AU,
  Rotation_EQJ_EQD,
  RotateVector,
  SiderealTime,
} from 'astronomy-engine';
import {
  degreesLat,
  degreesLong,
  degreesToRadians,
  eciToGeodetic,
  eciToEcf,
  geodeticToEcf,
  gstime,
  jday,
  json2satrec,
  propagate,
  shadowFraction,
  sunPos,
} from 'satellite.js';
import { cross, dot, toDirection, unit, Vector } from './dome';
import { Coordinates, Span, sunAltitude } from './night';
import { Satellite } from './satellite';

/** Lower than this, the station is far away and the air blurs it. */
const LOWEST = 10;
/** Seen from the place itself both can stand a little lower. */
const MARGIN = 5;
const STEP = 30_000;
/** While the station is up. Its path comes near a place only once in a pass. */
const FINE = 5000;
const SECOND = 1000;
/** Kilometres to the middle of the path, a trip by car. Nearer ones are too rare for a list. */
const FARTHEST = 150;
/** A thinner Moon is hard to find, and most of the path leads over its dark part. */
const THINNEST = 0.1;
/** Height of the Sun in degrees. */
const BRIGHT = -4;
/** Kilometres. */
const RADIUS = { Sun: 695_700, Moon: 1737.4 };
const EARTH = 6378.137;
const FLATTENING = 1 / 298.257;
/** From one end to the other, solar panels included. */
const STATION = 0.109;

/** The station flies in front of the Sun or the Moon, as seen from a narrow strip of land. */
export interface Crossing {
  body: 'Sun' | 'Moon';
  time: Date;
  /** The closest place that sees it cross the middle of the disc. */
  spot: Coordinates;
  /** Kilometres and direction from the place to the spot. */
  distance: number;
  azimuth: number;
  /** Where to look from there, in degrees. */
  altitude: number;
  direction: number;
  /** Seconds in front of the disc, from the spot and from the place itself. */
  seconds: number;
  /** Zero when it misses the disc there. */
  secondsHere: number;
  /** In sunlight it comes as a bright star, in the shadow only its dark shape is seen. */
  lit: boolean;
  /** The sky is too bright for a star. */
  day: boolean;
  /** Lit part of the Moon from 0 to 1. */
  phase: number;
  /** Length of the station, in radii of the disc. */
  size: number;
  /** Angle of the flight across the disc, counted from the right towards the top. */
  angle: number;
}

export interface CrossingsRequest extends Span {
  satellite: Satellite;
  place: Coordinates;
}

/**
 * All crossings that can be seen near a place, in order of time.
 *
 * Counts every place as if it lay at sea level. High up in the mountains the path can be two
 * kilometres off, and would need the height of the ground.
 */
export function findCrossings({ satellite, place, start, end }: CrossingsRequest): Crossing[] {
  const orbit = json2satrec({ ...satellite, ELEMENT_SET_NO: 0 });
  const home = onGround(place);
  const stationAt = (time: number): Vector | null => {
    const date = new Date(time);
    const state = propagate(orbit, date);
    if (!state) return null;
    const { x, y, z } = eciToEcf(state.position, gstime(date));
    return [x, y, z];
  };
  const altitude = (target: Vector) => home.look(target)[2];
  const lowest = Math.sin(degreesToRadians(LOWEST - MARGIN));

  const missedBy = (body: Crossing['body']) => (time: number) => {
    const station = stationAt(time);
    const ground = station && shadowOf(station, bodyAt(body, time));
    return ground ? length(minus(ground, home.position)) : Infinity;
  };

  const found: Crossing[] = [];
  for (const body of ['Sun', 'Moon'] as const) {
    const missed = missedBy(body);
    let before = Infinity;
    let last = Infinity;
    for (let time = start.getTime(); time < end.getTime(); time += FINE) {
      const station = stationAt(time);
      if (!station) break;
      if (altitude(station) < lowest || altitude(bodyAt(body, time)) < lowest) {
        // From below the horizon it does not climb high enough in half a minute.
        if (altitude(station) < 0) time += STEP - FINE;
        before = last = Infinity;
        continue;
      }
      const now = missed(time);
      if (last < before && last <= now) {
        const crossing = describe(body, lowestPoint(missed, time - 2 * FINE, time));
        if (crossing) found.push(crossing);
      }
      [before, last] = [last, now];
    }
  }
  return found.sort((a, b) => a.time.getTime() - b.time.getTime());

  function describe(body: Crossing['body'], time: number): Crossing | null {
    const station = stationAt(time)!;
    const target = bodyAt(body, time);
    const ground = shadowOf(station, target);
    if (!ground) return null;
    const way = minus(ground, home.position);
    const distance = length(way);
    if (distance > FARTHEST) return null;
    const phase = Illumination(Body[body], new Date(time)).phase_fraction;
    if (body === 'Moon' && phase < THINNEST) return null;

    const { latitude, longitude } = eciToGeodetic(point(ground), 0);
    const spot = { latitude: degreesLat(latitude), longitude: degreesLong(longitude) };
    const there = onGround(spot);
    const seen = there.look(target);
    const { altitude, azimuth } = toDirection(seen);
    if (altitude < LOWEST) return null;

    const radius = Math.asin(RADIUS[body] / length(minus(target, there.position)));
    /** Angle in radians between the station and the middle of the disc. */
    const apart = (from: typeof there) => (at: number) =>
      length(minus(from.look(stationAt(at)!), from.look(bodyAt(body, at))));
    const speed = apart(there)(time + SECOND / 10) * 10;
    const closest = apart(home)(lowestPoint(apart(home), time - 20 * SECOND, time + 20 * SECOND));

    const right = unit([seen[1], -seen[0], 0]);
    const above = cross(right, seen);
    const next = there.look(stationAt(time + SECOND / 10)!);
    const middle = there.look(bodyAt(body, time + SECOND / 10));
    const move = minus(next, middle);
    const state = propagate(orbit, new Date(time))!;

    return {
      body,
      time: new Date(time),
      spot,
      distance,
      azimuth: toDirection(home.look(ground)).azimuth,
      altitude,
      direction: azimuth,
      seconds: (2 * radius) / speed,
      secondsHere: closest < radius ? (2 * Math.sqrt(radius ** 2 - closest ** 2)) / speed : 0,
      lit: shadowFraction(sunPos(jday(new Date(time))).rsun, state.position) < 0.5,
      day: sunAltitude(new Date(time), spot) > BRIGHT,
      phase,
      size: STATION / length(minus(station, there.position)) / radius,
      angle: (Math.atan2(dot(move, above), dot(move, right)) * 180) / Math.PI,
    };
  }
}

const minus = (a: Vector, b: Vector): Vector => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const length = (vector: Vector) => Math.sqrt(dot(vector, vector));
const point = ([x, y, z]: Vector) => ({ x, y, z });

/** Kilometres from the middle of the Earth, on axes that turn with it. */
function bodyAt(body: Crossing['body'], time: number): Vector {
  const date = new Date(time);
  const { x, y, z } = RotateVector(Rotation_EQJ_EQD(date), GeoVector(Body[body], date, true));
  const angle = degreesToRadians(SiderealTime(date) * 15);
  const [cosine, sine] = [Math.cos(angle) * KM_PER_AU, Math.sin(angle) * KM_PER_AU];
  return [x * cosine + y * sine, y * cosine - x * sine, z * KM_PER_AU];
}

/** Where the line from the body through the station meets the ground. Null when it misses. */
function shadowOf(station: Vector, body: Vector): Vector | null {
  // Stretched along its axis, the Earth is a ball.
  const stretch = ([x, y, z]: Vector): Vector => [x, y, z / (1 - FLATTENING)];
  const from = stretch(station);
  const way = unit(minus(from, stretch(body)));
  const along = dot(from, way);
  const inside = along ** 2 - dot(from, from) + EARTH ** 2;
  if (inside < 0 || along > 0) return null;
  const far = -along - Math.sqrt(inside);
  const [x, y, z] = from.map((part, axis) => part + way[axis] * far);
  return [x, y, z * (1 - FLATTENING)];
}

function onGround({ latitude, longitude }: Coordinates) {
  const [a, b] = [degreesToRadians(latitude), degreesToRadians(longitude)];
  const { x, y, z } = geodeticToEcf({ latitude: a, longitude: b, height: 0 });
  const position: Vector = [x, y, z];
  const east: Vector = [-Math.sin(b), Math.cos(b), 0];
  const up: Vector = [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)];
  const north = cross(up, east);
  return {
    position,
    look: (target: Vector): Vector => {
      const way = unit(minus(target, position));
      return [dot(way, east), dot(way, north), dot(way, up)];
    },
  };
}

/** Where a function with a single valley is lowest, to a hundredth of a second. */
function lowestPoint(value: (time: number) => number, from: number, to: number): number {
  while (to - from > 10) {
    const third = (to - from) / 3;
    if (value(from + third) < value(to - third)) to -= third;
    else from += third;
  }
  return (from + to) / 2;
}
