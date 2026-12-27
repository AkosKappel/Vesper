import { httpResource } from '@angular/common/http';

const NOAA = 'https://services.swpc.noaa.gov/json';
const DAY = 86_400_000;

/** A numbered group of sunspots. */
export interface SpotGroup {
  region: number;
  /** Degrees on the Sun, north and east of the middle of the side facing us. */
  latitude: number;
  longitude: number;
  spots: number;
  /** Millionths of the half of the Sun that faces us. */
  area: number;
  /** When it stood there. */
  time: Date;
}

export interface Flare {
  time: Date;
  /** A letter and a number: C is common, M strong, X very strong. */
  name: string;
  /** X-rays that reach the Earth, in watts per square metre. */
  strength: number;
}

/** The sunspots of today, by the American weather service. */
export function sunspotResource() {
  return httpResource<SpotGroup[]>(() => `${NOAA}/solar_regions.json`, { parse: parseSunspots });
}

/** The flares of the last seven days. */
export function flareResource() {
  return httpResource<Flare[]>(() => `${NOAA}/goes/primary/xray-flares-7-day.json`, {
    parse: parseFlares,
  });
}

type Row = Record<string, unknown>;

export function parseSunspots(answer: unknown): SpotGroup[] {
  const rows = list(answer);
  const last = rows
    .map(({ observed_date: day }) => String(day))
    .sort()
    .at(-1);
  // The positions hold for the end of the day.
  const time = new Date(Date.parse(`${last}T00:00:00Z`) + DAY);
  return rows
    .filter(({ observed_date: day }) => day === last)
    .flatMap(({ region, latitude, longitude, number_spots: spots, area }) => {
      const values = [region, latitude, longitude, spots, area];
      // Without a number the spots are gone and only a bright patch is left.
      if (!values.every((value) => typeof value === 'number') || !spots) return [];
      const [number, north, east, count, size] = values as number[];
      return [{ region: number, latitude: north, longitude: east, spots: count, area: size, time }];
    });
}

export function parseFlares(answer: unknown): Flare[] {
  return list(answer).flatMap(({ max_time: time, max_class: name, max_xrlong: strength }) => {
    const date = new Date(String(time));
    return typeof name === 'string' && typeof strength === 'number' && !isNaN(date.getTime())
      ? [{ time: date, name, strength }]
      : [];
  });
}

function list(answer: unknown): Row[] {
  if (!Array.isArray(answer)) throw new Error('Unexpected news of the Sun');
  return answer as Row[];
}
