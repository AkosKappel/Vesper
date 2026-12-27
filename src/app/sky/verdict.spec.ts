import { EN } from '../language/en';
import { SK } from '../language/sk';
import { testPass } from '../testing';
import { Night } from './night';
import { bestPass, PlanetForecast, verdict } from './verdict';

const span = { start: new Date('2026-12-27T15:00:00Z'), end: new Date('2026-12-28T06:41:00Z') };
const NIGHT: Night = { ...span, dark: span };
const NOW = new Date('2026-12-27T16:00:00Z');

const headline = (passes: ReturnType<typeof testPass>[], now = NOW, night = NIGHT) =>
  verdict(night, passes, [], now, 'UTC', EN).headline;

describe('verdict', () => {
  it('sends people outside for a clear pass', () => {
    expect(verdict(NIGHT, [testPass()], [], NOW, 'UTC', EN)).toEqual({
      headline: 'Step outside at 16:42.',
      detail: 'The space station passes high in the south. The sky should be clear.',
    });
  });

  it('speaks Slovak', () => {
    const next = { next: new Date('2026-08-24T10:00:00Z') };

    expect(verdict(NIGHT, [testPass()], [], NOW, 'UTC', SK)).toEqual({
      headline: 'Vyjdi von o 16:42.',
      detail: 'Vesmírna stanica preletí vysoko na juhu. Obloha by mala byť jasná.',
    });
    expect(verdict(next, [], [], NOW, 'UTC', SK).detail).toBe(
      'Najbližšia noc tu bude 24. augusta.',
    );
  });

  it('is urgent while the pass is happening', () => {
    expect(headline([testPass()], new Date('2026-12-27T16:43:00Z'))).toBe('Look up now.');
  });

  it('keeps people in when it is covered, but not when the clouds are unknown', () => {
    expect(headline([testPass({ cloudCover: 95 })])).toBe('Stay in tonight.');
    expect(verdict(NIGHT, [testPass({ cloudCover: null })], [], NOW, 'UTC', EN).detail).toContain(
      'no cloud forecast',
    );
  });

  it('prefers a visible planet to a faint satellite, but not to a space station', () => {
    const jupiter: PlanetForecast = {
      planet: 'Jupiter',
      magnitude: -2.4,
      near: 'Moon',
      start: new Date('2026-12-27T20:25:00Z'),
      end: new Date('2026-12-28T06:05:00Z'),
      highest: { time: new Date('2026-12-28T02:20:00Z'), azimuth: 180, altitude: 55 },
      cloudCover: 10,
    };
    const faint = testPass({ satellite: 1 });
    const hidden = { ...jupiter, cloudCover: 90 };

    expect(verdict(NIGHT, [faint], [jupiter], NOW, 'UTC', EN)).toEqual({
      headline: 'Look for Jupiter.',
      detail:
        'From 20:25 to 06:05, highest in the south at 02:20. Close to the Moon. The sky should be clear.',
    });
    expect(verdict(NIGHT, [testPass()], [jupiter], NOW, 'UTC', EN).headline).toContain('outside');
    expect(verdict(NIGHT, [faint], [hidden], NOW, 'UTC', EN).headline).toBe('Stay in tonight.');
  });

  it('has an answer for nights without passes or darkness', () => {
    expect(headline([])).toBe('Nothing more tonight.');
    expect(headline([], NOW, { ...span, dark: null })).toBe('Too bright tonight.');
    expect(
      verdict({ next: new Date('2026-08-24T22:00:00Z') }, [], [], NOW, 'UTC', EN).detail,
    ).toContain('24 August');
  });
});

describe('bestPass', () => {
  it('prefers a clear pass to a higher one behind clouds', () => {
    const clear = testPass({ id: 'clear', top: 40 });

    expect(bestPass([testPass({ top: 80, cloudCover: 90 }), clear])).toBe(clear);
  });

  it('prefers a Starlink train to other satellites, but not to a space station', () => {
    const train = testPass({ satellite: 2, train: 20, top: 30 });
    const faint = testPass({ satellite: 1, top: 85 });
    const station = testPass({ top: 20 });

    expect(bestPass([faint, train])).toBe(train);
    expect(bestPass([faint, train, station])).toBe(station);
    expect(verdict(NIGHT, [train], [], NOW, 'UTC', EN).detail).toContain('A Starlink train');
  });

  it('prefers a space station to a higher faint satellite', () => {
    const station = testPass({ top: 30 });

    expect(bestPass([testPass({ satellite: 1, top: 85 }), station])).toBe(station);
  });
});
