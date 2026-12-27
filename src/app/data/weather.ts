import { httpResource } from '@angular/common/http';
import { Coordinates } from '../sky/night';

const HOUR = 3_600_000;

/** Values by hour since 1970. */
export type Hourly = ReadonlyMap<number, number>;

/** The names of Open-Meteo for what is used here. */
const FIELDS = {
  /** Percent of the sky that is covered, in total and by height. */
  clouds: 'cloud_cover',
  low: 'cloud_cover_low',
  middle: 'cloud_cover_mid',
  high: 'cloud_cover_high',
  /** Degrees Celsius with wind and humidity in mind. */
  feelsLike: 'apparent_temperature',
  /** Kilometres an hour. */
  wind: 'wind_speed_10m',
  /** Percent. */
  rain: 'precipitation_probability',
  /** Metres. */
  visibility: 'visibility',
};

export type Weather = Record<keyof typeof FIELDS, Hourly>;

export function weatherResource(place: () => Coordinates) {
  return httpResource<Weather>(
    () => ({
      url: 'https://api.open-meteo.com/v1/forecast',
      params: {
        latitude: place().latitude,
        longitude: place().longitude,
        hourly: Object.values(FIELDS).join(),
        timeformat: 'unixtime',
        past_days: 1,
        forecast_days: 7,
      },
    }),
    { parse: parseWeather },
  );
}

export function parseWeather(answer: unknown): Weather {
  const hourly = (answer as { hourly?: Record<string, unknown> }).hourly ?? {};
  const { time } = hourly;
  if (!Array.isArray(time) || !Array.isArray(hourly[FIELDS.clouds]))
    throw new Error('Unexpected forecast');

  const byHour = (values: unknown): Hourly =>
    new Map(
      time.flatMap((seconds, index) => {
        const value = Array.isArray(values) ? values[index] : null;
        return typeof seconds === 'number' && typeof value === 'number'
          ? [[(seconds * 1000) / HOUR, value] as const]
          : [];
      }),
    );
  return Object.fromEntries(
    Object.entries(FIELDS).map(([name, field]) => [name, byHour(hourly[field])]),
  ) as Weather;
}

export function valueAt(values: Hourly | undefined, time: Date): number | null {
  return values?.get(Math.round(time.getTime() / HOUR)) ?? null;
}

/** The fewest clouds between two moments, leaving out what is already over. */
export function clearestCover(
  clouds: Hourly | undefined,
  start: Date,
  end: Date,
  now: Date,
): number | null {
  const covers = [];
  const from = Math.max(start.getTime(), now.getTime());
  for (let time = from; time <= end.getTime(); time += HOUR) {
    const cover = valueAt(clouds, new Date(time));
    if (cover !== null) covers.push(cover);
  }
  return covers.length ? Math.min(...covers) : null;
}
