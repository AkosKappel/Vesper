import { cameraAim, guide } from './pointing';

describe('cameraAim', () => {
  it.each([
    ['upright, facing north', { alpha: 0, beta: 90, gamma: 0 }, 0, 0],
    ['upright, facing east', { alpha: 270, beta: 90, gamma: 0 }, 90, 0],
    ['tipped back to the sky in the south', { alpha: 180, beta: 130, gamma: 0 }, 180, 40],
    ['on its side, facing west', { alpha: 0, beta: 0, gamma: 90 }, 270, 0],
  ])('knows a phone held %s', (_name, orientation, azimuth, altitude) => {
    const aim = cameraAim(orientation);

    expect(aim.azimuth).toBeCloseTo(azimuth, 5);
    expect(aim.altitude).toBeCloseTo(altitude, 5);
  });

  it('points down when the phone lies on a table', () => {
    expect(cameraAim({ alpha: 0, beta: 0, gamma: 0 }).altitude).toBeCloseTo(-90);
  });
});

describe('guide', () => {
  it('takes the short way around, then up, until the point is reached', () => {
    const target = { azimuth: 10, altitude: 40 };

    expect(guide({ azimuth: 300, altitude: 0 }, target)).toBe('right');
    expect(guide({ azimuth: 100, altitude: 0 }, target)).toBe('left');
    expect(guide({ azimuth: 12, altitude: 0 }, target)).toBe('up');
    expect(guide({ azimuth: 12, altitude: 70 }, target)).toBe('down');
    expect(guide({ azimuth: 12, altitude: 42 }, target)).toBe('there');
  });
});
