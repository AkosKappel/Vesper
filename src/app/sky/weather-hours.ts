import type { Weather } from '../data/weather';
import { Span } from './night';

const HOUR = 3_600_000;
/** From here on, clouds probably hide what one wants to see. */
const COVERED = 70;
/** Percent that make no difference to the eye. */
const SIMILAR = 15;

export type WeatherHour = { time: Date } & Record<keyof Weather, number | null>;

/** The hours of a night with a cloud forecast, without those that are over. */
export function weatherHours(weather: Weather, night: Span, now: Date): WeatherHour[] {
  const hours: WeatherHour[] = [];
  const from = Math.max(night.start.getTime(), now.getTime());
  for (let hour = Math.floor(from / HOUR); hour * HOUR < night.end.getTime(); hour++) {
    if (!weather.clouds.has(hour)) continue;
    const values = Object.entries(weather).map(([name, byHour]) => [
      name,
      byHour.get(hour) ?? null,
    ]);
    hours.push({ time: new Date(hour * HOUR), ...Object.fromEntries(values) });
  }
  return hours;
}

/** The longest stretch about as clear as the clearest hour, null when all are covered. */
export function clearestHours(hours: WeatherHour[]): WeatherHour[] | null {
  const least = Math.min(...hours.map(({ clouds }) => clouds ?? 100));
  if (least >= COVERED) return null;
  const stretches: WeatherHour[][] = [[]];
  for (const hour of hours) {
    const cover = hour.clouds ?? 100;
    if (cover <= least + SIMILAR && cover < COVERED) stretches[0].push(hour);
    else if (stretches[0].length) stretches.unshift([]);
  }
  return stretches.reduce((best, next) => (next.length >= best.length ? next : best));
}
