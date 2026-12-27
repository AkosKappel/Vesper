import type { Satellite } from '../src/app/sky/satellite';

const DAY = 86_400_000;
/** Fewer than these, or further apart, do not look like a chain any more. */
const FEWEST = 10;
const LONGEST = 30;
/** The rest may have been left behind. */
const SHARE = 0.8;

/**
 * Freshly launched Starlink satellites fly in a chain for a few days. Each chain is kept as its
 * middle satellite, marked with the number of all.
 */
export function findTrains(satellites: Satellite[], now: Date): Satellite[] {
  const launches = Map.groupBy(
    satellites.filter(({ OBJECT_NAME }) => OBJECT_NAME.startsWith('STARLINK')),
    ({ OBJECT_ID }) => OBJECT_ID.slice(0, 8),
  );

  return [...launches.values()].flatMap((launch) => {
    if (launch.length < FEWEST) return [];
    const places = launch
      .map((satellite) => ({ satellite, angle: alongOrbit(satellite, now) }))
      .sort((a, b) => a.angle - b.angle);

    // The shortest arc that holds most of them, also across the point where the angle starts again.
    const most = Math.ceil(places.length * SHARE);
    const arcs = places.map(({ angle }, index) => {
      const last = places[(index + most - 1) % places.length].angle;
      return { index, length: (last - angle + 360) % 360 };
    });
    const { index, length } = arcs.reduce((best, arc) => (arc.length < best.length ? arc : best));
    if (length > LONGEST) return [];
    const { satellite } = places[(index + Math.floor(most / 2)) % places.length];
    return [{ ...satellite, TRAIN: launch.length }];
  });
}

/** Degrees flown since the orbit last crossed the equator northwards. Exact enough to compare. */
function alongOrbit(satellite: Satellite, now: Date): number {
  const days = (now.getTime() - Date.parse(`${satellite.EPOCH}Z`)) / DAY;
  const angle =
    satellite.ARG_OF_PERICENTER + satellite.MEAN_ANOMALY + satellite.MEAN_MOTION * days * 360;
  return ((angle % 360) + 360) % 360;
}
