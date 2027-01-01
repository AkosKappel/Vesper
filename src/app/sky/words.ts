import { Messages } from '../language/en';
import { Aurora } from './aurora';
import { clearestHours, WeatherHour } from './weather-hours';
import { isBright, Moon, PlanetShowing } from './bodies';
import { Eclipse } from './eclipses';
import { SkyEvent } from './events';
import { Span } from './night';
import { entersShadow, leavesShadow, Pass, PassForecast } from './pass';

/** One of eight directions, clockwise from north. */
export function direction(azimuth: number): number {
  return Math.round((((azimuth % 360) + 360) % 360) / 45) % 8;
}

/** One of four heights, from low to overhead. */
export function heightLevel(altitude: number): number {
  if (altitude < 25) return 0;
  if (altitude < 50) return 1;
  return altitude < 75 ? 2 : 3;
}

export const height = (altitude: number, { heights }: Messages): string =>
  heights[heightLevel(altitude)];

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

/** With the weekday, for days that are not today. */
export function fullDay(time: Date, timeZone: string, { locale }: Messages): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone,
  }).format(time);
}

/** Both days of a night, such as "31 December to 1 January" in the form of the language. */
export function nightDays({ start, end }: Span, timeZone: string, { locale }: Messages): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    timeZone,
  }).formatRange(start, end);
}

export const STATION = 25544;
export const CHINESE_STATION = 48274;
export const STATIONS = [STATION, CHINESE_STATION];
const HUBBLE = 20580;

/** Space stations are far brighter than everything else in the list. */
export const isStation = ({ satellite }: Pass) => STATIONS.includes(satellite);

/** What people go outside for. The rest is faint. */
export const isHighlight = (pass: Pass) => isStation(pass) || !!pass.train;

export function passName(
  { satellite, name, train }: Pick<Pass, 'satellite' | 'name' | 'train'>,
  { names }: Messages,
): string {
  if (train) return names.train(train);
  if (satellite === STATION) return names.station;
  if (satellite === CHINESE_STATION) return names.chineseStation;
  if (satellite === HUBBLE) return names.hubble;
  return name.endsWith(' R/B') ? names.rocket(name.slice(0, -4)) : names.satellite(name);
}

/** What it is, for those worth a sentence. */
export function about({ satellite, name, train }: Pass, { about: say }: Messages): string | null {
  if (train) return say.train;
  if (satellite === STATION) return say.station;
  if (satellite === CHINESE_STATION) return say.chineseStation;
  if (satellite === HUBBLE) return say.hubble;
  return name.endsWith(' R/B') ? say.rocket : null;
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

export function showingText(planet: PlanetShowing, timeZone: string, messages: Messages): string {
  const { start, end, highest, near } = planet;
  const text = messages.showing(
    clock(start, timeZone),
    clock(end, timeZone),
    messages.inThe(direction(highest.azimuth)),
    clock(highest.time, timeZone),
  );
  if (!near) return text;
  const nearText =
    near === 'Moon' ? messages.near.moon : messages.near.planet(messages.bodies[near]);
  return `${text} ${nearText}`;
}

export function moonText(
  moon: Moon,
  timeZone: string,
  { moon: say, moonPhases }: Messages,
): string {
  const sentences = [say.lit(moonPhases[moon.phase], Math.round(moon.lit * 100))];
  if (moon.rise) sentences.push(say.rises(clock(moon.rise, timeZone)));
  if (moon.set) sentences.push(say.sets(clock(moon.set, timeZone)));
  if (!moon.rise && !moon.set && !moon.showing) sentences.push(say.down);
  if (isBright(moon)) sentences.push(say.bright);
  return sentences.join(' ');
}

/** One sentence for the whole night: the same all the time, or when it is clearest. */
export function cloudyHours(
  hours: { time: Date; cover: number }[],
  timeZone: string,
  { timeline }: Messages,
): string {
  if (!hours.length) return timeline.clouds.unknown;
  const levels = new Set(hours.map(({ cover }) => cloudLevel(cover)));
  if (levels.size === 1) return timeline.clouds[cloudLevel(hours[0].cover)];
  const clearest = hours.reduce((best, hour) => (hour.cover < best.cover ? hour : best));
  return timeline.clouds.clearest(clock(clearest.time, timeZone));
}

export function auroraText(
  { start, end, overhead, southern }: Aurora,
  timeZone: string,
  { aurora, inThe }: Messages,
): string {
  const [from, to] = [clock(start, timeZone), clock(end, timeZone)];
  return overhead ? aurora.overhead(from, to) : aurora.low(from, to, inThe(southern ? 4 : 0));
}

/** What the weather means for someone outside: when to go, what to wear. */
export function weatherText(
  hours: WeatherHour[],
  timeZone: string,
  { weather: say }: Messages,
): string {
  if (!hours.length) return say.unknown;
  const sentences = [];

  const best = clearestHours(hours);
  if (!best) sentences.push(say.covered);
  else if (best.length === hours.length) sentences.push(say.open);
  else {
    const end = new Date(best[best.length - 1].time.getTime() + 3_600_000);
    sentences.push(say.clearest(clock(best[0].time, timeZone), clock(end, timeZone)));
  }
  const largest = (name: 'low' | 'middle' | 'high' | 'rain' | 'wind') =>
    Math.max(...hours.map((hour) => hour[name] ?? 0));
  if (largest('high') >= 50 && largest('low') < 30 && largest('middle') < 30) {
    sentences.push(say.thin);
  }
  if (largest('rain') >= 40) sentences.push(say.rain(largest('rain')));
  if (hours.some(({ visibility }) => visibility !== null && visibility < 1000)) {
    sentences.push(say.fog);
  }
  const temperatures = hours.flatMap(({ feelsLike }) => feelsLike ?? []);
  if (temperatures.length) {
    const coldest = Math.round(Math.min(...temperatures)) || 0;
    sentences.push(say.cold(coldest, Math.round(largest('wind'))));
  }
  return sentences.join(' ');
}

export const eclipseName = ({ body, type }: Eclipse, { eclipses }: Messages): string =>
  eclipses.names[body][type];

/** Nearly everything is not everything, and that matters for an eclipse. */
export const percent = (part: number) => (part >= 1 ? 100 : Math.min(99, Math.round(part * 100)));

export function eventText(
  event: SkyEvent,
  timeZone: string,
  messages: Messages,
): { title: string; detail: string } {
  const { events: say, bodies, inThe } = messages;
  const time = clock(event.time, timeZone);
  switch (event.kind) {
    case 'eclipse': {
      const { body, covered } = event.eclipse;
      return {
        title: eclipseName(event.eclipse, messages),
        detail: body === 'Sun' ? say.solarDetail(percent(covered), time) : say.lunarDetail(time),
      };
    }
    case 'shower': {
      const rate = Math.max(5, Math.round(event.rate / 10) * 10);
      const detail = say.showerDetail(rate, time);
      return {
        title: say.showers[event.shower],
        detail: event.moonlight ? `${detail} ${say.moonlight}` : detail,
      };
    }
    case 'pair':
      return {
        title: say.pair(bodies[event.pair[0]], bodies[event.pair[1]]),
        detail: say.pairDetail(inThe(direction(event.azimuth)), time),
      };
  }
}

/** Hours and minutes, in the last hour minutes and seconds. */
export function countdown(milliseconds: number): string {
  const seconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  return minutes >= 60
    ? `${Math.floor(minutes / 60)} h ${minutes % 60} min`
    : `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}
