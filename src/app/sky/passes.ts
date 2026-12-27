import {
  degreesToRadians,
  ecfToLookAngles,
  eciToEcf,
  gstime,
  jday,
  json2satrec,
  propagate,
  radiansToDegrees,
  SatRec,
  shadowFraction,
  sunPos,
} from 'satellite.js';
import { Coordinates, Span, sunAltitude } from './night';
import { Pass, SkyPoint } from './pass';
import { Satellite } from './satellite';

const LOWEST = 10;
const STEP = 30_000;
const TRACK_STEP = 5_000;
const SHORTEST = 30_000;
/**
 * Degrees a minute, more than any satellite can move as seen from the Earth's centre. Below the
 * horizon it climbs no faster than that, so the steps it needs to get there can be skipped.
 */
const FASTEST = 6.5;

export interface PassRequest {
  satellites: Satellite[];
  place: Coordinates;
  /** Must be dark all the time: the height of the Sun is not checked again. */
  dark: Span;
}

/** What is the same for every satellite at one moment. */
interface Moment {
  time: Date;
  siderealTime: ReturnType<typeof gstime>;
  sun: ReturnType<typeof sunPos>['rsun'];
}

function momentAt(time: number): Moment {
  const date = new Date(time);
  return { time: date, siderealTime: gstime(date), sun: sunPos(jday(date)).rsun };
}

/** Every stretch in which a satellite is high enough and in sunlight, in order of time. */
export function findPasses({ satellites, place, dark }: PassRequest): Pass[] {
  const observer = {
    latitude: degreesToRadians(place.latitude),
    longitude: degreesToRadians(place.longitude),
    height: 0,
  };
  const from = dark.start.getTime();
  const to = dark.end.getTime();
  const moments: Moment[] = [];
  for (let time = from; time < to; time += STEP) moments.push(momentAt(time));
  moments.push(momentAt(to));

  const look = (orbit: SatRec, moment: Moment): SkyPoint & { visible: boolean } => {
    const state = propagate(orbit, moment.time);
    if (!state) return { time: moment.time, azimuth: 0, altitude: -90, visible: false };

    const angles = ecfToLookAngles(observer, eciToEcf(state.position, moment.siderealTime));
    const altitude = radiansToDegrees(angles.elevation);
    return {
      time: moment.time,
      azimuth: radiansToDegrees(angles.azimuth),
      altitude,
      visible: altitude >= LOWEST && shadowFraction(moment.sun, state.position) < 0.5,
    };
  };

  /** The visible moment closest to the change between two steps, to the second. */
  const edge = (orbit: SatRec, visible: number, hidden: number): number => {
    while (Math.abs(visible - hidden) > 1000) {
      const middle = (visible + hidden) / 2;
      if (look(orbit, momentAt(middle)).visible) visible = middle;
      else hidden = middle;
    }
    return visible;
  };

  const describe = (satellite: Satellite, orbit: SatRec, start: number, end: number): Pass => {
    const track: SkyPoint[] = [];
    for (let time = start; time < end; time += TRACK_STEP) track.push(point(orbit, time));
    track.push(point(orbit, end));
    const highest = track.reduce((best, next) => (next.altitude > best.altitude ? next : best));
    return {
      id: `${satellite.NORAD_CAT_ID}-${Math.round(start / 60_000)}`,
      satellite: satellite.NORAD_CAT_ID,
      name: satellite.OBJECT_NAME,
      train: satellite.TRAIN,
      start: track[0],
      highest,
      end: track[track.length - 1],
      track,
      sunAltitude: sunAltitude(highest.time, place),
    };
  };

  const point = (orbit: SatRec, at: number): SkyPoint => {
    const { time, azimuth, altitude } = look(orbit, momentAt(at));
    return { time, azimuth, altitude };
  };

  const passes = satellites.flatMap((satellite) => {
    const orbit = json2satrec({ ...satellite, ELEMENT_SET_NO: 0 });
    const found: Pass[] = [];
    let start: number | null = null;

    for (let index = 0; index < moments.length; index++) {
      const time = moments[index].time.getTime();
      const { visible, altitude } = look(orbit, moments[index]);
      if (visible && start === null) {
        start = index === 0 ? time : edge(orbit, time, time - STEP);
      }
      const last = index === moments.length - 1;
      if (start !== null && (!visible || last)) {
        const previous = moments[index - 1]?.time.getTime() ?? time;
        const end = visible ? time : edge(orbit, previous, time);
        if (end - start >= SHORTEST) found.push(describe(satellite, orbit, start, end));
        start = null;
      }
      if (altitude < 0) index += Math.floor(((-altitude / FASTEST) * 60_000) / STEP);
    }
    return found;
  });

  return passes.sort((a, b) => a.start.time.getTime() - b.start.time.getTime());
}
