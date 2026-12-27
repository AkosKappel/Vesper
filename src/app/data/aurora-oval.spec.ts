import { OVAL, parseAuroraOval } from './aurora-oval';

describe('parseAuroraOval', () => {
  it('starts at the date line and leaves out noise and broken values', () => {
    const coordinates = [[0, 65, 40], [190, -70, 12], [10, 0, 2], [10], [10, 400, 50]];
    const oval = parseAuroraOval({ coordinates });

    expect(oval[155 * OVAL.width + 180]).toBe(36);
    expect(oval[20 * OVAL.width + 10]).toBe(8);
    expect(oval.filter(Boolean)).toHaveLength(2);
    expect(() => parseAuroraOval([])).toThrow();
  });
});
