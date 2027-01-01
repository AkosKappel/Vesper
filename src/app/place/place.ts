import { Params } from '@angular/router';
import { Coordinates } from '../sky/night';
import { recall, remember } from '../storage';

export interface Place extends Coordinates {
  /** Null when the device's location is used. */
  name: string | null;
  timeZone: string;
}

const KEY = 'places';
const MOST = 6;

/** About a kilometre: enough for the sky, too little to find a home. */
const round = (degrees: number) => Math.round(degrees * 100) / 100;

export function toParams({ name, latitude, longitude, timeZone }: Place): Params {
  return {
    ...(name && { name }),
    lat: round(latitude),
    lon: round(longitude),
    tz: timeZone,
  };
}

/** Reads a place from an address or from storage. Null when anything is missing or impossible. */
export function fromParams(params: Params): Place | null {
  const { name, lat, lon, tz } = params;
  const latitude = coordinate(lat, 90);
  const longitude = coordinate(lon, 180);
  if (latitude === null || longitude === null || !isTimeZone(tz)) return null;
  return { name: String(name ?? '').slice(0, 80) || null, latitude, longitude, timeZone: tz };
}

function coordinate(value: unknown, limit: number): number | null {
  const degrees = value === '' || value == null ? NaN : Number(value);
  return Math.abs(degrees) <= limit ? round(degrees) : null;
}

function isTimeZone(value: unknown): value is string {
  if (typeof value !== 'string' || !value) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/** The places used last, newest first. */
export function recentPlaces(): Place[] {
  try {
    const saved: unknown = JSON.parse(recall(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.flatMap((params) => fromParams(params ?? {}) ?? []) : [];
  } catch {
    return [];
  }
}

export function rememberPlace(place: Place): void {
  save([place, ...recentPlaces().filter((other) => !isSamePlace(other, place))].slice(0, MOST));
}

export function forgetPlace(place: Place): void {
  save(recentPlaces().filter((other) => !isSamePlace(other, place)));
}

const save = (places: Place[]) => remember(KEY, JSON.stringify(places.map(toParams)));

const isSamePlace = (a: Place, b: Place) =>
  round(a.latitude) === round(b.latitude) && round(a.longitude) === round(b.longitude);
