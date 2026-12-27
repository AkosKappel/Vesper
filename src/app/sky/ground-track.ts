import {
  degreesLat,
  degreesLong,
  eciToGeodetic,
  gstime,
  jday,
  json2satrec,
  propagate,
  shadowFraction,
  sunPos,
} from 'satellite.js';
import { Satellite } from './satellite';

const STEP = 60_000;

/** The place straight below a satellite. */
export interface GroundPoint {
  time: Date;
  latitude: number;
  longitude: number;
  /** Kilometres above the ground. */
  height: number;
  /** In sunlight, not in the shadow of the Earth. */
  lit: boolean;
}

export interface GroundTrackRequest {
  satellite: Satellite;
  from: Date;
  minutes: number;
}

export function groundTrack({ satellite, from, minutes }: GroundTrackRequest): GroundPoint[] {
  const orbit = json2satrec({ ...satellite, ELEMENT_SET_NO: 0 });
  return Array.from({ length: minutes + 1 }, (_, index) => {
    const time = new Date(from.getTime() + index * STEP);
    const state = propagate(orbit, time);
    if (!state) return [];
    const { latitude, longitude, height } = eciToGeodetic(state.position, gstime(time));
    return [
      {
        time,
        latitude: degreesLat(latitude),
        longitude: degreesLong(longitude),
        height,
        lit: shadowFraction(sunPos(jday(time)).rsun, state.position) < 0.5,
      },
    ];
  }).flat();
}
