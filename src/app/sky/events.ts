import {
  AngleBetween,
  Body,
  EclipseKind,
  GeoVector,
  Horizon,
  Illumination,
  NextLunarEclipse,
  Observer,
  SearchLocalSolarEclipse,
  SearchLunarEclipse,
  SearchSunLongitude,
} from 'astronomy-engine';
import { Light, PLANETS, positionOf } from './bodies';
import { Coordinates, nightAt } from './night';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Eclipses are rare and worth planning, the rest only fills the next weeks. */
const ECLIPSES_WITHIN = 366 * DAY;
const OTHERS_WITHIN = 60 * DAY;

/**
 * The strongest yearly showers, from table 5 of the calendar of the International Meteor
 * Organization for 2027: longitude of the Sun at the maximum (J2000), direction the meteors come
 * from (right ascension and declination in degrees) and meteors an hour under a perfect sky.
 */
const SHOWERS = {
  quadrantids: { sun: 283.15, ra: 230, dec: 49, rate: 80 },
  lyrids: { sun: 32.32, ra: 271, dec: 34, rate: 18 },
  etaAquariids: { sun: 45.5, ra: 338, dec: -1, rate: 50 },
  deltaAquariids: { sun: 128, ra: 340, dec: -16, rate: 25 },
  perseids: { sun: 140, ra: 48, dec: 58, rate: 110 },
  orionids: { sun: 208, ra: 95, dec: 16, rate: 20 },
  leonids: { sun: 235.27, ra: 152, dec: 22, rate: 15 },
  geminids: { sun: 262.2, ra: 112, dec: 33, rate: 150 },
  ursids: { sun: 270.7, ra: 217, dec: 76, rate: 10 },
};
export type Shower = keyof typeof SHOWERS;

export type SkyEvent = { time: Date } & (
  | { kind: 'solar-eclipse'; covered: number }
  | { kind: 'lunar-eclipse'; total: boolean }
  | { kind: 'shower'; shower: Shower; rate: number; moonlight: boolean }
  | { kind: 'pair'; pair: [Light, Light]; degrees: number; azimuth: number }
);

export interface EventsRequest {
  from: Date;
  place: Coordinates;
}

/** What is worth waiting for at this place, in order of time. */
export function findEvents({ from, place }: EventsRequest): SkyEvent[] {
  return [...eclipses(from, place), ...showers(from, place), ...pairs(from, place)].sort(
    (a, b) => a.time.getTime() - b.time.getTime(),
  );
}

function eclipses(from: Date, place: Coordinates): SkyEvent[] {
  const until = from.getTime() + ECLIPSES_WITHIN;
  const events: SkyEvent[] = [];

  const solar = SearchLocalSolarEclipse(from, new Observer(place.latitude, place.longitude, 0));
  const { time, altitude } = solar.peak;
  if (time.date.getTime() < until && altitude > 0 && solar.obscuration > 0.02) {
    events.push({ kind: 'solar-eclipse', time: time.date, covered: solar.obscuration });
  }

  let lunar = SearchLunarEclipse(from);
  while (lunar.peak.date.getTime() < until) {
    // A penumbral eclipse is too weak to notice.
    const visible = positionOf('Moon', lunar.peak.date, place).altitude > 0;
    if (visible && lunar.kind !== EclipseKind.Penumbral) {
      const total = lunar.kind === EclipseKind.Total;
      events.push({ kind: 'lunar-eclipse', time: lunar.peak.date, total });
    }
    lunar = NextLunarEclipse(lunar.peak);
  }
  return events;
}

function showers(from: Date, place: Coordinates): SkyEvent[] {
  const observer = new Observer(place.latitude, place.longitude, 0);
  // The table counts from the equinox of 2000, the library from that of the date.
  const precession = ((from.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * DAY)) * 0.01397;

  return (Object.keys(SHOWERS) as Shower[]).flatMap((shower) => {
    const { sun, ra, dec, rate } = SHOWERS[shower];
    const peak = SearchSunLongitude((sun + precession) % 360, from, OTHERS_WITHIN / DAY)?.date;
    if (!peak) return [];
    // The night around the maximum, or the one that ended just before it.
    const night = nightAt(new Date(peak.getTime() - 6 * HOUR), place);
    if (!('dark' in night) || !night.dark) return [];

    let best = { time: night.dark.start, altitude: -90 };
    for (
      let time = night.dark.start.getTime();
      time <= night.dark.end.getTime();
      time += HOUR / 2
    ) {
      const { altitude } = Horizon(new Date(time), observer, ra / 15, dec);
      if (altitude > best.altitude) best = { time: new Date(time), altitude };
    }
    const visible = rate * Math.sin((best.altitude * Math.PI) / 180);
    if (visible < 5) return [];

    const moonlight =
      Illumination(Body.Moon, best.time).phase_fraction > 0.4 &&
      positionOf('Moon', best.time, place).altitude > 0;
    return [{ kind: 'shower', shower, time: best.time, rate: visible, moonlight }];
  });
}

/** The Moon or two planets close together while it is dark. */
function pairs(from: Date, place: Coordinates): SkyEvent[] {
  const lights: Light[] = ['Moon', ...PLANETS];
  const couples = lights.flatMap((a, index) =>
    lights.slice(index + 1).map((b): [Light, Light] => [a, b]),
  );
  const found: (SkyEvent & { kind: 'pair' })[] = [];

  for (const time of darkHours(from, place)) {
    const directions = new Map(lights.map((light) => [light, GeoVector(Body[light], time, true)]));
    for (const pair of couples) {
      const [a, b] = pair;
      const degrees = AngleBetween(directions.get(a)!, directions.get(b)!);
      if (degrees > (a === 'Moon' ? 5 : 2)) continue;
      const [first, second] = pair.map((light) => positionOf(light, time, place));
      if (Math.min(first.altitude, second.altitude) < 8) continue;

      // Neighbouring nights belong to the same meeting: the closest moment counts.
      const same = found.findIndex(
        (event) =>
          event.pair.join() === pair.join() && time.getTime() - event.time.getTime() < 10 * DAY,
      );
      const event = { kind: 'pair', time, pair, degrees, azimuth: first.azimuth } as const;
      if (same === -1) found.push(event);
      else if (degrees < found[same].degrees) found[same] = event;
    }
  }
  return found;
}

function darkHours(from: Date, place: Coordinates): Date[] {
  return Array.from({ length: OTHERS_WITHIN / DAY }, (_, day) => {
    const night = nightAt(new Date(from.getTime() + day * DAY), place);
    if (!('dark' in night) || !night.dark) return [];
    const { start, end } = night.dark;
    const count = Math.floor((end.getTime() - start.getTime()) / HOUR) + 1;
    return Array.from({ length: count }, (_, hour) => new Date(start.getTime() + hour * HOUR));
  }).flat();
}
