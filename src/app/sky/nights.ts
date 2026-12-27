import { Coordinates, Night, nightAt } from './night';
import { Pass } from './pass';
import { findPasses } from './passes';
import { Satellite } from './satellite';

const DAY = 86_400_000;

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
    const night = nightAt(new Date(tonight.getTime() + (index + 1) * DAY), place);
    if (!('dark' in night) || !night.dark) return [];
    return [{ night, passes: findPasses({ satellites, place, dark: night.dark }) }];
  }).flat();
}
