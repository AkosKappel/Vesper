import type { Satellite } from '../src/app/sky/satellite';

const SOURCE = 'https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=csv';

const TEXT = ['OBJECT_NAME', 'OBJECT_ID', 'EPOCH'];
const NUMBERS = [
  'MEAN_MOTION',
  'ECCENTRICITY',
  'INCLINATION',
  'RA_OF_ASC_NODE',
  'ARG_OF_PERICENTER',
  'MEAN_ANOMALY',
  'NORAD_CAT_ID',
  'BSTAR',
  'MEAN_MOTION_DOT',
  'MEAN_MOTION_DDOT',
];

/** Reads the CSV and drops incomplete rows. The file has no quoted fields. */
export function parseSatellites(csv: string): Satellite[] {
  const [header, ...rows] = csv.trim().split(/\r?\n/);
  const columns = header.split(',');
  const satellites = rows.map((row) => {
    const values = row.split(',');
    const value = (name: string) => values[columns.indexOf(name)] ?? '';
    return Object.fromEntries([
      ...TEXT.map((name) => [name, value(name)]),
      ...NUMBERS.map((name) => [name, value(name) === '' ? NaN : Number(value(name))]),
    ]);
  });

  return satellites.filter(
    (satellite) =>
      TEXT.every((name) => satellite[name]) &&
      NUMBERS.every((name) => Number.isFinite(satellite[name])),
  ) as unknown as Satellite[];
}

/** One attempt only: CelesTrak blocks addresses that repeat failed requests. */
export async function fetchSatellites(): Promise<Satellite[]> {
  const response = await fetch(SOURCE);
  if (!response.ok) throw new Error(`CelesTrak answered with status ${response.status}`);

  const satellites = parseSatellites(await response.text());
  if (satellites.length === 0) throw new Error('CelesTrak sent no satellites');
  return satellites;
}
