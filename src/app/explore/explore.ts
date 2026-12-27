import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
  viewChild,
  viewChildren,
  afterNextRender,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Clock } from '../clock';
import { satelliteResource } from '../data/satellites';
import { stationTrack } from '../data/station';
import { Language } from '../language/language';
import { Combobox } from '../layout/combobox';
import { Icon } from '../layout/icon';
import { recentPlaces } from '../place/place';
import type { Coordinates } from '../sky/night';
import { underTheSun } from '../sky/sunlight';
import type { Globe } from './globe';
import { KINDS, LANDMARKS, World, WORLDS } from './landmarks';

const EARTH_RADIUS = 6371;
/** What each world shows first: the near side, the volcanoes with the canyons, the visitor's half. */
const FRONT: Record<World, Coordinates> = {
  Moon: { latitude: 0, longitude: 0 },
  Mars: { latitude: 5, longitude: -95 },
  Earth: { latitude: 25, longitude: 15 },
};

interface Mark extends Coordinates {
  id: string;
  name: string;
  about: string;
  /** Made by people, or people themselves. */
  human: boolean;
  /** In radii of the world. */
  radius: number;
  size?: number;
}

/** The Moon, Mars and the Earth to turn, with the places worth knowing. */
@Component({
  imports: [Combobox, Icon, RouterLink],
  selector: 'app-explore',
  templateUrl: './explore.html',
})
export class Explore {
  private readonly router = inject(Router);
  private readonly params = toSignal(inject(ActivatedRoute).queryParams, { requireSync: true });
  private readonly language = inject(Language);
  private readonly clock = inject(Clock);
  protected readonly messages = this.language.messages;
  protected readonly text = computed(() => this.messages().explore);

  protected readonly worlds = WORLDS;
  protected readonly world = computed<World>(
    () => WORLDS.find((world) => world === this.params()['world']) ?? 'Moon',
  );
  protected readonly selectedId = computed<string | null>(() => this.params()['show'] ?? null);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly labels = viewChildren<ElementRef<HTMLElement>>('label');
  private readonly globe = signal<Globe | null>(null);
  protected readonly state = signal<'loading' | 'ready' | 'failed'>('loading');
  /** Null follows the world: the Earth is worth seeing with its night. */
  private readonly wantsSun = signal<boolean | null>(null);
  protected readonly sunlit = computed(() => this.wantsSun() ?? this.world() === 'Earth');

  private readonly satellites = satelliteResource(() => this.world() === 'Earth');
  private readonly station = stationTrack(
    computed(() => (this.satellites.hasValue() ? this.satellites.value().satellites : undefined)),
  );
  private readonly home = recentPlaces()[0];

  /** The place of the visitor and the space station come first: their names are never left out. */
  protected readonly marks = computed<Mark[]>(() => {
    const language = this.language.code();
    const places = LANDMARKS[this.world()].map((place) => ({
      ...place,
      name: place.words[language][0],
      about: place.words[language][1],
      human: ['landing', 'launch', 'observatory'].includes(place.kind),
      radius: 1,
    }));
    return this.world() === 'Earth'
      ? [...this.stationMark(), ...this.homeMark(), ...places]
      : places;
  });
  private readonly homeMark = computed<Mark[]>(() =>
    this.home
      ? [
          {
            id: 'home',
            name: this.home.name ?? this.messages().tonight.here,
            about: this.text().home,
            latitude: this.home.latitude,
            longitude: this.home.longitude,
            human: true,
            radius: 1,
          },
        ]
      : [],
  );
  private readonly stationMark = computed<Mark[]>(() => {
    const point = this.station.point();
    return point
      ? [
          {
            id: 'station',
            name: this.messages().names.station,
            about: this.text().station,
            latitude: point.latitude,
            longitude: point.longitude,
            human: true,
            radius: 1 + point.height / EARTH_RADIUS,
          },
        ]
      : [];
  });

