import { Component, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Clock } from '../clock';
import { Language } from '../language/language';
import { Footer } from '../layout/footer';
import { Icon, IconName } from '../layout/icon';
import { fromParams, Place } from '../place/place';
import { moonDay, moonLook, nextPhases } from '../sky/moon';
import { gainedDaylight, nextSeason, Stretch, sunDay } from '../sky/sun';
import { calendarDay, clock, fullDay, height } from '../sky/words';
import { MoonPhase } from './moon-phase';
import { MoonPicture } from './moon-picture';

const DAY = 86_400_000;
const HOUR = 3_600_000;
/** One round of phases. */
const DAYS = 30;
/** Kilometres from which the Moon counts as close or far. */
const CLOSE = 370_000;
const FAR = 400_000;

/** The Moon and the Sun at a place: today, and the Moon on each of the next days. */
@Component({
  imports: [Footer, Icon, MoonPhase, MoonPicture],
  selector: 'app-moon',
  templateUrl: './moon.html',
})
export class Moon {
  private readonly params = toSignal(inject(ActivatedRoute).queryParams, { requireSync: true });
  protected readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().moonPage);
  private readonly now = inject(Clock).now;

  /** The route's guard lets only valid places in. The last one stays while leaving the page. */
  protected readonly place = linkedSignal<Place | null, Place>({
    source: () => fromParams(this.params()),
    computation: (place, previous) => place ?? previous!.value,
  });

  /** Everything here changes slowly. */
  private readonly hour = computed(() => Math.floor(this.now().getTime() / HOUR) * HOUR);

  protected readonly chosen = signal(0);
  protected readonly days = computed(() => {
    const { timeZone } = this.place();
    const { locale, moonPhases } = this.messages();
    const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone });
    const number = new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone });
    return Array.from({ length: DAYS }, (_, index) => {
      const time = new Date(this.hour() + index * DAY);
      const look = moonLook(time);
      return {
        ...look,
        index,
        weekday: weekday.format(time),
        day: number.format(time),
        label: `${fullDay(time, timeZone, this.messages())}: ${moonPhases[look.phase]}, ${Math.round(look.lit * 100)}%`,
      };
    });
  });

  protected readonly moon = computed(() => {
    const { timeZone } = this.place();
    const time = new Date(this.hour() + this.chosen() * DAY);
    const moon = moonDay(time, this.place());
    const { locale, moonPhases } = this.messages();
    const { distance } = moon;
    const text = this.text();
    const about = distance < CLOSE ? text.close : distance > FAR ? text.far : '';
    return {
      ...moon,
      name: moonPhases[moon.phase],
      day: this.chosen() ? fullDay(moon.highest, timeZone, this.messages()) : text.now,
      lit: text.lit(Math.round(moon.lit * 100)),
      explanation: text.phases[moon.phase],
      facts: [
        { icon: 'sunrise', name: text.rises, value: this.clock(moon.rise) },
        {
          icon: 'moon',
          name: text.highest,
          value:
            moon.altitude > 0
              ? `${this.clock(moon.highest)}, ${height(moon.altitude, this.messages())}`
              : text.down,
        },
        { icon: 'sunset', name: text.sets, value: this.clock(moon.set) },
        {
          icon: 'globe',
          name: text.distance,
          value: `${new Intl.NumberFormat(locale).format(Math.round(distance / 100) * 100)} km${about && `, ${about}`}`,
        },
      ] satisfies { icon: IconName; name: string; value: string }[],
    };
  });

  protected readonly phases = computed(() =>
    nextPhases(new Date(this.hour())).map(({ phase, time }) => ({
      phase,
      lit: [0, 0.5, 1, 0.5][phase / 2],
      name: this.messages().moonPhases[phase],
      time: `${calendarDay(time, this.place().timeZone, this.messages())}, ${this.clock(time)}`,
    })),
  );

  private readonly sunDay = computed(() => sunDay(new Date(this.hour()), this.place()));
  protected readonly sun = computed(() => {
    const day = this.sunDay();
    const text = this.text();
    const minutes = Math.round(day.length / 60_000);
    const span = ({ start, end }: Stretch) =>
      start && end ? `${this.clock(start)} – ${this.clock(end)}` : null;
    const both = ({ morning, evening }: { morning: Stretch; evening: Stretch }) =>
      [span(morning), span(evening)].filter(Boolean).join(', ') || text.none;
    const season = nextSeason(this.now());
    return {
      headline:
        day.length === 0
          ? text.polarNight
          : day.length === DAY
            ? text.polarDay
            : text.length(Math.floor(minutes / 60), minutes % 60),
      change:
        day.length === 0 || day.length === DAY
          ? ''
          : text.change(Math.round(gainedDaylight(day, this.place()) / 60_000)),
      facts: [
        { icon: 'sunrise', name: text.sunrise, value: this.clock(day.daylight.start) },
        { icon: 'sunset', name: text.sunset, value: this.clock(day.daylight.end) },
        {
          icon: 'sun',
          name: text.noon,
          value: `${this.clock(day.noon)}, ${Math.round(day.noonAltitude) || 0}°`,
        },
        { icon: 'star', name: text.golden, value: both(day.golden) },
        { icon: 'eye', name: text.blue, value: both(day.blue) },
        {
          icon: 'calendar',
          name: text.seasons[season.season],
          value: calendarDay(season.time, this.place().timeZone, this.messages()),
        },
      ] satisfies { icon: IconName; name: string; value: string }[],
    };
  });

  /** The day from midnight to midnight: bars that lie on each other, the brightest on top. */
  protected readonly bars = computed(() => {
    const { noon, daylight, bright, twilight, noonAltitude } = this.sunDay();
    const midnight = noon.getTime() - DAY / 2;
    const at = (time: Date) => ((time.getTime() - midnight) / DAY) * 100;
    const bar = ({ start, end }: Stretch, altitude: number, color: string) => {
      if (noonAltitude < altitude) return [];
      const left = start ? at(start) : 0;
      return [{ color, left, width: (end ? at(end) : 100) - left }];
    };
    return [
      ...bar(twilight, -18, 'bg-dusk'),
      ...bar(bright, -6, 'bg-glow'),
      ...bar(daylight, -0.8, 'bg-horizon'),
    ];
  });
  protected readonly nowAt = computed(() => {
    const midnight = this.sunDay().noon.getTime() - DAY / 2;
    return ((this.now().getTime() - midnight) / DAY) * 100;
  });

  /** NASA replaces the picture several times an hour. */
  protected readonly sunPicture = computed(
    () => `https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_HMIIC.jpg?${this.hour()}`,
  );
  protected readonly sunFailed = signal(false);

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.text().title} | Vesper`));
  }

  private clock(time: Date | null): string {
    return time ? clock(time, this.place().timeZone) : this.text().never;
  }
}
