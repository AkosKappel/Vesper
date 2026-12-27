import { lightsAt } from './lights';

describe('lightsAt', () => {
  const place = { latitude: 48.148, longitude: 17.107 };
  const lights = lightsAt(new Date('2026-12-28T02:20:00Z'), place);
  const find = (name: string) => lights.find((light) => light.name === name);

  it('finds the pole star in the north, as high as the latitude', () => {
    const { azimuth, altitude } = find('Polaris')!;

    expect(Math.min(azimuth, 360 - azimuth)).toBeLessThan(1.5);
    expect(altitude).toBeCloseTo(48.1, -0.5);
  });

  // JPL Horizons: azimuth 179.1, altitude 55.3.
  it('finds Jupiter and leaves out what is below the horizon', () => {
    expect(find('Jupiter')?.altitude).toBeCloseTo(55.3, 0);
    expect(find('Saturn')).toBeUndefined();
    expect(find('Canopus')).toBeUndefined();
  });
});
