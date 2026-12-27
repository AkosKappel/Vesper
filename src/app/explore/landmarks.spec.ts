import { KINDS, LANDMARKS, WORLDS } from './landmarks';

describe('LANDMARKS', () => {
  it.each(WORLDS)('are complete on the %s', (world) => {
    const places = LANDMARKS[world];

    expect(new Set(places.map(({ id }) => id)).size).toBe(places.length);
    for (const { latitude, longitude, kind, words } of places) {
      expect(Math.abs(latitude)).toBeLessThanOrEqual(90);
      expect(Math.abs(longitude)).toBeLessThanOrEqual(180);
      expect(KINDS).toContain(kind);
      for (const [name, about] of [words.en, words.sk]) {
        expect(name).not.toBe('');
        expect(about).toMatch(/\.$/);
      }
    }
  });
});
