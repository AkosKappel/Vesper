import { Messages } from '../language/en';
import { PlanetShowing } from './bodies';
import { Night, NoNight } from './night';
import { PassForecast } from './pass';
import {
  calendarDay,
  CHINESE_STATION,
  clock,
  cloudLevel,
  direction,
  height,
  isHighlight,
  isStation,
  showingText,
  STATION,
} from './words';

export interface Verdict {
  headline: string;
  detail: string;
}

/** The higher and clearer the better. An unknown forecast counts as some clouds. */
const score = ({ highest, cloudCover }: PassForecast) =>
  highest.altitude - (cloudCover ?? 40) * 0.8;

/** The pass to recommend: a space station, else a Starlink train, else the best of the others. */
export function bestPass(passes: PassForecast[]): PassForecast | null {
  const groups = [passes.filter(isStation), passes.filter(isHighlight), passes];
  return (
    groups
      .find(({ length }) => length > 0)
      ?.reduce<PassForecast | null>(
        (best, pass) => (best && score(best) >= score(pass) ? best : pass),
        null,
      ) ?? null
  );
}

/** A planet with the forecast for the clearest hour in which it can still be seen. */
export interface PlanetForecast extends PlanetShowing {
  cloudCover: number | null;
}

/**
 * Answers whether to go outside: for a space station or a Starlink train first, then for the brightest planet, then
 * for a fainter satellite. `passes` and `planets` are those that are not over yet.
 */
export function verdict(
  night: Night | NoNight,
  passes: PassForecast[],
  planets: PlanetForecast[],
  now: Date,
  timeZone: string,
  messages: Messages,
): Verdict {
  const say = messages.verdict;
  if (!('dark' in night)) {
    return {
      headline: say.noNight,
      detail: night.next
        ? say.nextNight(calendarDay(night.next, timeZone, messages))
        : say.nextNightUnknown,
    };
  }
  if (!night.dark) return { headline: say.tooBright, detail: say.tooBrightDetail };

  const best = bestPass(passes);
  if (planets.length && !(best && isHighlight(best))) {
    const planet = planets.find(({ cloudCover }) => cloudLevel(cloudCover) !== 'covered');
    if (!planet) return { headline: say.stayIn, detail: say.planetsHidden };
    const sky = cloudLevel(planet.cloudCover) as keyof typeof say.sky;
    return {
      headline: say.planet[planet.planet],
      detail: `${showingText(planet, timeZone, messages)} ${say.sky[sky]}`,
    };
  }
  if (!best) {
    return {
      headline: say.nothingMore,
      detail: say.nothingMoreDetail(clock(night.end, timeZone)),
    };
  }

  const what =
    best.satellite === STATION
      ? say.station
      : best.satellite === CHINESE_STATION
        ? say.chineseStation
        : best.train
          ? say.train
          : say.fainter;
  const start = clock(best.start.time, timeZone);
  const sky = cloudLevel(best.cloudCover);
  if (sky === 'covered') return { headline: say.stayIn, detail: say.hidden(what, start) };

  const where = messages.inThe(direction(best.highest.azimuth));
  const passing = say.passes(what, height(best.highest.altitude, messages), where);
  return {
    headline: best.start.time <= now ? say.now : say.goAt(start),
    detail: `${passing} ${say.sky[sky]}`,
  };
}
