import { httpResource } from '@angular/common/http';

const NOISE = 4;

/** One value for each degree: from the date line to the east, from the south pole to the north. */
export const OVAL = { width: 360, height: 181 };

/** Where polar lights are right now, from 0 to 100, by the American weather service. */
export function auroraOvalResource(wanted: () => boolean) {
  return httpResource<Uint8Array>(
    () => (wanted() ? 'https://services.swpc.noaa.gov/json/ovation_aurora_latest.json' : undefined),
    { parse: parseAuroraOval },
  );
}

export function parseAuroraOval(answer: unknown): Uint8Array {
  const { coordinates } = answer as { coordinates?: unknown };
  if (!Array.isArray(coordinates)) throw new Error('Unexpected polar lights');
  const oval = new Uint8Array(OVAL.width * OVAL.height);
  for (const [longitude, latitude, strength] of coordinates as number[][]) {
    const index = (latitude + 90) * OVAL.width + ((longitude + 180) % 360);
    // Low values are noise: they also stand where no lights are ever seen.
    if (index in oval && strength > NOISE) oval[index] = strength - NOISE;
  }
  return oval;
}
