import { httpResource } from '@angular/common/http';
import { KpSpan } from '../sky/aurora';

const SPAN = 3 * 3_600_000;

/** Forecast of the American weather service for the next three days. */
export function spaceWeatherResource() {
  return httpResource<KpSpan[]>(
    () => 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json',
    { parse: parseSpaceWeather },
  );
}

export function parseSpaceWeather(answer: unknown): KpSpan[] {
  if (!Array.isArray(answer)) throw new Error('Unexpected space weather');
  return (answer as { time_tag?: unknown; kp?: unknown }[]).flatMap(({ time_tag: time, kp }) => {
    const start = Date.parse(`${time}Z`);
    return Number.isFinite(start) && typeof kp === 'number'
      ? [{ start: new Date(start), end: new Date(start + SPAN), kp }]
      : [];
  });
}
