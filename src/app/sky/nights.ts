import { Coordinates, Night, nightAt } from './night';
import { Pass } from './pass';
import { findPasses } from './passes';
import { Satellite } from './satellite';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export interface NightsRequest {
  satellites: Satellite[];
  place: Coordinates;
  tonight: Date;
  count: number;
}

export interface ComingNight {
  night: Night;
  passes: Pass[];
}

/** The nights after tonight. Those without darkness are left out. */
export function findNights({ satellites, place, tonight, count }: NightsRequest): ComingNight[] {
  return Array.from({ length: count }, (_, index) => {
    // An hour later, because the next night may start a little later than this one.
    const night = nightAt(new Date(tonight.getTime() + (index + 1) * DAY + HOUR), place);
    if (!('dark' in night) || !night.dark) return [];
    return [{ night, passes: findPasses({ satellites, place, dark: night.dark }) }];
  }).flat();
}
