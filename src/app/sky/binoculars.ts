import { Body, GeoVector, JupiterMoons } from 'astronomy-engine';
import { longest, positionOf, Showing, showing } from './bodies';
import { skyAt, toDirection } from './dome';
import { Coordinates, Span } from './night';

/** Things for binoculars, the easiest first: right ascension and declination in degrees (J2000). */
export const TARGETS = {
  pleiades: [56.75, 24.12],
  orionNebula: [83.82, -5.39],
  andromeda: [10.68, 41.27],
  largeCloud: [80.9, -69.75],
  smallCloud: [13.2, -72.8],
  carinaNebula: [161.26, -59.87],
  omegaCentauri: [201.7, -47.48],
  beehive: [130.1, 19.67],
  lagoon: [270.92, -24.38],
  hercules: [250.42, 36.46],
  doubleCluster: [34.75, 57.15],
} as const;
export type Target = keyof typeof TARGETS;

const MOST = 4;
/** Lower, the air takes too much of a faint light. */
const HIGH_ENOUGH = 25;
/** The air lifts the Moon's upper edge into sight a little early. */
const MOONRISE = -0.8;
/** The brightest part of the Milky Way. */
const CENTRE = [266.42, -29.01] as const;

export const JUPITER_MOONS = ['io', 'europa', 'ganymede', 'callisto'] as const;
export type JupiterMoon = (typeof JUPITER_MOONS)[number];
const LIGHT_AU_PER_DAY = 173.14;
const JUPITER_RADIUS_AU = 71_492 / 149_597_870.7;

export interface FaintSky {
  /** The longest stretch without Sun and Moon, null when the Moon is up all the time. */
  moonless: Span | null;
  milkyWay: Showing | null;
  targets: (Showing & { target: Target })[];
}

const fixed =
  ([ra, dec]: readonly [number, number], place: Coordinates) =>
  (time: Date) => ({ time, ...toDirection(skyAt(time, place)(ra, dec)) });

/** What the dark hours are good for, with binoculars or a camera. */
export function faintSky(dark: Span, place: Coordinates): FaintSky {
  const moonDown = longest(dark, (time) =>
    positionOf('Moon', time, place).altitude < MOONRISE ? time : null,
  );
  const moonless = moonDown.length > 1 ? { start: moonDown[0], end: moonDown.at(-1)! } : null;
  const best = moonless ?? dark;
  return {
    moonless,
    milkyWay: moonless && showing(fixed(CENTRE, place), moonless),
    targets: (Object.keys(TARGETS) as Target[])
      .flatMap((target) => {
        const stretch = showing(fixed(TARGETS[target], place), best, HIGH_ENOUGH);
        return stretch ? [{ ...stretch, target }] : [];
      })
      .slice(0, MOST),
  };
}

/** How far each moon stands east of Jupiter, in radii of Jupiter. West is negative. */
export function jupiterMoons(time: Date): Record<JupiterMoon, number> {
  const jupiter = GeoVector(Body.Jupiter, time, true);
  const distance = jupiter.Length();
  const seen = JupiterMoons(new Date(time.getTime() - (distance / LIGHT_AU_PER_DAY) * 86_400_000));
  const across = Math.hypot(jupiter.x, jupiter.y);
  const east = ({ x, y }: { x: number; y: number }) =>
    (-x * jupiter.y + y * jupiter.x) / across / JUPITER_RADIUS_AU;
  return {
    io: east(seen.io),
    europa: east(seen.europa),
    ganymede: east(seen.ganymede),
    callisto: east(seen.callisto),
  };
}
