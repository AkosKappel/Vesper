import type { Asteroid } from '../data/asteroid';

export const MOON_DISTANCE = 384_400;

export const SORTS = ['date', 'closest', 'largest', 'fastest'] as const;
export interface Choice {
  when: 'coming' | 'past';
  sort: (typeof SORTS)[number];
  /** Metres across, at least. */
  size: number;
  /** Distances of the Moon, at most. */
  within: number;
}

/** Between the limits of the estimate, by factors and not by metres. */
export const middleSize = ({ smallest, largest }: Asteroid) => Math.sqrt(smallest * largest);

export function chooseAsteroids(
  asteroids: Asteroid[],
  { when, sort, size, within }: Choice,
  now: Date,
): Asteroid[] {
  const time = (asteroid: Asteroid) => Date.parse(asteroid.time);
  const compare: Record<Choice['sort'], (a: Asteroid, b: Asteroid) => number> = {
    // The nearest in time first, in both directions.
    date: (a, b) => (when === 'past' ? time(b) - time(a) : time(a) - time(b)),
    closest: (a, b) => a.distance - b.distance,
    largest: (a, b) => middleSize(b) - middleSize(a),
    fastest: (a, b) => b.speed - a.speed,
  };
  return asteroids
    .filter(
      (asteroid) =>
        time(asteroid) < now.getTime() === (when === 'past') &&
        middleSize(asteroid) >= size &&
        asteroid.distance <= within * MOON_DISTANCE,
    )
    .sort(compare[sort]);
}

/** Things everyone knows, with their width and height in metres. */
export const THINGS = {
  bus: [12, 3],
  pitch: [105, 68],
  tower: [125, 330],
} as const;
export type Thing = keyof typeof THINGS;

/** The one whose longer side is closest to the asteroid. */
export function similarThing(asteroid: Asteroid): Thing {
  const difference = (thing: Thing) =>
    Math.abs(Math.log(Math.max(...THINGS[thing]) / middleSize(asteroid)));
  return (Object.keys(THINGS) as Thing[]).reduce((best, next) =>
    difference(next) < difference(best) ? next : best,
  );
}
