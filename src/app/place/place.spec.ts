import { forgetPlace, fromParams, recentPlaces, rememberPlace, toParams } from './place';

const PLACE = {
  name: 'Košice',
  latitude: 48.71395,
  longitude: 21.25808,
  timeZone: 'Europe/Bratislava',
};

describe('place', () => {
  beforeEach(() => localStorage.clear());

  it('survives the address, rounded to about a kilometre', () => {
    expect(fromParams(toParams(PLACE))).toEqual({ ...PLACE, latitude: 48.71, longitude: 21.26 });
  });

  it.each([
    [{}],
    [{ lat: '', lon: '', tz: 'Europe/Bratislava' }],
    [{ lat: '91', lon: '0', tz: 'UTC' }],
    [{ lat: 'x', lon: '0', tz: 'UTC' }],
    [{ lat: '48', lon: '17', tz: 'Moon/Base' }],
    [{ lat: '48', lon: '17' }],
  ])('refuses %o', (params) => {
    expect(fromParams(params)).toBeNull();
  });

  it('is remembered, and damaged storage is ignored', () => {
    rememberPlace(PLACE);
    expect(recentPlaces()[0].name).toBe('Košice');

    for (const damaged of ['{', 'null', '[]']) {
      localStorage.setItem('places', damaged);
      expect(recentPlaces()).toEqual([]);
    }
  });

  it('lists the last places once each, newest first, and forgets them', () => {
    localStorage.clear();
    for (let latitude = 1; latitude <= 8; latitude++) rememberPlace({ ...PLACE, latitude });
    rememberPlace({ ...PLACE, latitude: 5 });

    expect(recentPlaces().map(({ latitude }) => latitude)).toEqual([5, 8, 7, 6, 4, 3]);

    forgetPlace({ ...PLACE, latitude: 5 });
    expect(recentPlaces()[0].latitude).toBe(8);
  });
});
