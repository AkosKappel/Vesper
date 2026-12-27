import { cloudCoverAt, parseClouds } from './clouds';

describe('clouds', () => {
  const forecast = parseClouds({
    hourly: { time: [1798390800, 1798394400], cloud_cover: [20, null] },
  });

  it('uses the nearest hour', () => {
    expect(cloudCoverAt(forecast, new Date(1798390800_000 + 25 * 60_000))).toBe(20);
  });

  it('does not invent a missing value', () => {
    expect(cloudCoverAt(forecast, new Date(1798394400_000))).toBeNull();
    expect(cloudCoverAt(undefined, new Date())).toBeNull();
  });

  it('refuses an answer in another form', () => {
    expect(() => parseClouds({ error: true })).toThrow();
  });
});
