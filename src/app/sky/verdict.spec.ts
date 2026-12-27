import { testPass } from '../testing';
import { Night } from './night';
import { bestPass, verdict } from './verdict';

const span = { start: new Date('2026-12-27T15:00:00Z'), end: new Date('2026-12-28T06:41:00Z') };
const NIGHT: Night = { ...span, dark: span };
const NOW = new Date('2026-12-27T16:00:00Z');

const headline = (passes: ReturnType<typeof testPass>[], now = NOW, night = NIGHT) =>
  verdict(night, passes, now, 'UTC').headline;

describe('verdict', () => {
  it('sends people outside for a clear pass', () => {
    expect(verdict(NIGHT, [testPass()], NOW, 'UTC')).toEqual({
      headline: 'Step outside at 16:42.',
      detail: 'The space station passes high in the south. The sky should be clear.',
    });
  });

  it('is urgent while the pass is happening', () => {
    expect(headline([testPass()], new Date('2026-12-27T16:43:00Z'))).toBe('Look up now.');
  });

  it('keeps people in when it is covered, but not when the clouds are unknown', () => {
    expect(headline([testPass({ cloudCover: 95 })])).toBe('Stay in tonight.');
    expect(verdict(NIGHT, [testPass({ cloudCover: null })], NOW, 'UTC').detail).toContain(
      'no cloud forecast',
    );
  });

  it('has an answer for nights without passes or darkness', () => {
    expect(headline([])).toBe('Nothing more tonight.');
    expect(headline([], NOW, { ...span, dark: null })).toBe('Too bright tonight.');
    expect(verdict({ next: new Date('2026-08-24T22:00:00Z') }, [], NOW, 'UTC').detail).toContain(
      '24 August',
    );
  });
});

describe('bestPass', () => {
  it('prefers a clear pass to a higher one behind clouds', () => {
    const clear = testPass({ id: 'clear', top: 40 });

    expect(bestPass([testPass({ top: 80, cloudCover: 90 }), clear])).toBe(clear);
  });

  it('prefers a space station to a higher faint satellite', () => {
    const station = testPass({ top: 30 });

    expect(bestPass([testPass({ satellite: 1, top: 85 }), station])).toBe(station);
  });
});
