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
