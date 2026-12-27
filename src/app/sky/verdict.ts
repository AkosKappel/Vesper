import { Messages } from '../language/en';
import { Night, NoNight } from './night';
import { PassForecast } from './pass';
import {
  calendarDay,
  CHINESE_STATION,
  clock,
  cloudLevel,
  direction,
  height,
  isStation,
  STATION,
} from './words';

export interface Verdict {
  headline: string;
  detail: string;
}

/** The higher and clearer the better. An unknown forecast counts as some clouds. */
const score = ({ highest, cloudCover }: PassForecast) =>
  highest.altitude - (cloudCover ?? 40) * 0.8;

/** The pass to recommend: a space station when there is one, else the best of the others. */
export function bestPass(passes: PassForecast[]): PassForecast | null {
  const stations = passes.filter(isStation);
  return (stations.length ? stations : passes).reduce<PassForecast | null>(
    (best, pass) => (best && score(best) >= score(pass) ? best : pass),
    null,
  );
}

/** Answers whether to go outside. `passes` are those that are not over yet. */
export function verdict(
  night: Night | NoNight,
  passes: PassForecast[],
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
