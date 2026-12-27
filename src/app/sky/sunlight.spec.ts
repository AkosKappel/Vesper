import { nextPhases } from './moon';
import { underTheSun } from './sunlight';

describe('underTheSun', () => {
  it('follows noon around the Earth', () => {
    const noon = underTheSun('Earth', new Date('2026-06-21T12:02:00Z'));
    expect(noon.latitude).toBeCloseTo(23.4, 0);
    expect(Math.abs(noon.longitude)).toBeLessThan(1);

    const later = underTheSun('Earth', new Date('2026-06-21T18:02:00Z'));
    expect(Math.abs(later.longitude + 90)).toBeLessThan(1);
  });

  it('is on the near side of a full Moon and on the far side of a new one', () => {
    const phases = nextPhases(new Date('2026-12-27T18:00:00Z'));
    const at = (wanted: number) =>
      underTheSun('Moon', phases.find(({ phase }) => phase === wanted)!.time);

    expect(Math.abs(at(4).longitude)).toBeLessThan(9);
    expect(Math.abs(at(0).longitude)).toBeGreaterThan(171);
    // First quarter: the side towards Mare Crisium is lit.
    expect(Math.abs(at(2).longitude - 90)).toBeLessThan(9);
  });

  it('knows the seasons of Mars', () => {
    const latitudes = Array.from(
      { length: 23 },
      (_, month) => underTheSun('Mars', new Date(Date.UTC(2026, month, 1))).latitude,
    );
    // Its axis leans by 25.2 degrees, and a year takes 687 days.
    for (const end of [Math.max(...latitudes), -Math.min(...latitudes)]) {
      expect(end).toBeGreaterThan(24);
      expect(end).toBeLessThan(25.3);
    }
  });
});
