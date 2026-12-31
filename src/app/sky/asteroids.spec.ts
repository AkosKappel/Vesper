import type { Asteroid } from '../data/asteroid';
import { Choice, chooseAsteroids, similarThing } from './asteroids';

const NOW = new Date('2026-12-31T12:00:00Z');
const asteroid = (name: string, day: string, moons: number, size: number, speed: number) =>
  ({
    name,
    time: `${day}T00:00:00.000Z`,
    distance: moons * 384_400,
    smallest: size / 1.5,
    largest: size * 1.5,
    speed,
  }) satisfies Asteroid;

const LIST = [
  asteroid('old', '2026-12-02', 3, 40, 5),
  asteroid('yesterday', '2026-12-30', 0.5, 8, 20),
  asteroid('soon', '2027-01-03', 2, 20, 7),
  asteroid('large', '2027-01-13', 8, 200, 12),
];
const ALL: Choice = { when: 'coming', sort: 'date', size: 0, within: Infinity };
const names = (choice: Partial<Choice>) =>
  chooseAsteroids(LIST, { ...ALL, ...choice }, NOW).map(({ name }) => name);

describe('chooseAsteroids', () => {
  it('begins with the nearest in time, in both directions', () => {
    expect(names({})).toEqual(['soon', 'large']);
    expect(names({ when: 'past' })).toEqual(['yesterday', 'old']);
  });

  it('sorts by distance, size and speed', () => {
    expect(names({ sort: 'largest' })).toEqual(['large', 'soon']);
    expect(names({ sort: 'fastest', when: 'past' })).toEqual(['yesterday', 'old']);
    expect(names({ sort: 'closest', when: 'past' })).toEqual(['yesterday', 'old']);
  });

  it('leaves out what is too small or too far', () => {
    expect(names({ size: 30 })).toEqual(['large']);
    expect(names({ within: 5 })).toEqual(['soon']);
    expect(names({ within: 1, when: 'past' })).toEqual(['yesterday']);
  });
});

describe('similarThing', () => {
  it.each([
    [8, 'bus'],
    [80, 'pitch'],
    [300, 'tower'],
    [2000, 'tower'],
  ])('compares %i metres with a %s', (size, thing) => {
    expect(similarThing(asteroid('', '2027-01-01', 1, size, 1))).toBe(thing);
  });
});
