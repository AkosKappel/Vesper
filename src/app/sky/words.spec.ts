import { clock, clouds, direction, height } from './words';

describe('words', () => {
  it.each([
    [0, 'north'],
    [22, 'north'],
    [23, 'north-east'],
    [200, 'south'],
    [350, 'north'],
    [-90, 'west'],
    [405, 'north-east'],
  ])('names the direction of %d degrees', (azimuth, expected) => {
    expect(direction(azimuth)).toBe(expected);
  });

  it('describes how high something is', () => {
    expect([10, 40, 64, 80].map(height)).toEqual(['low', 'halfway up', 'high', 'almost overhead']);
  });

  it('does not call an unknown forecast clear', () => {
    expect(clouds(null)).toBe('Clouds unknown');
    expect(clouds(0)).toBe('Clear sky');
  });

  it("shows the time in the place's own time zone", () => {
    const time = new Date('2026-12-27T16:42:00Z');

    expect(clock(time, 'Europe/Bratislava')).toBe('17:42');
    expect(clock(time, 'Asia/Tokyo')).toBe('01:42');
  });
});
