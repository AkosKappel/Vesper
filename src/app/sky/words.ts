import { entersShadow, leavesShadow, Pass, PassForecast } from './pass';

const DIRECTIONS = [
  'north',
  'north-east',
  'east',
  'south-east',
  'south',
  'south-west',
  'west',
  'north-west',
];

export function direction(azimuth: number): string {
  return DIRECTIONS[Math.round((((azimuth % 360) + 360) % 360) / 45) % 8];
}

export function height(altitude: number): string {
  if (altitude < 25) return 'low';
  if (altitude < 50) return 'halfway up';
  if (altitude < 75) return 'high';
  return 'almost overhead';
}

export function clouds(cover: number | null): string {
  if (cover === null) return 'Clouds unknown';
  if (cover < 25) return 'Clear sky';
  if (cover < 70) return 'Some clouds';
  return 'Probably hidden';
}

export function clock(time: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(
    time,
  );
}

export function calendarDay(time: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone }).format(time);
}

const STATIONS = new Map([
  [25544, 'Space station'],
  [48274, 'Chinese space station'],
]);

/** Space stations are far brighter than everything else in the list. */
export const isStation = ({ satellite }: Pass) => STATIONS.has(satellite);

export function passName({ satellite, name }: Pass): string {
  const station = STATIONS.get(satellite);
  if (station) return station;
  if (satellite === 20580) return 'Hubble telescope';
  return name.endsWith(' R/B') ? `Rocket stage ${name.slice(0, -4)}` : `Satellite ${name}`;
}

/** Tells someone outside where to look, from the first moment to the last. */
export function instruction(pass: Pass, timeZone: string): string {
  const { start, highest, end } = pass;
  const minutes = Math.max(1, Math.round((end.time.getTime() - start.time.getTime()) / 60_000));
  const duration = minutes === 1 ? 'a minute' : `${minutes} minutes`;
  const last = entersShadow(pass)
    ? `It fades into the Earth's shadow in the ${direction(end.azimuth)}`
    : `It sinks in the ${direction(end.azimuth)}`;
  const first = leavesShadow(pass)
    ? `Look ${direction(start.azimuth)}, ${height(start.altitude)}, at ${clock(start.time, timeZone)}. It lights up there as it leaves the Earth's shadow.`
    : `Look ${direction(start.azimuth)} at ${clock(start.time, timeZone)}.`;

  const climbs = highest.altitude - start.altitude > 5;
  const path = highest.altitude < 25 ? 'stays low' : `climbs ${height(highest.altitude)}`;
  const middle = climbs ? ` It ${path} in the ${direction(highest.azimuth)}.` : '';
  return `${first}${middle} ${last}, ${duration} later.`;
}

export function summary({ highest, cloudCover }: PassForecast): string {
  return `${clouds(cloudCover)}, ${height(highest.altitude)} in the ${direction(highest.azimuth)}`;
}
