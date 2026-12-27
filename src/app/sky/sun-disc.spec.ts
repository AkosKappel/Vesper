import { onSunDisc } from './sun-disc';

const EVENING = new Date('2026-12-27T20:00:00Z');
const END_OF_DAY = new Date('2026-12-28T00:00:00Z');

describe('onSunDisc', () => {
  // Measured on the picture of NASA's SDO satellite from that evening.
  it.each([
    [17, 4, -0.07, 0.335],
    [-9, 24, -0.449, -0.123],
    [-5, 42, -0.657, -0.05],
    [6, 58, -0.864, 0.136],
  ])('finds the spots at %d, %d', (latitude, longitude, x, y) => {
    const found = onSunDisc({ latitude, longitude, time: END_OF_DAY }, EVENING)!;

    expect(Math.abs(found.x - x)).toBeLessThan(0.05);
    expect(Math.abs(found.y - y)).toBeLessThan(0.03);
  });

  it('loses a spot that turns out of sight', () => {
    const spot = { latitude: 10, longitude: -70, time: EVENING };

    expect(onSunDisc(spot, EVENING)).not.toBeNull();
    expect(onSunDisc(spot, new Date('2026-12-29T20:00:00Z'))).toBeNull();
  });
});