  protected readonly selected = computed(() => {
    const mark = this.marks().find(({ id }) => id === this.selectedId());
    if (!mark) return null;
    const number = new Intl.NumberFormat(this.messages().locale);
    return { ...mark, across: mark.size ? this.text().across(number.format(mark.size)) : '' };
  });
  protected readonly groups = computed(() => {
    const { kinds, moving } = this.text();
    const marks = this.marks();
    const name = (id: string) => marks.find((mark) => mark.id === id)!.name;
    const own = marks.filter(({ id }) => id === 'home' || id === 'station');
    return [
      { title: moving, options: own.map(({ id, name }) => ({ id, name })) },
      ...KINDS.map((kind) => ({
        title: kinds[kind],
        options: LANDMARKS[this.world()]
          .filter((place) => place.kind === kind)
          .map(({ id }) => ({ id, name: name(id) })),
      })),
    ].filter(({ options }) => options.length);
  });

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.messages().layout.explore} | Vesper`));

    let left = false;
    inject(DestroyRef).onDestroy(() => {
      left = true;
      this.globe()?.dispose();
    });
    afterNextRender(async () => {
      try {
        // Loaded only here: the other pages do without this large library.
        const { Globe } = await import('./globe');
        if (left) return;
        this.globe.set(new Globe(this.canvas().nativeElement, () => this.placeLabels()));
      } catch (error) {
        console.warn('No 3D view', error);
        this.state.set('failed');
      }
    });

    effect(async () => {
      const globe = this.globe();
      const world = this.world();
      if (!globe) return;
      this.state.set('loading');
      const mark = untracked(this.selected);
      const front = world === 'Earth' && this.home ? this.home : FRONT[world];
      globe.show(mark ?? front, mark?.size, true);
      try {
        await globe.dress(`globes/${world.toLowerCase()}.webp`);
        if (this.world() === world) this.state.set('ready');
      } catch {
        if (this.world() === world) this.state.set('failed');
      }
    });
    effect(() =>
      this.globe()?.light(this.sunlit() ? underTheSun(this.world(), this.clock.now()) : null),
    );
    effect(() =>
      this.globe()?.draw(
        this.world() === 'Earth'
          ? this.station
              .ahead()
              .map((point) => ({ ...point, radius: 1 + point.height / EARTH_RADIUS }))
          : [],
      ),
    );
    // Labels that are new or have moved find their place with the next picture.
    effect(() => {
      this.labels();
      this.marks();
      this.selectedId();
      this.state();
      this.globe()?.touch();
    });
  }

  protected open(world: World): void {
    this.wantsSun.set(null);
    void this.router.navigate([], { queryParams: { world }, replaceUrl: true });
  }

  protected choose(id: string): void {
    const mark = this.marks().find((each) => each.id === id);
    if (!mark) return;
    this.globe()?.show(mark, mark.size ?? 0);
    void this.router.navigate([], {
      queryParams: { world: this.world(), show: id },
      replaceUrl: true,
    });
  }

  protected toggleSun(): void {
    this.wantsSun.set(!this.sunlit());
  }

  protected zoom(factor: number): void {
    this.globe()?.zoom(factor);
  }

  protected key(event: KeyboardEvent): void {
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, 10],
      ArrowDown: [0, -10],
    };
    if (event.key in turns) this.globe()?.turn(...turns[event.key]);
    else if (event.key === '+') this.zoom(0.8);
    else if (event.key === '-') this.zoom(1.25);
    else return;
    event.preventDefault();
  }

  /**
   * After every picture, and past Angular's bindings, because it can happen sixty times a second.
   * A name that would cover another one or be cut off is left out, its dot stays.
   */
  private placeLabels(): void {
    const globe = this.globe();
    if (!globe) return;
    const taken: { x: number; y: number; width: number }[] = [];
    const marks = this.marks();
    const labels = this.labels();
    const across = labels[0]?.nativeElement.parentElement?.clientWidth ?? 0;
    const order = marks.map((_, index) => index);
    order.sort((a, b) => this.isSelected(marks[b]) - this.isSelected(marks[a]));
    for (const index of order) {
      const element = labels[index]?.nativeElement;
      if (!element) continue;
      const mark = marks[index];
      const { x, y, hidden } = globe.spot(mark, mark.radius);
      element.style.visibility = hidden || this.state() !== 'ready' ? 'hidden' : 'visible';
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (hidden) continue;
      const width = mark.name.length * 7.5 + 10;
      const whole = x > width / 2 && x < across - width / 2;
      const free =
        (whole || mark.id === this.selectedId()) &&
        taken.every(
          (other) =>
            Math.abs(other.y - y) > 20 || Math.abs(other.x - x) > (other.width + width) / 2,
        );
      element.classList.toggle('nameless', !free);
      if (free) taken.push({ x, y, width });
    }
  }

  private isSelected(mark: Mark): number {
    return mark.id === this.selectedId() ? 1 : 0;
  }
}
