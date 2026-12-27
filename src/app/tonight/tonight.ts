import {
  afterRenderEffect,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  linkedSignal,
  resource,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { fromEvent, map, merge } from 'rxjs';
import { CalendarButton } from '../calendar/calendar-button';
import { Clock } from '../clock';
import { clearestCover, valueAt, weatherResource } from '../data/weather';
import { satelliteResource } from '../data/satellites';
import { spaceWeatherResource } from '../data/space-weather';
import { Language } from '../language/language';
import { LanguageSwitch } from '../language/language-switch';
import { fromParams, Place } from '../place/place';
import { auroraDuring } from '../sky/aurora';
import { moonDuring, planetsDuring } from '../sky/bodies';
import { Night, nightAt, NoNight } from '../sky/night';
import { isSamePass, Pass, PassForecast } from '../sky/pass';
import { Calculator } from '../sky/calculator';
import { bestPass, verdict } from '../sky/verdict';
import { about, calendarDay, clock, instruction, isHighlight, passName } from '../sky/words';
import { Asteroids } from './asteroids';
import { ComingNights } from './coming-nights';
import { NightTimeline } from './night-timeline';
import { PassFinder } from './pass-finder';
import { PassCountdown } from './pass-countdown';
import { PassList } from './pass-list';
import { ShareButton } from './share-button';
import { Sightings } from './sightings';
import { SkyEvents } from './sky-events';
import { NightWeather } from './night-weather';
import { StationMap } from './station-map';
import { SkyView } from './sky-view';

/** Predictions from older orbits can be wrong by minutes. */
const OLD_DATA = 3 * 86_400_000;

const sameNight = (a: Night | NoNight, b: Night | NoNight) =>
  'dark' in a && 'dark' in b && Math.abs(a.start.getTime() - b.start.getTime()) < 60_000;

@Component({
  imports: [
    Asteroids,
    CalendarButton,
    PassCountdown,
    PassFinder,
    ComingNights,
    SkyEvents,
    LanguageSwitch,
    NightTimeline,
    NightWeather,
    PassList,
    RouterLink,
    ShareButton,
    Sightings,
    SkyView,
    StationMap,
  ],
  selector: 'app-tonight',
  templateUrl: './tonight.html',
})
export class Tonight {
  private readonly calculator = inject(Calculator);
  private readonly params = toSignal(inject(ActivatedRoute).queryParams, { requireSync: true });
  protected readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().tonight);
  protected readonly now = inject(Clock).now;

  /** The route's guard lets only valid places in. The last one stays while leaving the page. */
  protected readonly place = linkedSignal<Place | null, Place>({
    source: () => fromParams(this.params()),
    computation: (place, previous) => place ?? previous!.value,
  });

  protected readonly placeLabel = computed(() => {
    const { name } = this.place();
    return name ? this.text().inPlace(name) : this.text().here;
  });

  protected readonly satellites = satelliteResource();
  private readonly weather = weatherResource(this.place);
  protected readonly forecast = computed(() =>
    this.weather.hasValue() ? this.weather.value() : undefined,
  );
  protected readonly clouds = computed(() => this.forecast()?.clouds);

  private readonly night = computed(() => nightAt(this.now(), this.place()), { equal: sameNight });
  /** Null where the Sun stays up. */
  protected readonly realNight = computed(() => {
    const night = this.night();
    return 'dark' in night ? night : null;
  });
  protected readonly moon = computed(() => {
    const night = this.realNight();
    return night && moonDuring(night, this.place());
  });
  protected readonly planets = computed(() => {
    const dark = this.realNight()?.dark;
    return dark ? planetsDuring(dark, this.place()) : [];
  });
  private readonly spaceWeather = spaceWeatherResource();
  /** Unknown is the same as none: without a forecast nothing is promised. */
  protected readonly aurora = computed(() => {
    const dark = this.realNight()?.dark;
    const aurora =
      dark &&
      this.spaceWeather.hasValue() &&
      auroraDuring(dark, this.place(), this.spaceWeather.value());
    return aurora && aurora.end > this.now() ? aurora : null;
  });
  private readonly planetsAhead = computed(() =>
    this.planets()
      .filter(({ end }) => end > this.now())
      .map((planet) => ({
        ...planet,
        cloudCover: clearestCover(this.clouds(), planet.start, planet.end, this.now()),
      })),
  );

  private readonly passes = resource({
    params: () => {
      const night = this.night();
      if (!this.satellites.hasValue() || !('dark' in night) || !night.dark) return undefined;
      return {
        satellites: this.satellites.value().satellites,
        place: this.place(),
        dark: night.dark,
      };
    },
    loader: ({ params, abortSignal }) => this.calculator.run('passes', params, abortSignal),
  });

  private readonly tonights = computed<Pass[]>(() =>
    this.passes.hasValue() ? this.passes.value() : [],
  );
  /** To ask whether it was seen: the last bright pass that is over or has begun. */
  protected readonly recentPass = computed(
    () =>
      this.tonights()
        .filter((pass) => isHighlight(pass) && pass.start.time <= this.now())
        .at(-1) ?? null,
  );

  /** Everything that can still be seen tonight. */
  private readonly ahead = computed<PassForecast[]>(() => {
    return this.tonights()
      .filter(({ end }) => end.time > this.now())
      .map((pass) => ({ ...pass, cloudCover: valueAt(this.clouds(), pass.highest.time) }));
  });
  protected readonly highlights = computed(() => this.ahead().filter(isHighlight));
  protected readonly others = computed(() => this.ahead().filter((pass) => !isHighlight(pass)));

  protected readonly failed = computed(() => !!(this.satellites.error() ?? this.passes.error()));
  protected readonly loading = computed(
    () => this.satellites.isLoading() || this.passes.isLoading() || this.weather.isLoading(),
  );
  protected readonly verdict = computed(() =>
    verdict(
      this.night(),
      this.ahead(),
      this.planetsAhead(),
      this.now(),
      this.place().timeZone,
      this.messages(),
    ),
  );

  protected readonly passName = passName;
  protected readonly about = about;
  /** A shared link can name a pass. */
  private readonly chosen = signal<string | null>(this.params()['pass'] ?? null);
  protected readonly selected = computed(
    () =>
      this.ahead().find(({ id }) => id === this.chosen()) ??
      this.ahead().find(({ id }) => isSamePass(id, this.chosen() ?? '')) ??
      bestPass(this.ahead()),
  );
  protected readonly instruction = computed(() => {
    const pass = this.selected();
    if (!pass) return null;
    const text = instruction(pass, this.place().timeZone, this.messages());
    const degrees = valueAt(this.forecast()?.feelsLike, pass.start.time);
    return degrees !== null ? `${text} ${this.text().feelsLike(Math.round(degrees) || 0)}` : text;
  });

  /** The afterglow is strongest at dusk and dawn and never quite gone. */
  protected readonly glow = computed(() => {
    const sun = this.selected()?.sunAltitude ?? -12;
    return Math.min(1, Math.max(0.35, 1 + (sun + 12) / 18));
  });

  protected readonly updated = computed(() => {
    if (!this.satellites.hasValue()) return null;
    const time = new Date(this.satellites.value().updated);
    const { timeZone } = this.place();
    return {
      text: `${calendarDay(time, timeZone, this.messages())}, ${clock(time, timeZone)}`,
      old: this.now().getTime() - time.getTime() > OLD_DATA,
    };
  });

  protected readonly offline = toSignal(
    merge(fromEvent(window, 'online'), fromEvent(window, 'offline')).pipe(
      map(() => !navigator.onLine),
    ),
    { initialValue: !navigator.onLine },
  );

  private readonly sky = viewChild('sky', { read: ElementRef<HTMLElement> });

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(this.text().title));

    // On a phone the chart may have scrolled out of view when a pass in the list is chosen.
    afterRenderEffect(() => {
      if (this.chosen()) this.sky()?.nativeElement.scrollIntoView({ block: 'nearest' });
    });
  }

  protected select(pass: Pass): void {
    this.chosen.set(pass.id);
  }

  protected retry(): void {
    if (this.satellites.error()) this.satellites.reload();
    else this.passes.reload();
  }
}
