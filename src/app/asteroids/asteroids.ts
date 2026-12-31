import { Component, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Clock } from '../clock';
import { allAsteroidsResource, Asteroid } from '../data/asteroid';
import { Language } from '../language/language';
import { Footer } from '../layout/footer';
import { Icon } from '../layout/icon';
import { fromParams, Place } from '../place/place';
import {
  Choice,
  chooseAsteroids,
  middleSize,
  MOON_DISTANCE,
  similarThing,
  SORTS,
} from '../sky/asteroids';
import { SizePicture } from './size-picture';

/** Of the list, before the button for more. */
const PAGE = 24;
/** Distances of the Moon at the top of the chart. JPL is asked for no more. */
const FARTHEST = 20;
/** Pixels across: the smallest that can still be seen, and one that hides no others. */
const DOTS = [8, 30];

/** The asteroids of these weeks: how close, how large and how fast. */
@Component({
  imports: [Footer, Icon, SizePicture],
  selector: 'app-asteroid-page',
  templateUrl: './asteroids.html',
})
export class AsteroidPage {
  private readonly params = toSignal(inject(ActivatedRoute).queryParams, { requireSync: true });
  private readonly now = inject(Clock).now;
  private readonly messages = inject(Language).messages;
  protected readonly words = computed(() => this.messages().asteroids);
  protected readonly text = computed(() => this.words().page);

  /** The route's guard lets only valid places in. The last one stays while leaving the page. */
  private readonly place = linkedSignal<Place | null, Place>({
    source: () => fromParams(this.params()),
    computation: (place, previous) => place ?? previous!.value,
  });

  protected readonly sorts = SORTS;
  protected readonly sizes = [10, 30, 100];
  protected readonly distances = [10, 5, 1];
  protected readonly choice = signal<Choice>({
    when: 'coming',
    sort: 'date',
    size: 0,
    within: FARTHEST,
  });

  protected readonly asteroids = allAsteroidsResource();
  private readonly found = computed(() =>
    chooseAsteroids(
      this.asteroids.hasValue() ? this.asteroids.value() : [],
      this.choice(),
      this.now(),
    ),
  );
  protected readonly count = computed(() => this.found().length);

  private readonly limit = linkedSignal({ source: this.choice, computation: () => PAGE });
  protected readonly hasMore = computed(() => this.count() > this.limit());
  protected readonly rows = computed(() =>
    this.found()
      .slice(0, this.limit())
      .map((asteroid) => this.describe(asteroid)),
  );

  /** Stays while it fits the filters. Otherwise the first of the list is compared. */
  protected readonly chosen = linkedSignal<Asteroid[], Asteroid | null>({
    source: this.found,
    computation: (found, previous) =>
      found.find(({ name }) => name === previous?.value?.name) ?? found[0] ?? null,
  });
  protected readonly about = computed(() => {
    const asteroid = this.chosen();
    if (!asteroid) return null;
    // A number comes before the name in brackets, and either is enough to find it.
    const designation = asteroid.name.split(' (')[0];
    return {
      ...this.describe(asteroid),
      asteroid,
      kilometres: `${this.number(asteroid.distance, 3)}\u00a0km`,
      compared: this.text().compared[similarThing(asteroid)],
      link: `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(designation)}`,
    };
  });

  protected readonly chart = computed(() => {
    const times = this.found().map(({ time }) => Date.parse(time));
    const now = this.now().getTime();
    const [first, last] = [Math.min(now, ...times), Math.max(now, ...times)];
    const span = last - first || 1;
    const largest = Math.max(...this.found().map(middleSize));
    const day = new Intl.DateTimeFormat(this.messages().locale, {
      day: 'numeric',
      month: 'short',
      timeZone: this.place().timeZone,
    });
    return {
      dots: this.found()
        .map((asteroid) => ({
          name: asteroid.name,
          left: ((Date.parse(asteroid.time) - first) / span) * 100,
          bottom: (asteroid.distance / MOON_DISTANCE / FARTHEST) * 100,
          size: Math.max(DOTS[0], DOTS[1] * Math.sqrt(middleSize(asteroid) / largest)),
          title: Object.values(this.describe(asteroid)).join('\n'),
        }))
        // Small ones lie on top of large ones.
        .sort((a, b) => b.size - a.size),
      days: [first, (first + last) / 2, last].map((time) => day.format(time)),
    };
  });
  protected readonly lines = [1, 5, 10, 15, 20].map((moons) => ({
    moons,
    bottom: (moons / FARTHEST) * 100,
  }));

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.text().title} | Vesper`));
  }

  protected change(part: Partial<Choice>): void {
    this.choice.update((choice) => ({ ...choice, ...part }));
  }

  protected compare(name: string): void {
    this.chosen.set(this.found().find((asteroid) => asteroid.name === name) ?? null);
  }

  protected showMore(): void {
    this.limit.update((limit) => limit + PAGE);
  }

  /** The day alone: for a new asteroid, the minute that JPL gives can be hours off. */
  private describe({ name, time, distance, smallest, largest, speed }: Asteroid) {
    const day = new Intl.DateTimeFormat(this.messages().locale, {
      dateStyle: 'long',
      timeZone: this.place().timeZone,
    });
    return {
      name,
      day: day.format(Date.parse(time)),
      distance: this.words().distance(this.number(distance / MOON_DISTANCE)),
      size: this.words().size(this.number(smallest), this.number(largest)),
      speed: this.words().speed(this.number(speed)),
    };
  }

  private number(value: number, digits = 2): string {
    const { locale } = this.messages();
    return new Intl.NumberFormat(locale, { maximumSignificantDigits: digits }).format(value);
  }
}
