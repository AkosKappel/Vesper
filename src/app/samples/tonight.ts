import { Pass, SkyPoint } from '../sky/pass';

// Invented evening for building the interface. Real data replaces it with F-05 and F-08.

interface Flight {
  id: string;
  name: string;
  highestAt: string;
  azimuth: number;
  altitude: number;
  /** 1 when it moves clockwise (to the right), -1 the other way. */
  way: 1 | -1;
  /** Minutes from the horizon limit of 10 degrees to the highest point. */
  climb: number;
  /** Share of the descent that is seen before it fades. */
  seen?: number;
  cloudCover: number | null;
  sunAltitude: number;
}

/** A straight flight at constant height, which is close enough to look right. */
function sample(flight: Flight): Pass {
  const slope = Math.tan((flight.altitude * Math.PI) / 180);
  const reach = Math.sqrt((slope / Math.tan((10 * Math.PI) / 180)) ** 2 - 1);
  const seen = flight.seen ?? 1;
  const track: SkyPoint[] = Array.from({ length: 481 }, (_, index) => {
    const along = -1 + (index / 480) * (1 + seen);
    const distance = along * reach;
    return {
      time: new Date(Date.parse(flight.highestAt) + along * flight.climb * 60_000),
      azimuth: flight.azimuth + (flight.way * Math.atan(distance) * 180) / Math.PI,
      altitude: (Math.atan(slope / Math.hypot(1, distance)) * 180) / Math.PI,
    };
  });
  const highest = track.reduce((best, point) => (point.altitude > best.altitude ? point : best));

  return {
    id: flight.id,
    name: flight.name,
    start: track[0],
    highest,
    end: track[track.length - 1],
    track,
    fades: seen < 1,
    cloudCover: flight.cloudCover,
    sunAltitude: flight.sunAltitude,
  };
}

export const SAMPLE_NIGHT = {
  place: 'Bratislava',
  timeZone: 'Europe/Bratislava',
  headline: 'Step outside at 17:42.',
  detail: 'The space station crosses high in the south, and the sky should be clear.',
  passes: [
    sample({
      id: 'iss-1',
      name: 'Space station',
      highestAt: '2026-12-27T16:45:20Z',
      azimuth: 172,
      altitude: 64,
      way: -1,
      climb: 3.3,
      cloudCover: 10,
      sunAltitude: -14,
    }),
    sample({
      id: 'hubble',
      name: 'Hubble telescope',
      highestAt: '2026-12-27T17:08:00Z',
      azimuth: 184,
      altitude: 19,
      way: -1,
      climb: 2.4,
      cloudCover: 20,
      sunAltitude: -17,
    }),
    sample({
      id: 'iss-2',
      name: 'Space station',
      highestAt: '2026-12-27T18:22:10Z',
      azimuth: 338,
      altitude: 41,
      way: 1,
      climb: 3.1,
      seen: 0.12,
      cloudCover: 45,
      sunAltitude: -29,
    }),
    sample({
      id: 'css',
      name: 'Chinese space station',
      highestAt: '2026-12-28T04:51:00Z',
      azimuth: 205,
      altitude: 83,
      way: -1,
      climb: 3.2,
      cloudCover: 90,
      sunAltitude: -16,
    }),
  ],
};
