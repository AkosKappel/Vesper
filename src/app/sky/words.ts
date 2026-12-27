import { Messages } from '../language/en';
import { entersShadow, leavesShadow, Pass, PassForecast } from './pass';

/** One of eight directions, clockwise from north. */
export function direction(azimuth: number): number {
  return Math.round((((azimuth % 360) + 360) % 360) / 45) % 8;
}

export function height(altitude: number, { heights }: Messages): string {
  if (altitude < 25) return heights[0];
  if (altitude < 50) return heights[1];
  if (altitude < 75) return heights[2];
  return heights[3];
}

export function cloudLevel(cover: number | null): keyof Messages['clouds'] {
  if (cover === null) return 'unknown';
  if (cover < 25) return 'clear';
  if (cover < 70) return 'some';
  return 'covered';
}

/** The same in every language: 24 hours with two digits. */
export function clock(time: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(
    time,
  );
}

export function calendarDay(time: Date, timeZone: string, { locale }: Messages): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone }).format(time);
}

export const STATION = 25544;
export const CHINESE_STATION = 48274;
const HUBBLE = 20580;

/** Space stations are far brighter than everything else in the list. */
export const isStation = ({ satellite }: Pass) =>
  satellite === STATION || satellite === CHINESE_STATION;

export function passName({ satellite, name }: Pass, { names }: Messages): string {
  if (satellite === STATION) return names.station;
  if (satellite === CHINESE_STATION) return names.chineseStation;
  if (satellite === HUBBLE) return names.hubble;
  return name.endsWith(' R/B') ? names.rocket(name.slice(0, -4)) : names.satellite(name);
}

/** Tells someone outside where to look, from the first moment to the last. */
export function instruction(pass: Pass, timeZone: string, messages: Messages): string {
  const { start, highest, end } = pass;
  const { instruction: say, towards, inThe } = messages;
  const time = clock(start.time, timeZone);
  const minutes = Math.max(1, Math.round((end.time.getTime() - start.time.getTime()) / 60_000));

  const from = towards(direction(start.azimuth));
  const sentences = [
    leavesShadow(pass)
      ? say.lookIntoShadow(from, height(start.altitude, messages), time)
      : say.look(from, time),
  ];
  if (highest.altitude - start.altitude > 5) {
    const where = inThe(direction(highest.azimuth));
    sentences.push(
      highest.altitude < 25
        ? say.staysLow(where)
        : say.climbs(height(highest.altitude, messages), where),
    );
  }
  const where = inThe(direction(end.azimuth));
  sentences.push(entersShadow(pass) ? say.fades(where, minutes) : say.sinks(where, minutes));
  return sentences.join(' ');
}

export function summary({ highest, cloudCover }: PassForecast, messages: Messages): string {
  const where = messages.inThe(direction(highest.azimuth));
  return `${messages.clouds[cloudLevel(cloudCover)]}, ${height(highest.altitude, messages)} ${where}`;
}
