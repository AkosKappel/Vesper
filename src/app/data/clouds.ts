import { httpResource } from '@angular/common/http';
import { Coordinates } from '../sky/night';

const HOUR = 3_600_000;

/** Percent of the sky that is covered, by hour since 1970. */
export type CloudForecast = ReadonlyMap<number, number>;

export function cloudResource(place: () => Coordinates) {
  return httpResource<CloudForecast>(
    () => ({
      url: 'https://api.open-meteo.com/v1/forecast',
      params: {
        latitude: place().latitude,
        longitude: place().longitude,
        hourly: 'cloud_cover',
        timeformat: 'unixtime',
        past_days: 1,
        forecast_days: 3,
      },
    }),
    { parse: parseClouds },
  );
}

export function parseClouds(answer: unknown): CloudForecast {
  const { time, cloud_cover: cover } =
    (answer as { hourly?: { time?: unknown[]; cloud_cover?: unknown[] } }).hourly ?? {};
  if (!Array.isArray(time) || !Array.isArray(cover)) throw new Error('Unexpected forecast');

  return new Map(
    time.flatMap((seconds, index) => {
      const percent = cover[index];
      return typeof seconds === 'number' && typeof percent === 'number'
        ? [[(seconds * 1000) / HOUR, percent] as const]
        : [];
    }),
  );
}

export function cloudCoverAt(forecast: CloudForecast | undefined, time: Date): number | null {
  return forecast?.get(Math.round(time.getTime() / HOUR)) ?? null;
}

/** The lowest forecast between two moments, leaving out what is already over. */
export function clearestCover(
  forecast: CloudForecast | undefined,
  start: Date,
  end: Date,
  now: Date,
): number | null {
  const covers = [];
  const from = Math.max(start.getTime(), now.getTime());
  for (let time = from; time <= end.getTime(); time += HOUR) {
    const cover = cloudCoverAt(forecast, new Date(time));
    if (cover !== null) covers.push(cover);
  }
  return covers.length ? Math.min(...covers) : null;
}
