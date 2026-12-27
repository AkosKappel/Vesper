import { localDay, nextDay, timeAt } from './local-time';

describe('timeAt', () => {
  it.each([
    ['2026-12-27', '18:30', 'Europe/Bratislava', '2026-12-27T17:30:00.000Z'],
    ['1994-07-05', '03:20', 'Europe/Bratislava', '1994-07-05T01:20:00.000Z'],
    // No summer time in those years.
    ['1975-07-05', '03:20', 'Europe/Bratislava', '1975-07-05T02:20:00.000Z'],
    ['2026-03-29', '00:00', 'Europe/Bratislava', '2026-03-28T23:00:00.000Z'],
    ['2026-03-29', '23:00', 'Europe/Bratislava', '2026-03-29T21:00:00.000Z'],
    ['2026-01-01', '08:00', 'Pacific/Auckland', '2025-12-31T19:00:00.000Z'],
  ])('knows %s %s in %s', (day, clock, zone, expected) => {
    expect(timeAt(day, clock, zone).toISOString()).toBe(expected);
  });

  it('knows the day at the place and the one after it', () => {
    expect(localDay(new Date('2026-12-31T23:30:00Z'), 'Europe/Bratislava')).toBe('2027-01-01');
    expect(nextDay('2024-02-28')).toBe('2024-02-29');
  });
});
