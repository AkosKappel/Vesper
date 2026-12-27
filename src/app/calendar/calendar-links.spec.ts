import { calendarLinks } from './calendar-links';

describe('calendarLinks', () => {
  const links = calendarLinks({
    id: '1',
    start: new Date('2026-12-28T04:08:10.500Z'),
    end: new Date('2026-12-28T04:10:00Z'),
    title: 'Vesmírna stanica & Mesiac',
    description: 'O 05:08 sa pozri na východ.',
    place: 'Bratislava',
    url: 'https://vesper.akoskappel.dev/?lat=48.15',
  });
  const find = (name: string) => new URL(links.find((link) => link.name === name)!.url);

  it('hands over the time in UTC and the text unharmed', () => {
    const google = find('Google').searchParams;
    expect(google.get('dates')).toBe('20261228T040810Z/20261228T041000Z');
    expect(google.get('text')).toBe('Vesmírna stanica & Mesiac');
    expect(google.get('details')).toContain('https://vesper.akoskappel.dev/?lat=48.15');

    const outlook = find('Outlook');
    expect(outlook.searchParams.get('startdt')).toBe('2026-12-28T04:08:10Z');
    expect(outlook.search).not.toContain('+');
    expect(find('Yahoo').searchParams.get('et')).toBe('20261228T041000Z');
  });
});
