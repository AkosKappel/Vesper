import { EN } from '../language/en';
import { SK } from '../language/sk';
import { testPass } from '../testing';
import { clock, cloudLevel, countdown, direction, height, instruction, passName } from './words';

describe('words', () => {
  it.each([
    [0, 'north'],
    [22, 'north'],
    [23, 'north-east'],
    [200, 'south'],
    [350, 'north'],
    [-90, 'west'],
    [405, 'north-east'],
  ])('names the direction of %d degrees', (azimuth, expected) => {
    expect(EN.towards(direction(azimuth))).toBe(expected);
  });

  it('describes how high something is', () => {
    expect([10, 40, 64, 80].map((altitude) => height(altitude, EN))).toEqual([
      'low',
      'halfway up',
      'high',
      'almost overhead',
    ]);
  });

  it('does not call an unknown forecast clear', () => {
    expect(cloudLevel(null)).toBe('unknown');
    expect(cloudLevel(0)).toBe('clear');
  });

  it("shows the time in the place's own time zone", () => {
    const time = new Date('2026-12-27T16:42:00Z');

    expect(clock(time, 'Europe/Bratislava')).toBe('17:42');
    expect(clock(time, 'Asia/Tokyo')).toBe('01:42');
  });

  it('names what people know and keeps the catalogue name of the rest', () => {
    expect(passName(testPass(), EN)).toBe('Space station');
    expect(passName(testPass({ satellite: 1, name: 'SL-16 R/B' }), EN)).toBe('Rocket stage SL-16');
    expect(passName(testPass({ satellite: 1, name: 'AJISAI' }), EN)).toBe('Satellite AJISAI');
  });

  it('gives instructions for a whole pass and for both kinds of shadow', () => {
    const say = (pass: Parameters<typeof testPass>[0]) => instruction(testPass(pass), 'UTC', EN);

    expect(say({})).toBe(
      'Look west at 16:42. It climbs high in the south. It sinks in the east, 6 minutes later.',
    );
    expect(say({ to: 40 })).toContain("It fades into the Earth's shadow in the east");
    expect(say({ from: 60 })).toBe(
      "Look west, high, at 16:42. It lights up there as it leaves the Earth's shadow. It sinks in the east, 6 minutes later.",
    );
  });

  it('uses the right Slovak cases', () => {
    const say = (pass: Parameters<typeof testPass>[0]) => instruction(testPass(pass), 'UTC', SK);

    expect(say({})).toBe(
      'O 16:42 sa pozri na západ. Najvyššie bude na juhu, vysoko. Po 6 minútach zapadne na východe.',
    );
    expect(say({ from: 60, to: 40 })).toBe(
      'O 16:42 sa pozri na západ, vysoko. Rozžiari sa tam, keď vyletí z tieňa Zeme. Po 6 minútach zhasne na východe v tieni Zeme.',
    );
  });

  it('counts down in hours, then in seconds', () => {
    expect(countdown(2 * 3_600_000 + 5 * 60_000)).toBe('2 h 5 min');
    expect(countdown(65_000)).toBe('1:05');
    expect(countdown(1)).toBe('0:01');
  });
});
