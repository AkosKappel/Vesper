import { calendarFile } from './calendar-file';

const ENTRY = {
  id: '25544-1',
  start: new Date('2026-12-28T04:08:23.958Z'),
  end: new Date('2026-12-28T04:10:33Z'),
  title: 'Vesmírna stanica',
  description: 'O 05:08 sa pozri na východ, stredne vysoko; rozžiari sa tam, keď vyletí z tieňa.',
  place: 'Bratislava',
  url: 'https://vesper.akoskappel.dev/?name=Bratislava&lat=48.15&lon=17.11&tz=Europe%2FBratislava',
};

describe('calendarFile', () => {
  const file = calendarFile(ENTRY, new Date('2026-12-27T17:00:00Z'));

  it('writes times in UTC', () => {
    expect(file).toContain('DTSTART:20261228T040823Z\r\nDTEND:20261228T041033Z');
  });

  it('keeps every line within 75 bytes and loses nothing', () => {
    const lines = file.split('\r\n');

    expect(Math.max(...lines.map((line) => new TextEncoder().encode(line).length))).toBeLessThan(
      76,
    );
    expect(file.replaceAll('\r\n ', '')).toContain(`URL:${ENTRY.url}`);
  });

  it('escapes what has a meaning in the format', () => {
    expect(file.replaceAll('\r\n ', '')).toContain('na východ\\, stredne vysoko\\; rozžiari');
  });
});
