import { parseWeather } from '../data/weather';
import { EN } from '../language/en';
import { SK } from '../language/sk';
import { clearestHours, weatherHours } from './weather-hours';
import { weatherText } from './words';

const at = (hour: number) => new Date(Date.UTC(2026, 11, 27, hour));
const NIGHT = { start: at(15.5), end: at(21) };

const hours = (clouds: number[], more: Record<string, number[]> = {}, now = at(12)) => {
  const time = clouds.map((_, index) => at(15 + index).getTime() / 1000);
  return weatherHours(parseWeather({ hourly: { time, cloud_cover: clouds, ...more } }), NIGHT, now);
};
const say = (...values: Parameters<typeof hours>) => weatherText(hours(...values), 'UTC', EN);

describe('weatherHours', () => {
  it('begins with the hour in progress and ends with the night', () => {
    const times = (now?: Date) => hours([1, 2, 3, 4, 5, 6, 7], {}, now).map(({ time }) => time);

    expect(times()).toEqual([15, 16, 17, 18, 19, 20].map(at));
    expect(times(new Date(at(19).getTime() + 1_800_000))).toEqual([19, 20].map(at));
  });
});

describe('clearestHours', () => {
  it('finds the longest clear stretch, not only the clearest hour', () => {
    const best = clearestHours(hours([90, 10, 90, 15, 20, 90]));

    expect(best?.map(({ time }) => time)).toEqual([18, 19].map(at));
    expect(clearestHours(hours([90, 80, 75, 90, 100, 100]))).toBeNull();
  });
});

describe('weatherText', () => {
  it('tells when to go and what to wear', () => {
    const more = {
      apparent_temperature: [2, 1, 0, -2.4, -3.6, -3],
      wind_speed_10m: [5, 5, 16.4, 5, 5, 5],
      precipitation_probability: [0, 0, 0, 0, 0, 60],
    };

    expect(say([90, 90, 10, 15, 90, 90], more)).toBe(
      'The clearest hours are from 17:00 to 19:00. Rain or snow is possible (60%). It feels like -4\u00a0°C at the coldest, with wind up to 16\u00a0km/h.',
    );
  });

  it('knows nights that stay the same, thin clouds and a missing forecast', () => {
    const same = (value: number) => Array<number>(6).fill(value);

    expect(say(same(5))).toBe('The sky stays mostly open all night.');
    expect(say(same(100))).toBe('Clouds cover the sky all night.');
    expect(say(same(60), { cloud_cover_high: same(60) })).toContain('Only thin, high clouds');
    expect(weatherText([], 'UTC', SK)).toBe('Predpoveď práve chýba.');
  });
});
