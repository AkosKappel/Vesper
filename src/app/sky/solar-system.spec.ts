import { fromAbove, orbitOf, viewOf } from './solar-system';

describe('solar system', () => {
  it('places the Earth opposite the spring point at the September equinox', () => {
    const { x, y } = fromAbove('Earth', new Date('2026-09-23T00:05:00Z'));

    expect(x).toBeCloseTo(1, 1);
    expect(Math.abs(y)).toBeLessThan(0.02);
  });

  it('draws an orbit that closes', () => {
    const orbit = orbitOf('Mars', new Date('2026-12-28T12:00:00Z'));
    const [first, second] = orbit;
    const last = orbit.at(-1)!;

    const step = Math.hypot(second.x - first.x, second.y - first.y);
    expect(Math.hypot(last.x - first.x, last.y - first.y)).toBeLessThan(step * 1.3);
  });

  it('knows the opposition of Mars on 19 February 2027', () => {
    const before = viewOf('Mars', new Date('2026-12-28T12:00:00Z'));
    expect(before.best.toISOString()).toContain('2027-02-19');

    const then = viewOf('Mars', new Date('2027-02-19T12:00:00Z'));
    expect(then.seen).toBe('allNight');
    expect(then.distance / 1e6).toBeCloseTo(101.4, 0);
    expect(then.light).toBeCloseTo(5.6, 1);
  });

  it('finds Venus in the morning sky and its greatest distance from the Sun', () => {
    const { seen, best } = viewOf('Venus', new Date('2026-12-28T12:00:00Z'));

    expect(seen).toBe('morning');
    expect(best.toISOString()).toContain('2027-01-03');
  });
});
