import {
  AstroTime,
  Body,
  Ecliptic,
  Elongation,
  GeoVector,
  HelioVector,
  PlanetOrbitalPeriod,
  SearchMaxElongation,
  SearchRelativeLongitude,
} from 'astronomy-engine';
import { Planet } from './bodies';

const DAY = 86_400_000;
const AU = 149_597_870.7;
/** Kilometres in a minute. */
const LIGHT = 299_792.458 * 60;
const STEPS = 90;
/** Closer to the Sun than this, a planet drowns in the twilight. */
const TOO_CLOSE = 15;
/** Farther from the Sun than this, a planet is up from dusk to dawn. */
const OPPOSITE = 150;

/** A point seen from the north, in astronomical units. The spring point lies to the right. */
export interface Above {
  x: number;
  y: number;
}

export function fromAbove(planet: Planet | 'Earth', time: Date): Above {
  const { x, y } = Ecliptic(HelioVector(Body[planet], time)).vec;
  return { x, y };
}

/** One whole way around the Sun. */
export function orbitOf(planet: Planet | 'Earth', time: Date): Above[] {
  const period = PlanetOrbitalPeriod(Body[planet]) * DAY;
  return Array.from({ length: STEPS }, (_, index) =>
    fromAbove(planet, new Date(time.getTime() + (index / STEPS) * period)),
  );
}

export interface PlanetView {
  /** In kilometres. */
  distance: number;
  /** Minutes that its light needs to reach us. */
  light: number;
  seen: 'hidden' | 'morning' | 'evening' | 'allNight';
  /** The next time it stands best in the sky. */
  best: Date;
}

export function viewOf(planet: Planet, time: Date): PlanetView {
  const body = Body[planet];
  const distance = GeoVector(body, time, true).Length() * AU;
  const { elongation, visibility } = Elongation(body, time);
  const inner = planet === 'Mercury' || planet === 'Venus';
  const best: AstroTime = inner
    ? SearchMaxElongation(body, time).time
    : SearchRelativeLongitude(body, 0, time);
  return {
    distance,
    light: distance / LIGHT,
    seen:
      elongation < TOO_CLOSE
        ? 'hidden'
        : elongation > OPPOSITE
          ? 'allNight'
          : (visibility as 'morning' | 'evening'),
    best: best.date,
  };
}
