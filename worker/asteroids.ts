import type { Asteroid } from '../src/app/data/asteroid';

const SOURCE =
  'https://ssd-api.jpl.nasa.gov/cad.api?date-min=now&date-max=%2B7&dist-max=20LD&sort=dist&fullname=true';
const DAY = 86_400;
const KM_PER_AU = 149_597_870.7;
/** Answers are longer when many asteroids pass, but only the closest are interesting. */
const COUNT = 5;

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
        brightness: Number(value('h') || NaN),
      };
    })
    .filter(
      ({ name, time, distance, brightness }) =>
        name && [time, distance, brightness].every(Number.isFinite),
    )
    .slice(0, COUNT)
    .map(({ name, time, distance, brightness }) => ({
      name,
      time: new Date(time).toISOString(),
      distance: Math.round(distance),
      ...size(brightness),
    }));
}

/** Diameter in metres from the brightness, for a very light and a very dark surface. */
function size(brightness: number): Pick<Asteroid, 'smallest' | 'largest'> {
  const diameter = (reflects: number) =>
    Math.round((1_329_000 / Math.sqrt(reflects)) * 10 ** (-brightness / 5));
  return { smallest: diameter(0.25), largest: diameter(0.05) };
}

/** Cloudflare keeps the answer for a day, so JPL is asked rarely however many visitors there are. */
export async function fetchAsteroids(): Promise<Asteroid[]> {
  const response = await fetch(SOURCE, { cf: { cacheTtl: DAY, cacheEverything: true } });
  if (!response.ok) throw new Error(`JPL answered with status ${response.status}`);
  return parseAsteroids(await response.json());
}
