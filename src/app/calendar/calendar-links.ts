import type { CalendarEntry } from './calendar-file';

/** Web calendars that take an entry from a link. */
export function calendarLinks(entry: CalendarEntry): { name: string; url: string }[] {
  const { title, description, place, start, end, url } = entry;
  const details = `${description}\n\n${url}`;
  const [from, to] = [start, end].map((time) => time.toISOString().replace(/\.\d+/, ''));
  const [shortFrom, shortTo] = [from, to].map((time) => time.replace(/[-:]/g, ''));

  const google = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${shortFrom}/${shortTo}`,
    details,
    location: place,
  });
  const outlook = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title,
    startdt: from,
    enddt: to,
    body: details,
    location: place,
  });
  const yahoo = new URLSearchParams({
    v: '60',
    title,
    st: shortFrom,
    et: shortTo,
    desc: details,
    in_loc: place,
  });
  // Outlook shows a plus sign where the others expect a space.
  const outlookQuery = outlook.toString().replaceAll('+', '%20');
  return [
    { name: 'Google', url: `https://calendar.google.com/calendar/render?${google}` },
    {
      name: 'Outlook',
      url: `https://outlook.live.com/calendar/0/deeplink/compose?${outlookQuery}`,
    },
    {
      name: 'Microsoft 365',
      url: `https://outlook.office.com/calendar/0/deeplink/compose?${outlookQuery}`,
    },
    { name: 'Yahoo', url: `https://calendar.yahoo.com/?${yahoo}` },
  ];
}
