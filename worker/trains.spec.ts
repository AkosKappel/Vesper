import { describe, expect, it } from 'vitest';
import type { Satellite } from '../src/app/sky/satellite';
import { findTrains } from './trains';

const NOW = new Date('2026-12-27T18:00:00Z');

/** Satellites of one launch, `apart` degrees from each other and across the angle zero. */
const launch = (count: number, apart: number, name = 'STARLINK') =>
  Array.from({ length: count }, (_, index) => ({
    OBJECT_NAME: `${name}-${index}`,
    OBJECT_ID: `2026-300${String.fromCharCode(65 + index)}`,
    EPOCH: '2026-12-27T18:00:00',
    MEAN_MOTION: 16,
    ARG_OF_PERICENTER: 0,
    MEAN_ANOMALY: (350 + index * apart) % 360,
  })) as Satellite[];

describe('findTrains', () => {
  it('keeps the middle of a chain, with the number of satellites', () => {
    const [train, ...others] = findTrains(launch(20, 1), NOW);

    expect(others).toEqual([]);
    expect(train.TRAIN).toBe(20);
    expect(train.MEAN_ANOMALY).toBeCloseTo(358, -1);
  });

  it('accepts a few that were left behind', () => {
    const chain = launch(20, 1);
    chain[0].MEAN_ANOMALY = 180;

    expect(findTrains(chain, NOW)).toHaveLength(1);
  });

  it('leaves out launches that have spread, are small or are not Starlink', () => {
    expect(findTrains(launch(20, 4), NOW)).toEqual([]);
    expect(findTrains(launch(5, 1), NOW)).toEqual([]);
    expect(findTrains(launch(20, 1, 'KUIPER'), NOW)).toEqual([]);
  });
});
