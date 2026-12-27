export interface CalendarEntry {
  id: string;
  start: Date;
  end: Date;
  title: string;
  description: string;
  place: string;
  url: string;
}

/** An iCalendar file (RFC 5545) with one entry and a reminder ten minutes before. */
export function calendarFile(entry: CalendarEntry, now: Date): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vesper//vesper.akoskappel.dev//EN',
    'BEGIN:VEVENT',
    `UID:${entry.id}@vesper.akoskappel.dev`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(entry.start)}`,
    `DTEND:${stamp(entry.end)}`,
    `SUMMARY:${escape(entry.title)}`,
    `DESCRIPTION:${escape(entry.description)}`,
    `LOCATION:${escape(entry.place)}`,
    `URL:${entry.url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-PT10M',
    `DESCRIPTION:${escape(entry.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
}

const stamp = (time: Date) => time.toISOString().replace(/[-:]|\.\d+/g, '');

const escape = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** Lines may have 75 bytes. A letter has up to 3 here, so 25 letters always fit. */
const fold = (line: string) =>
  new TextEncoder().encode(line).length <= 75 ? line : line.match(/.{1,24}/gu)!.join('\r\n ');
