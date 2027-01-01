const DAY = 86_400_000;

/** What a calendar at the place shows, as an input for dates writes it: "2001-05-04". */
export const localDay = (time: Date, timeZone: string) => local(time, timeZone).slice(0, 10);

/** With hour and minute, as an input for both writes it: "2001-05-04T21:30". */
export const localMinute = (time: Date, timeZone: string) => local(time, timeZone).slice(0, 16);

/** The moment when calendar and clock of the place show this. */
export function timeAt(day: string, clock: string, timeZone: string): Date {
  const wanted = Date.parse(`${day}T${clock}Z`);
  const ahead = (time: number) => Date.parse(`${local(new Date(time), timeZone)}Z`) - time;
  // The second look counts when the clocks were changed close to that moment.
  const guess = wanted - ahead(wanted);
  return new Date(wanted - ahead(guess));
}

export const nextDay = (day: string) => new Date(Date.parse(day) + DAY).toISOString().slice(0, 10);

/** Swedish writes dates the way computers read them. */
const local = (time: Date, timeZone: string) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short', timeStyle: 'medium' })
    .format(time)
    .replace(' ', 'T');
