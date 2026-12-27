import { Night, NoNight } from './night';
import { PassForecast } from './pass';
import { calendarDay, clock, direction, height, isStation, passName } from './words';

export interface Verdict {
  headline: string;
  detail: string;
}

/** From here on the sky counts as covered. */
const COVERED = 70;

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
): Verdict {
  if (!('dark' in night)) {
    return {
      headline: 'The Sun stays up.',
      detail: night.next
        ? `There is no night here until ${calendarDay(night.next, timeZone)}.`
        : 'There is no night here for a long time.',
    };
  }
  if (!night.dark) {
    return {
      headline: 'Too bright tonight.',
      detail: 'The Sun stays so close to the horizon that satellites cannot be seen.',
    };
  }

  const best = bestPass(passes);
  if (!best) {
    return {
      headline: 'Nothing more tonight.',
      detail: `The Sun rises at ${clock(night.end, timeZone)}. Come back in the evening.`,
    };
  }

  const what = isStation(best) ? `The ${lowerFirst(passName(best))}` : 'A fainter satellite';
  const start = clock(best.start.time, timeZone);
  const where = `${height(best.highest.altitude)} in the ${direction(best.highest.azimuth)}`;
  if (best.cloudCover !== null && best.cloudCover >= COVERED) {
    return {
      headline: 'Stay in tonight.',
      detail: `${what} passes at ${start}, but clouds will probably hide it.`,
    };
  }

  const sky =
    best.cloudCover === null
      ? 'There is no cloud forecast at the moment.'
      : best.cloudCover < 25
        ? 'The sky should be clear.'
        : 'Some clouds may get in the way.';
  return {
    headline: best.start.time <= now ? 'Look up now.' : `Step outside at ${start}.`,
    detail: `${what} passes ${where}. ${sky}`,
  };
}

/** "Chinese" keeps its capital letter. */
const lowerFirst = (name: string) => (name.startsWith('Space') ? name.toLowerCase() : name);
