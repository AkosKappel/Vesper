import { Body, HelioVector, MakeTime } from 'astronomy-engine';
import type { Position } from '../data/stars';

const RADIANS = Math.PI / 180;
/** Of the Earth's orbit against its equator in the year 2000. */
const TILT = 23.4392911 * RADIANS;
/** Pull of the Sun, in astronomical units and days. */
const PULL = 0.01720209895 ** 2;
/** Days that light needs for one astronomical unit. */
const LIGHT = 0.0057755183;
const YEAR_2000 = 2_451_545;

/** An orbit around the Sun, with angles in degrees for the year 2000. */
export interface Comet {
  name: string;
  /** 0 is a circle, 1 a parabola: the comet comes only once. */
  eccentricity: number;
  /** Closest distance to the Sun, in astronomical units. */
  perihelion: number;
  /** When it is that close, as a Julian day. */
  perihelionTime: number;
  inclination: number;
  node: number;
  argument: number;
  /** Brightness one unit from the Sun and the Earth, and how fast it grows near the Sun. */
  magnitude: number;
  slope: number;
}

export interface CometPosition {
  position: Position;
  /** An estimate: comets are often a few steps brighter or fainter. */
  magnitude: number;
  /** Astronomical units from the Earth and from the Sun. */
  distance: number;
  sunDistance: number;
  /** Degrees between the comet and the Sun in the sky. */
  elongation: number;
}

/** A comet and its best days of the coming year. */
export interface CometOutlook {
  comet: Comet;
  peak: Date;
  peakMagnitude: number;
}

const DAY = 86_400_000;
const MOST = 5;
/** Closer to the Sun than this, a comet drowns in the twilight. */
const TOO_CLOSE = 30;

/** The comets that will be brightest within a year, whether or not one can be seen today. */
export function brightestComets({ comets, from }: { comets: Comet[]; from: Date }): CometOutlook[] {
  const days = Array.from({ length: 74 }, (_, index) => new Date(from.getTime() + index * 5 * DAY));
  return comets
    .flatMap((comet) => {
      const seen = days
        .map((peak) => ({ peak, ...cometAt(comet, peak) }))
        .filter(({ elongation }) => elongation > TOO_CLOSE);
      if (!seen.length) return [];
      const best = seen.reduce((a, b) => (b.magnitude < a.magnitude ? b : a));
      return [{ comet, peak: best.peak, peakMagnitude: best.magnitude }];
    })
    .sort((a, b) => a.peakMagnitude - b.peakMagnitude)
    .slice(0, MOST);
}

type Triple = [number, number, number];

export function cometAt(comet: Comet, time: Date): CometPosition {
  const days = MakeTime(time).tt + YEAR_2000 - comet.perihelionTime;
  const earth = HelioVector(Body.Earth, time);
  let place = fromSun(comet, days);
  // Where it was when the light left it.
  for (let step = 0; step < 2; step++) {
    const away = Math.hypot(place[0] - earth.x, place[1] - earth.y, place[2] - earth.z);
    place = fromSun(comet, days - away * LIGHT);
  }
  const [x, y, z] = [place[0] - earth.x, place[1] - earth.y, place[2] - earth.z];
  const distance = Math.hypot(x, y, z);
  const sunDistance = Math.hypot(...place);
  const towardsSun = -(x * earth.x + y * earth.y + z * earth.z) / distance / earth.Length();
  return {
    position: [(Math.atan2(y, x) / RADIANS + 360) % 360, Math.asin(z / distance) / RADIANS],
    magnitude: comet.magnitude + 5 * Math.log10(distance) + comet.slope * Math.log10(sunDistance),
    distance,
    sunDistance,
    elongation: Math.acos(Math.min(1, Math.max(-1, towardsSun))) / RADIANS,
  };
}

/**
 * Position from the Sun along the axes of the Earth's equator. The universal form of Kepler's
 * equation works for ellipses, parabolas and hyperbolas alike, and most comets are near a parabola.
 */
function fromSun(comet: Comet, days: number): Triple {
  const { eccentricity: e, perihelion: q } = comet;
  const alpha = (1 - e) / q;
  const wanted = Math.sqrt(PULL) * days;
  const reached = (s: number) => {
    const [c2, c3] = stumpff(alpha * s * s);
    return { time: q * s + e * s ** 3 * c3, distance: q + e * s * s * c2 };
  };
  // The time only grows with s, so halving always finds it. From there the last steps are quick.
  let [low, high] = [-1, 1];
  while (reached(low).time > wanted) low *= 2;
  while (reached(high).time < wanted) high *= 2;
  let s = (low + high) / 2;
  for (let step = 0; step < 60; step++) {
    const { time, distance } = reached(s);
    if (time > wanted) high = s;
    else low = s;
    const next = s - (time - wanted) / distance;
    const better = next > low && next < high ? next : (low + high) / 2;
    if (Math.abs(better - s) < 1e-12) break;
    s = better;
  }
  const [c2, c3] = stumpff(alpha * s * s);
  // In the plane of the orbit: towards the closest point, and ahead of it.
  const ahead = Math.sqrt((1 + e) / q) * (wanted - s ** 3 * c3);
  return toEquator(comet, q - s * s * c2, ahead);
}

function stumpff(z: number): [number, number] {
  if (Math.abs(z) < 1e-3) return [1 / 2 - z / 24 + z ** 2 / 720, 1 / 6 - z / 120 + z ** 2 / 5040];
  const root = Math.sqrt(Math.abs(z));
  return z > 0
    ? [(1 - Math.cos(root)) / z, (root - Math.sin(root)) / root ** 3]
    : [(1 - Math.cosh(root)) / z, (Math.sinh(root) - root) / root ** 3];
}

function toEquator({ inclination, node, argument }: Comet, x: number, y: number): Triple {
  const [i, o, w] = [inclination * RADIANS, node * RADIANS, argument * RADIANS];
  const [a, b] = [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)];
  const ecliptic = [
    a * Math.cos(o) - b * Math.sin(o) * Math.cos(i),
    a * Math.sin(o) + b * Math.cos(o) * Math.cos(i),
    b * Math.sin(i),
  ];
  return [
    ecliptic[0],
    ecliptic[1] * Math.cos(TILT) - ecliptic[2] * Math.sin(TILT),
    ecliptic[1] * Math.sin(TILT) + ecliptic[2] * Math.cos(TILT),
  ];
}
