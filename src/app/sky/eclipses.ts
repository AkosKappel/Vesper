import {
  Body,
  EclipseKind,
  EquatorFromVector,
  Equator,
  GeoMoon,
  GeoVector,
  KM_PER_AU,
  NextLocalSolarEclipse,
  NextLunarEclipse,
  Observer,
  SearchLocalSolarEclipse,
  SearchLunarEclipse,
  Vector as Position,
} from 'astronomy-engine';
import { positionOf } from './bodies';
import { cross, dot, skyAt, toVector, unit, Vector } from './dome';
import { Coordinates, HORIZON, Span } from './night';

const MINUTE = 60_000;
/** Longer than any eclipse goes on after its deepest moment. */
const HALF = 360 * MINUTE;
/** Kilometres. The Earth counts with the air that also keeps the light away. */
const SUN = 695_700;
const EARTH = 6459;
const MOON = 1737.4;
/** Less than this of the Sun is not noticed. */
const LEAST = 0.02;

/** An eclipse as far as it can be seen from a place: start and end are the visible ones. */
export interface Eclipse extends Span {
  body: 'Sun' | 'Moon';
  type: 'total' | 'ring' | 'partial';
  /** The deepest moment that can be seen. */
  best: Date;
  /** Covered part of the disc at that moment, from 0 to 1. */
  covered: number;
  /** While the disc is covered completely, or the Sun is a ring. */
  full: Span | null;
  /** Whether it comes up already eclipsed, or goes down before the end. */
  rises: boolean;
  sets: boolean;
}

/**
 * What covers the Sun or the Moon: a disc of the Moon, or of the Earth's shadow. Measured in radii
 * of the covered disc, from its middle to the right and up, as someone at the place sees it.
 */
export interface Cover {
  x: number;
  y: number;
  radius: number;
  /** Covered part from 0 to 1. */
  covered: number;
}

export interface EclipsesRequest {
  from: Date;
  until: Date;
  place: Coordinates;
}

/** Every eclipse worth going outside for, in order of time. Also one that is not over yet. */
export function findEclipses({ from, until, place }: EclipsesRequest): Eclipse[] {
  const early = new Date(from.getTime() - HALF);
  return [...solar(early, until, place), ...lunar(early, until, place)]
    .filter(({ end }) => end > from)
    .sort((a, b) => a.best.getTime() - b.best.getTime());
}

export function coverAt(body: Eclipse['body'], time: Date, place: Coordinates): Cover {
  return body === 'Sun' ? moonOnSun(time, place) : shadowOnMoon(time, place);
}

function solar(from: Date, until: Date, place: Coordinates): Eclipse[] {
  const observer = new Observer(place.latitude, place.longitude, 0);
  const found: Eclipse[] = [];
  let next = SearchLocalSolarEclipse(from, observer);
  while (next.peak.time.date < until) {
    const { kind, partial_begin, total_begin, peak, total_end, partial_end } = next;
    const eclipse = seenFrom(place, {
      body: 'Sun',
      type: kind === EclipseKind.Total ? 'total' : 'ring',
      peak: peak.time.date,
      start: partial_begin.time.date,
      end: partial_end.time.date,
      full: total_begin && total_end && { start: total_begin.time.date, end: total_end.time.date },
    });
    if (eclipse && eclipse.covered > LEAST) found.push(eclipse);
    next = NextLocalSolarEclipse(peak.time, observer);
  }
  return found;
}

function lunar(from: Date, until: Date, place: Coordinates): Eclipse[] {
  const found: Eclipse[] = [];
  let next = SearchLunarEclipse(from);
  while (next.peak.date < until) {
    const peak = next.peak.date;
    const around = (minutes: number): Span => ({
      start: new Date(peak.getTime() - minutes * MINUTE),
      end: new Date(peak.getTime() + minutes * MINUTE),
    });
    // A penumbral eclipse is too weak to notice.
    if (next.kind !== EclipseKind.Penumbral) {
      const full = next.sd_total > 0 ? around(next.sd_total) : null;
      const whole = {
        body: 'Moon',
        type: 'total',
        peak,
        full,
        ...around(next.sd_partial),
      } as const;
      const eclipse = seenFrom(place, whole);
      if (eclipse) found.push(eclipse);
    }
    next = NextLunarEclipse(next.peak);
  }
  return found;
}

