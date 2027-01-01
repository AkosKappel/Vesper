import { Body, Illumination } from 'astronomy-engine';
import { Light } from './bodies';
import { lightsAt, SkyLight } from './lights';
import { Coordinates, HORIZON, sunAltitude } from './night';
import { turn } from './panorama';
import { Pass, SkyPoint } from './pass';
import { isHighlight, isStation } from './words';

const MINUTE = 60_000;
const RADIANS = Math.PI / 180;

/** How far people are usually off, in minutes and degrees. Everything is measured against it. */
const TIME_OFF = 5;
/** A train takes minutes to fly by, and its pass is that of the satellite in the middle. */
const TRAIN_OFF = 10;
const ANGLE_OFF = 30;
const HEADING_OFF = 45;
/** Twice as far off as usual in one answer, or a little in several. */
const MOST = 4;
const GOOD = 1;
/** A faint satellite is noticed less often than a bright one in the same place. */
const FAINT = 0.5;

/** Heights of the Sun from which the sky is dark enough for space stations and for the others. */
const STATIONS_FROM = -3;
const SATELLITES_FROM = -6;

export const MOTIONS = ['glided', 'row', 'still', 'blinked', 'flashed'] as const;
/** What a light did. The last two need no calculation: no satellite or star does that. */
export type Motion = (typeof MOTIONS)[number];

/** What someone remembers. Null is what they do not know. */
export interface Observation {
  time: Date;
  azimuth: number | null;
  altitude: number | null;
  /** Where it flew. */
  heading: number | null;
}

export interface Match<T> {
  what: T;
  /** Fits well and is bright enough to be noticed. The others are only possible. */
  likely: boolean;
}

/** Satellites that fit, best first. The passes may be calculated without asking for darkness. */
export function matchPasses(passes: Pass[], seen: Observation, place: Coordinates): Match<Pass>[] {
  const sun = sunAltitude(seen.time, place);
  return best(
    passes
      .filter((pass) => sun < (isStation(pass) ? STATIONS_FROM : SATELLITES_FROM))
      .map((what) => {
        const misfit = passMisfit(what, seen) + (isHighlight(what) ? 0 : FAINT);
        return { what, misfit, likely: isHighlight(what) && misfit < GOOD };
      }),
  );
}

/** Planets and bright stars that fit, best first. The Moon is left out: everybody knows it. */
export function matchLights(seen: Observation, place: Coordinates): Match<SkyLight>[] {
  const faintest = faintestAt(sunAltitude(seen.time, place));
  return best(
    lightsAt(seen.time, place)
      .filter(({ kind }) => kind !== 'moon')
      .map((light) => ({ ...light, magnitude: magnitudeOf(light, seen.time) }))
      .filter(({ magnitude }) => magnitude <= faintest)
      .map((what) => {
        const misfit = angleMisfit(what, seen) + Math.max(0, what.magnitude + 1) * 0.5;
        // Something always stands somewhere, so without a direction nothing is certain.
        return { what, misfit, likely: seen.azimuth !== null && misfit < GOOD };
      }),
  );
}

const best = <T>(matches: (Match<T> & { misfit: number })[]): Match<T>[] =>
  matches
    .filter(({ misfit }) => misfit < MOST)
    .sort((a, b) => a.misfit - b.misfit)
    .map(({ what, likely }) => ({ what, likely }));

const square = (value: number) => value * value;

/** At the moment of the pass that fits best: a wrong time and a wrong direction add up. */
function passMisfit(pass: Pass, seen: Observation): number {
  const off = (pass.train ? TRAIN_OFF : TIME_OFF) * MINUTE;
  const flown =
    seen.heading === null ? 0 : square(turn(seen.heading, flightDirection(pass)) / HEADING_OFF);
  const moments = pass.track.map(
    (point) =>
      square((point.time.getTime() - seen.time.getTime()) / off) + angleMisfit(point, seen),
  );
  return flown + Math.min(...moments);
}

function angleMisfit(
  { azimuth, altitude }: Pick<SkyPoint, 'azimuth' | 'altitude'>,
  seen: Observation,
): number {
  // Near the zenith a wide turn is a small step across the sky.
  const sideways =
    seen.azimuth === null ? 0 : turn(seen.azimuth, azimuth) * Math.cos(altitude * RADIANS);
  const upwards = seen.altitude === null ? 0 : altitude - seen.altitude;
  return square(Math.hypot(sideways, upwards) / ANGLE_OFF);
}

/**
 * Where it flies over the ground. That is not where it disappears: one that crosses low in the
 * north from the north-west to the north-east flies to the east.
 */
export function flightDirection({ start, end }: Pick<Pass, 'start' | 'end'>): number {
  const flat = ({ azimuth, altitude }: SkyPoint) => {
    const fromZenith = 90 - altitude;
    return [fromZenith * Math.sin(azimuth * RADIANS), fromZenith * Math.cos(azimuth * RADIANS)];
  };
  const [[east, north], [laterEast, laterNorth]] = [flat(start), flat(end)];
  return (Math.atan2(laterEast - east, laterNorth - north) / RADIANS + 360) % 360;
}

/** By day only Venus, in bright twilight also Jupiter and Sirius, at night every bright star. */
function faintestAt(sun: number): number {
  if (sun > HORIZON) return -3.5;
  return sun > SATELLITES_FROM ? -1 : 1.7;
}

/** The sky chart needs no more than a rough brightness of the planets. */
const magnitudeOf = ({ name, kind, magnitude }: SkyLight, time: Date) =>
  kind === 'planet' ? Illumination(Body[name as Light], time).mag : magnitude;
