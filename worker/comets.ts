import type { Comet } from '../src/app/sky/comets';

const DAY = 86_400;
const UNIX_EPOCH = 2_440_587.5;
/** Older orbits are too far off: jets of gas push comets around. */
const OLDEST = 1500;
/** Days before and after the closest point to the Sun in which a comet can be bright. */
const NEAR = 700;

const FIELDS = ['full_name', 'e', 'q', 'tp', 'i', 'om', 'w', 'M1', 'K1'] as const;

/** A piece that broke off, such as "C/2020 P4-C" or "73P/Schwassmann-Wachmann 3-BT". */
const isPiece = (name: string) => /-[A-Z]{1,2}( \(|$)/.test(name);

/** Comets whose brightness is known and that come close enough to the Sun these years. */
export function parseComets(
  { fields, data }: { fields?: string[]; data?: (string | null)[][] },
  now: number,
): Comet[] {
  if (!fields || !data) throw new Error('JPL sent an unknown form of answer');
  return data.flatMap((row) => {
    const [name, ...rest] = FIELDS.map((field) => row[fields.indexOf(field)]);
    const numbers = rest.map((value) => Number(value ?? NaN));
    if (!name || isPiece(name.trim()) || !numbers.every(Number.isFinite)) return [];
    const [eccentricity, perihelion, perihelionTime] = numbers;
    const [inclination, node, argument, magnitude, slope] = numbers.slice(3);
    // Those on short orbits come back, whenever they were last there.
    if (eccentricity > 0.95 && Math.abs(perihelionTime - now) > NEAR) return [];
    return [
      {
        name: name.trim(),
        eccentricity,
        perihelion,
        perihelionTime,
        inclination,
        node,
        argument,
        magnitude,
        slope,
      },
    ];
  });
}

/** Cloudflare keeps a good answer for a day, an error not at all. The address changes only once in a hundred days. */
export async function fetchComets(): Promise<Comet[]> {
  const today = Date.now() / 1000 / DAY + UNIX_EPOCH;
  const since = Math.floor((today - OLDEST) / 100) * 100;
  const limits = { AND: ['M1|DF', 'K1|DF', 'q|LT|4', `epoch|GT|${since}`] };
  const query = new URLSearchParams({
    fields: FIELDS.join(','),
    'sb-kind': 'c',
    'sb-cdata': JSON.stringify(limits),
  });
  const response = await fetch(`https://ssd-api.jpl.nasa.gov/sbdb_query.api?${query}`, {
    cf: { cacheTtlByStatus: { '200-299': DAY, '300-599': -1 }, cacheEverything: true },
  });
  if (!response.ok) throw new Error(`JPL answered with status ${response.status}`);
  return parseComets(await response.json(), today);
}
