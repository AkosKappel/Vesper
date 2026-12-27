import { httpResource } from '@angular/common/http';
import { Coordinates } from '../sky/night';

const HOUR = 3_600_000;

/** Values by hour since 1970. */
export type Hourly = ReadonlyMap<number, number>;

export interface Weather {
  /** Percent of the sky that is covered. */
  clouds: Hourly;
  /** Degrees Celsius with wind and humidity in mind. */
  feelsLike: Hourly;
}

export function weatherResource(place: () => Coordinates) {
  return httpResource<Weather>(
    () => ({
      url: 'https://api.open-meteo.com/v1/forecast',
      params: {
        latitude: place().latitude,
        longitude: place().longitude,
        hourly: 'cloud_cover,apparent_temperature',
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
  const { time, cloud_cover: clouds, apparent_temperature: feelsLike } = hourly;
  if (!Array.isArray(time) || !Array.isArray(clouds)) throw new Error('Unexpected forecast');

  const byHour = (values: unknown): Hourly =>
    new Map(
      time.flatMap((seconds, index) => {
        const value = Array.isArray(values) ? values[index] : null;
        return typeof seconds === 'number' && typeof value === 'number'
          ? [[(seconds * 1000) / HOUR, value] as const]
          : [];
      }),
    );
  return { clouds: byHour(clouds), feelsLike: byHour(feelsLike) };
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
