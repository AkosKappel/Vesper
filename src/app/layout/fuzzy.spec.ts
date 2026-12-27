import { fuzzyFilter, fuzzyScore } from './fuzzy';

const NAMES = ['Orión', 'Blíženci', 'Hmlovina v Orióne', 'Veľká medvedica', 'Betelgeuse', 'Mars'];
const search = (query: string) =>
  fuzzyFilter(
    query,
    NAMES.map((name) => ({ name })),
  ).map(({ name }) => name);

describe('fuzzyFilter', () => {
  it('ignores accents and capitals and puts the best match first', () => {
    expect(search('orion')).toEqual(['Orión', 'Hmlovina v Orióne']);
    expect(search('BLIZ')).toEqual(['Blíženci']);
    expect(search('medvedica')).toEqual(['Veľká medvedica']);
  });

  it('forgives small typing errors, but not in short words', () => {
    expect(search('betelguese')).toEqual(['Betelgeuse']);
    expect(search('oroin')).toEqual(['Orión', 'Hmlovina v Orióne']);
    expect(search('mrs')).toEqual([]);
    expect(search('saturn')).toEqual([]);
  });

  it('returns everything without a search', () => {
    expect(search(' ')).toEqual(NAMES);
    expect(fuzzyScore('', 'Mars')).toBeGreaterThan(0);
  });
});