interface Whole extends Span {
  body: Eclipse['body'];
  type: 'total' | 'ring';
  peak: Date;
  full: Span | null | undefined;
}

/** Cuts off what happens below the horizon, to the minute. Null when nothing is left. */
function seenFrom(place: Coordinates, { body, type, peak, full, ...whole }: Whole): Eclipse | null {
  const isUp = (time: Date) => positionOf(body, time, place).altitude > HORIZON;
  let [start, end] = [whole.start.getTime(), whole.end.getTime()];
  while (start < end && !isUp(new Date(start))) start += MINUTE;
  while (end > start && !isUp(new Date(end))) end -= MINUTE;
  if (start >= end) return null;

  const inside = (time: Date) => new Date(Math.min(end, Math.max(start, time.getTime())));
  const best = inside(peak);
  const seen = full && { start: inside(full.start), end: inside(full.end) };
  const visible = seen && seen.start < seen.end ? seen : null;
  return {
    body,
    type: visible ? type : 'partial',
    start: new Date(start),
    end: new Date(end),
    best,
    covered: coverAt(body, best, place).covered,
    full: visible,
    rises: start > whole.start.getTime(),
    sets: end < whole.end.getTime(),
  };
}

function moonOnSun(time: Date, place: Coordinates): Cover {
  const observer = new Observer(place.latitude, place.longitude, 0);
  const size = (body: Body, radius: number) =>
    Math.asin(radius / KM_PER_AU / Equator(body, time, observer, true, true).dist);
  const sun = size(Body.Sun, SUN);
  const [middle, moon] = (['Sun', 'Moon'] as const).map((body) =>
    toVector(positionOf(body, time, place)),
  );
  return cover(middle, moon, sun, size(Body.Moon, MOON));
}

/** The shadow is a cone behind the Earth. This is its cut at the distance of the Moon. */
function shadowOnMoon(time: Date, place: Coordinates): Cover {
  const sun = GeoVector(Body.Sun, time, true);
  const moon = GeoMoon(time);
  const locate = skyAt(time, place);
  const direction = (position: Position) => {
    const { ra, dec } = EquatorFromVector(position);
    return locate(ra * 15, dec);
  };
  const behind = new Position(-sun.x, -sun.y, -sun.z, sun.t);
  const distance = moon.Length() * KM_PER_AU;
  const shadow = EARTH - (moon.Length() / sun.Length()) * (SUN - EARTH);
  return cover(direction(moon), direction(behind), MOON / distance, shadow / distance);
}

/** Both sizes are radii in radians. The discs are close, so the sky between them is flat. */
function cover(middle: Vector, other: Vector, size: number, otherSize: number): Cover {
  const right = unit(cross(middle, [0, 0, 1]));
  const top = cross(right, middle);
  const [x, y] = [dot(other, right) / size, dot(other, top) / size];
  const radius = otherSize / size;
  return { x, y, radius, covered: overlap(Math.hypot(x, y), radius) };
}

/** Part of a disc with radius 1 that lies under another disc. */
function overlap(distance: number, radius: number): number {
  if (distance >= 1 + radius) return 0;
  if (distance <= Math.abs(radius - 1)) return Math.min(1, radius ** 2);
  const angle = (own: number, other: number) =>
    Math.acos((distance ** 2 + own ** 2 - other ** 2) / (2 * distance * own));
  const [a, b] = [angle(1, radius), angle(radius, 1)];
  return (a - Math.sin(2 * a) / 2 + radius ** 2 * (b - Math.sin(2 * b) / 2)) / Math.PI;
}
