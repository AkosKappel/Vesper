import { EN } from './en';
import { SK } from './sk';

const DIRECTIONS = [0, 1, 2, 3, 4, 5, 6, 7];

describe('texts with numbers', () => {
  it('use the three Slovak plural forms', () => {
    expect([1, 2, 4, 5, 6].map(SK.place.found)).toEqual([
      'Našlo sa 1 miesto',
      'Našli sa 2 miesta',
      'Našli sa 4 miesta',
      'Našlo sa 5 miest',
      'Našlo sa 6 miest',
    ]);
    expect([1, 2, 5].map((count) => SK.instruction.sinks('na juhu', count))).toEqual([
      'O minútu zapadne na juhu.',
      'Po 2 minútach zapadne na juhu.',
      'Po 5 minútach zapadne na juhu.',
    ]);
  });

  it('use the two English plural forms', () => {
    expect([1, 2].map(EN.place.found)).toEqual(['1 place found', '2 places found']);
    expect([1, 2].map((count) => EN.instruction.sinks('in the south', count))).toEqual([
      'It sinks in the south, a minute later.',
      'It sinks in the south, 2 minutes later.',
    ]);
  });

  it('do not multiply by one', () => {
    expect(EN.asteroids.distance('1')).toBe('As far as the Moon');
    expect(EN.asteroids.distance('1.1')).toBe('1.1 times as far as the Moon');
    expect(SK.asteroids.distance('1')).toBe('Rovnako ďaleko ako Mesiac');
  });
});

describe('texts with directions', () => {
  it('never repeat a word', () => {
    for (const messages of [EN, SK]) {
      for (const direction of DIRECTIONS) {
        const [towards, where] = [messages.towards(direction), messages.inThe(direction)];
        const texts = [
          messages.skyMap.label(towards, messages.heights[0]),
          messages.skyMap.where('20:00', messages.heights[1], where),
          messages.instruction.look(towards, '20:00'),
          messages.instruction.climbs(messages.heights[2], where),
          messages.live.now(where, messages.heights[3]),
          messages.light.flew('20:00', where, '20:05', where),
        ];
        for (const text of texts) expect(text).not.toMatch(/(^|\s)(\p{L}+) \2(\s|$)/iu);
      }
    }
  });
});
