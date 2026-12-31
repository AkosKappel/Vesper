import {
  Body,
  Equator,
  Horizon,
  Observer,
  SearchAltitude,
  SearchHourAngle,
  SearchRiseSet,
} from 'astronomy-engine';

const DAY = 86_400_000;
/** The upper edge of the Sun or Moon touches the horizon, bent light included. */
export const HORIZON = -0.833;
/** Bright satellites can be seen once the Sun is this low. */
const DARK = -6;

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Span {
  start: Date;
  end: Date;
}

export interface Night extends Span {
  /** When it is dark enough for satellites, null in a bright summer night. */
  dark: Span | null;
}

/** A place where the Sun does not set at the moment. */
export interface NoNight {
  next: Date | null;
}

const observerAt = ({ latitude, longitude }: Coordinates) => new Observer(latitude, longitude, 0);

export function sunAltitude(time: Date, place: Coordinates): number {
  const observer = observerAt(place);
  const { ra, dec } = Equator(Body.Sun, time, observer, true, true);
  return Horizon(time, observer, ra, dec).altitude;
}

/** The night in progress, or by day the coming one. */
export function nightAt(now: Date, place: Coordinates): Night | NoNight {
  const observer = observerAt(place);
  const sunset = (from: Date, days: number) =>
    SearchRiseSet(Body.Sun, observer, -1, from, days)?.date ?? null;

  const isDay = sunAltitude(now, place) > HORIZON;
  let start = sunset(now, isDay ? 1 : -1);
  if (isDay && !start) return { next: sunset(now, 200) };

  let end = start && (SearchRiseSet(Body.Sun, observer, 1, start, 1)?.date ?? null);
  if (!start || !end) {
    // Polar night: from one noon to the next.
    start = SearchHourAngle(Body.Sun, observer, 0, now, -1).time.date;
    end = new Date(start.getTime() + DAY);
  }
  return { start, end, dark: darkness({ start, end }, place) };
}

function darkness({ start, end }: Span, place: Coordinates): Span | null {
  const crossing = (direction: 1 | -1, from: Date) => {
    const days = (end.getTime() - from.getTime()) / DAY;
    return SearchAltitude(Body.Sun, observerAt(place), direction, from, days, DARK)?.date ?? null;
  };

  const from = sunAltitude(start, place) < DARK ? start : crossing(-1, start);
  return from && { start: from, end: crossing(1, from) ?? end };
}

/** Calculated twice, a night can differ by a few milliseconds. */
export const sameNight = (a: Night | NoNight, b: Night | NoNight) =>
  'dark' in a && 'dark' in b && Math.abs(a.start.getTime() - b.start.getTime()) < 60_000;
