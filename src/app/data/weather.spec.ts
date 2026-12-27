import { parseWeather, valueAt } from './weather';

describe('weather', () => {
  const hourly = { time: [1798390800, 1798394400], cloud_cover: [20, null] };
  const { clouds, feelsLike } = parseWeather({
    hourly: { ...hourly, apparent_temperature: [-4.2, -5] },
  });

  it('uses the nearest hour', () => {
    const time = new Date(1798390800_000 + 25 * 60_000);

    expect(valueAt(clouds, time)).toBe(20);
    expect(valueAt(feelsLike, time)).toBe(-4.2);
  });

  it('does not invent a missing value', () => {
    expect(valueAt(clouds, new Date(1798394400_000))).toBeNull();
    expect(valueAt(undefined, new Date())).toBeNull();
    expect(parseWeather({ hourly }).feelsLike.size).toBe(0);
  });

  it('refuses an answer in another form', () => {
    expect(() => parseWeather({ error: true })).toThrow();
  });
});
