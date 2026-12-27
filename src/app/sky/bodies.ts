import {
  AngleBetween,
  Body,
  Equator,
  GeoVector,
  Horizon,
  Illumination,
  MoonPhase,
  Observer,
  SearchRiseSet,
} from 'astronomy-engine';
import { Coordinates, Span } from './night';
import { SkyPoint } from './pass';

export const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const;
export type Planet = (typeof PLANETS)[number];
export type Light = Planet | 'Moon';

const MINUTE = 60_000;
const DAY = 86_400_000;
/** Lower than this, houses, trees and haze are in the way. */
const LOWEST = 10;
const STEP = 5 * MINUTE;
/** Degrees between two lights that look like a pair, about three fingers at arm's length. */
const CLOSE = 5;

export function positionOf(body: Light | 'Sun', time: Date, place: Coordinates): SkyPoint {
  const observer = new Observer(place.latitude, place.longitude, 0);
  const { ra, dec } = Equator(Body[body], time, observer, true, true);
  const { azimuth, altitude } = Horizon(time, observer, ra, dec);
  return { time, azimuth, altitude };
}

export const separation = (a: Light, b: Light, time: Date) =>
  AngleBetween(GeoVector(Body[a], time, true), GeoVector(Body[b], time, true));

/** The stretch of the night in which something stands high enough to be seen. */
export interface Showing extends Span {
  highest: SkyPoint;
}

export interface PlanetShowing extends Showing {
  planet: Planet;
  /** Smaller is brighter. The brightest stars have about 0. */
  magnitude: number;
  /** The Moon or a planet that stands next to it. */
  near: Light | null;
}

export interface Moon {
  /** One of eight phases, from new moon (0) over full moon (4). */
  phase: number;
  /** Lit part from 0 to 1. */
  lit: number;
  /** Rising and setting between sunset and sunrise. */
  rise: Date | null;
  set: Date | null;
  showing: Showing | null;
}

/** The longest unbroken row of values within a span, in steps of five minutes. */
export function longest<T>({ start, end }: Span, valueAt: (time: Date) => T | null): T[] {
  const stretches: T[][] = [[]];
  for (let time = start.getTime(); time <= end.getTime(); time += STEP) {
    const value = valueAt(new Date(time));
    if (value !== null) stretches[0].push(value);
    else if (stretches[0].length) stretches.unshift([]);
  }
  return stretches.reduce((best, next) => (next.length > best.length ? next : best));
}

/**
 * When something is high enough. If it sets and rises again in one night, which happens far in
 * the north, only the longer stretch counts.
 */
export function showing(
  locate: (time: Date) => SkyPoint,
  span: Span,
  lowest = LOWEST,
): Showing | null {
  const track = longest(span, (time) => {
    const point = locate(time);
    return point.altitude >= lowest ? point : null;
  });
  if (!track.length) return null;
  return {
    start: track[0].time,
    end: track[track.length - 1].time,
    highest: track.reduce((best, next) => (next.altitude > best.altitude ? next : best)),
  };
}

/** The planets that can be seen while it is dark, brightest first. */
export function planetsDuring(dark: Span, place: Coordinates): PlanetShowing[] {
  return PLANETS.flatMap((planet) => {
    const stretch = showing((time) => positionOf(planet, time, place), dark);
    if (!stretch) return [];
    const { time } = stretch.highest;
    const near = (['Moon', ...PLANETS] as const).find(
      (other) =>
        other !== planet &&
        separation(planet, other, time) < CLOSE &&
        positionOf(other, time, place).altitude > 0,
    );
    return [
      {
        ...stretch,
        planet,
        magnitude: Illumination(Body[planet], time).mag,
        near: near ?? null,
      },
    ];
  }).sort((a, b) => a.magnitude - b.magnitude);
}

export function moonDuring(night: Span, place: Coordinates): Moon {
  const middle = new Date((night.start.getTime() + night.end.getTime()) / 2);
  const observer = new Observer(place.latitude, place.longitude, 0);
  const days = (night.end.getTime() - night.start.getTime()) / DAY;
  const crossing = (direction: 1 | -1) =>
    SearchRiseSet(Body.Moon, observer, direction, night.start, days)?.date ?? null;
  return {
    phase: Math.round(MoonPhase(middle) / 45) % 8,
    lit: Illumination(Body.Moon, middle).phase_fraction,
    rise: crossing(1),
    set: crossing(-1),
    showing: showing((time) => positionOf('Moon', time, place), night),
  };
}

/** From about half lit, the Moon hides faint stars, satellites and meteors. */
export const isBright = ({ lit, showing }: Moon) => lit > 0.5 && showing !== null;
