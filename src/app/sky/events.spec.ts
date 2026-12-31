import { findEvents, Shower, SkyEvent } from './events';

const BRATISLAVA = { latitude: 48.148, longitude: 17.107 };
const eventsFrom = (day: string, place = BRATISLAVA) =>
  findEvents({ from: new Date(`${day}T18:00:00Z`), place });
const day = ({ time }: SkyEvent) => time.toISOString().slice(0, 10);

describe('findEvents', () => {
  const winter = eventsFrom('2026-12-27');

  // Closest hours from JPL Horizons: 2027-01-23 23:00 with 1.37 and 2027-02-20 05:00 with 1.09.
  it('finds the meetings of the Moon and Jupiter', () => {
    const pairs = winter.filter((event) => event.kind === 'pair');

    expect(pairs.map(({ pair }) => pair.join())).toEqual(Array(3).fill('Moon,Jupiter'));
    expect(pairs.map(day)).toEqual(['2026-12-27', '2027-01-23', '2027-02-20']);
    expect(pairs[1].degrees).toBeCloseTo(1.37, 1);
  });

  // NASA lists an eclipse on 2027-08-02, total in southern Spain and Egypt.
  it('finds a solar eclipse months ahead, as large as it is at the place', () => {
    const covered = (events: SkyEvent[]) =>
      events.flatMap((event) =>
        event.kind === 'eclipse' && event.eclipse.body === 'Sun' ? event.eclipse.covered : [],
      )[0];

    expect(covered(winter)).toBeCloseTo(0.47, 2);
    expect(covered(eventsFrom('2026-12-27', { latitude: 25.69, longitude: 32.64 }))).toBe(1);
  });

  it('still lists the eclipse of the Sun on its own morning, before the coming sunset', () => {
    const [first] = eventsFrom('2027-08-02').filter(({ kind }) => kind === 'eclipse');
    expect(day(first)).toBe('2027-08-02');
  });

  it('leaves out lunar eclipses below the horizon and those too weak to see', () => {
    const lunar = (events: SkyEvent[]) =>
      events.filter((event) => event.kind === 'eclipse' && event.eclipse.body === 'Moon').map(day);

    expect(lunar(winter)).toEqual([]);
    // On 2028-07-06 the Moon rises at 18:54 (US Naval Observatory), before the end at 19:30.
    expect(lunar(eventsFrom('2027-12-01'))).toEqual(['2028-01-12', '2028-07-06']);
  });

  // Dates from the calendar of the International Meteor Organization for 2027.
  it.each<[Shower, string, string[]]>([
    ['quadrantids', '2026-12-27', ['2027-01-04']],
    ['lyrids', '2027-04-01', ['2027-04-23']],
    ['perseids', '2027-07-20', ['2027-08-13']],
    ['geminids', '2027-11-20', ['2027-12-14', '2027-12-15']],
  ])('expects the %s in the right night', (shower, from, days) => {
    const event = eventsFrom(from).find((item) => item.kind === 'shower' && item.shower === shower);

    expect(days).toContain(event && day(event));
  });
});
