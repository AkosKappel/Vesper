import { parseSpaceWeather } from './space-weather';

describe('parseSpaceWeather', () => {
  it('reads spans of three hours in UTC and drops broken rows', () => {
    const rows = [
      { time_tag: '2026-12-27T18:00:00', kp: 5.33, observed: 'predicted', noaa_scale: 'G1' },
      { time_tag: 'soon', kp: 1 },
      { time_tag: '2026-12-27T21:00:00', kp: null },
    ];

    expect(parseSpaceWeather(rows)).toEqual([
      { start: new Date('2026-12-27T18:00:00Z'), end: new Date('2026-12-27T21:00:00Z'), kp: 5.33 },
    ]);
    expect(() => parseSpaceWeather({})).toThrow();
  });
});
