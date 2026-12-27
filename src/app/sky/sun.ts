import {
  Body,
  Observer,
  SearchAltitude,
  SearchHourAngle,
  SearchRiseSet,
  Seasons,
} from 'astronomy-engine';
import { Coordinates, sunAltitude } from './night';

const HALF_DAY = 43_200_000;
const DAY = 2 * HALF_DAY;
/** The upper edge of the Sun touches the horizon. */
const RISEN = -0.833;

/** Null where the Sun does not pass this height on that side of noon. */
export interface Stretch {
  start: Date | null;
  end: Date | null;
}

export interface SunDay {
  /** When the Sun stands highest. The day reaches from 12 hours before to 12 hours after. */
  noon: Date;
  noonAltitude: number;
  daylight: Stretch;
  /** Milliseconds, from 0 in polar night to a whole day. */
  length: number;
  /** Warm, low light. */
  golden: { morning: Stretch; evening: Stretch };
  /** Blue light just before sunrise and after sunset. */
  blue: { morning: Stretch; evening: Stretch };
  /** The Sun above 6 and 18 degrees below the horizon: the bright and the whole twilight. */
  bright: Stretch;
  twilight: Stretch;
}

/** The Sun's day at a place, the one whose noon is closest. */
export function sunDay(now: Date, place: Coordinates): SunDay {
  const observer = new Observer(place.latitude, place.longitude, 0);
  const noon = SearchHourAngle(Body.Sun, observer, 0, new Date(now.getTime() - HALF_DAY)).time.date;
  const midnight = new Date(noon.getTime() - HALF_DAY);

  const up = (altitude: number) =>
    SearchAltitude(Body.Sun, observer, 1, midnight, 0.5, altitude)?.date ?? null;
  const down = (altitude: number) =>
    SearchAltitude(Body.Sun, observer, -1, noon, 0.5, altitude)?.date ?? null;

  const daylight = {
    start: SearchRiseSet(Body.Sun, observer, 1, midnight, 0.5)?.date ?? null,
    end: SearchRiseSet(Body.Sun, observer, -1, noon, 0.5)?.date ?? null,
  };
  const noonAltitude = sunAltitude(noon, place);
  const first = daylight.start?.getTime() ?? midnight.getTime();
  const last = daylight.end?.getTime() ?? midnight.getTime() + DAY;
  return {
    noon,
    noonAltitude,
    daylight,
    length: noonAltitude > RISEN ? last - first : 0,
    golden: {
      morning: { start: up(-4), end: up(6) },
      evening: { start: down(6), end: down(-4) },
    },
    blue: {
      morning: { start: up(-6), end: up(-4) },
      evening: { start: down(-4), end: down(-6) },
    },
    bright: { start: up(-6), end: down(-6) },
    twilight: { start: up(-18), end: down(-18) },
  };
}

/** Milliseconds of daylight gained since the day before, negative while the days get shorter. */
export const gainedDaylight = (day: SunDay, place: Coordinates) =>
  day.length - sunDay(new Date(day.noon.getTime() - DAY), place).length;

export const SEASONS = ['march', 'june', 'september', 'december'] as const;
export type Season = (typeof SEASONS)[number];

/** The next equinox or solstice. */
export function nextSeason(now: Date): { season: Season; time: Date } {
  const year = now.getUTCFullYear();
  const turns = [year, year + 1].flatMap((each) => {
    const { mar_equinox, jun_solstice, sep_equinox, dec_solstice } = Seasons(each);
    return [mar_equinox, jun_solstice, sep_equinox, dec_solstice].map(({ date }, index) => ({
      season: SEASONS[index],
      time: date,
    }));
  });
  return turns.find(({ time }) => time > now)!;
}
