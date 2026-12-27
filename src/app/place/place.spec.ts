import { fromParams, lastPlace, rememberPlace, toParams } from './place';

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
    expect(lastPlace()?.name).toBe('Košice');

    for (const damaged of ['{', 'null', '[]']) {
      localStorage.setItem('place', damaged);
      expect(lastPlace()).toBeNull();
    }
  });
});
