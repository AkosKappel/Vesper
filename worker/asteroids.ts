import type { Asteroid } from '../src/app/data/asteroid';

const SOURCE = 'https://ssd-api.jpl.nasa.gov/cad.api?dist-max=20LD&fullname=true';
const DAY = 86_400;
const KM_PER_AU = 149_597_870.7;
/** The main page shows only the closest. */
const COUNT = 5;
/** Days of the long list. Small asteroids are found shortly before they pass, so most are past. */
const PAST = 30;
const COMING = 60;

interface CloseApproaches {
  fields?: string[];
  data?: (string | null)[][];
}

export function parseAsteroids({ fields, data }: CloseApproaches): Asteroid[] {
  if (!data) return [];
  if (!fields) throw new Error('JPL sent an unknown form of answer');

  return data
    .map((row) => {
      const value = (name: string) => row[fields.indexOf(name)] ?? '';
      return {
        name: value('fullname')
          .trim()
          .replace(/^\((.*)\)$/, '$1'),
        // "2026-Dec-29 12:22", about a minute ahead of UTC.
        time: new Date(`${value('cd').replaceAll('-', ' ')} UTC`).getTime(),
        distance: Number(value('dist') || NaN) * KM_PER_AU,
        speed: Math.round(Number(value('v_rel') || NaN) * 10) / 10,
        brightness: Number(value('h') || NaN),
      };
    })
    .filter(
      ({ name, time, distance, speed, brightness }) =>
        name && [time, distance, speed, brightness].every(Number.isFinite),
    )
    .map(({ name, time, distance, speed, brightness }) => ({
      name,
      time: new Date(time).toISOString(),
      distance: Math.round(distance),
      speed,
      ...size(brightness),
    }));
}

/** Diameter in metres from the brightness, for a very light and a very dark surface. */
function size(brightness: number): Pick<Asteroid, 'smallest' | 'largest'> {
  const diameter = (reflects: number) =>
    Math.round((1_329_000 / Math.sqrt(reflects)) * 10 ** (-brightness / 5));
  return { smallest: diameter(0.25), largest: diameter(0.05) };
}

/** The closest of the next seven days. */
export async function fetchClosest(): Promise<Asteroid[]> {
  return (await ask('date-min=now&date-max=%2B7&sort=dist')).slice(0, COUNT);
}

/** All of the last and the coming weeks, in order of time. */
export async function fetchAsteroids(): Promise<Asteroid[]> {
  const day = (days: number) => new Date(Date.now() + days * DAY * 1000).toISOString().slice(0, 10);
  return ask(`date-min=${day(-PAST)}&date-max=${day(COMING)}&sort=date`);
}

/**
 * Cloudflare keeps a good answer for a day, so JPL is asked rarely however many visitors there
 * are. An error is not kept: the next visitor asks again.
 */
async function ask(query: string): Promise<Asteroid[]> {
  const response = await fetch(`${SOURCE}&${query}`, {
    cf: { cacheTtlByStatus: { '200-299': DAY, '300-599': -1 }, cacheEverything: true },
  });
  if (!response.ok) throw new Error(`JPL answered with status ${response.status}`);
  return parseAsteroids(await response.json());
}
