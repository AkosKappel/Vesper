import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  linkedSignal,
  resource,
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
import { auroraOvalResource } from '../data/aurora-oval';
import { satelliteResource } from '../data/satellites';
import { stationTrack } from '../data/station';
import { Language } from '../language/language';
import { Combobox } from '../layout/combobox';
import { Icon } from '../layout/icon';
import { reloadForNewVersion } from '../new-version';
import { recentPlaces } from '../place/place';
import { Calculator } from '../sky/calculator';
import { Coordinates, nightAt, sameNight } from '../sky/night';
import { entersShadow, isSamePass, leavesShadow, Pass } from '../sky/pass';
import { underTheSun } from '../sky/sunlight';
import { clock as clockText, isHighlight, passName } from '../sky/words';
import { groundPointAt } from '../sky/world';
import type { Globe } from './globe';
import { KINDS, LANDMARKS, World, WORLDS } from './landmarks';
import { hiddenLayers, Layer, rememberHidden } from './layers';
import { MissionPhotos } from './mission-photos';
import { MISSIONS } from './missions';
import { WorldSwitch } from './world-switch';

const EARTH_RADIUS = 6371;
const MINUTE = 60_000;
/** Of the flight that is drawn, before and after a pass is highest. */
const AROUND = 30;
/** A globe covered in dots would explain nothing. */
const MOST_PASSES = 12;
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
  imports: [Combobox, Icon, MissionPhotos, RouterLink, WorldSwitch],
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

  protected readonly world = computed<World>(
    () => WORLDS.find((world) => world === this.params()['world']) ?? 'Moon',
  );
  private readonly wantedId = computed<string | null>(() => this.params()['show'] ?? null);
  /** With newer orbits the name of a pass can change a little. */
  protected readonly selectedId = computed(() => this.pass()?.id ?? this.wantedId());

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly labels = viewChildren<ElementRef<HTMLElement>>('label');
  private readonly globe = signal<Globe | null>(null);
  protected readonly state = signal<'loading' | 'ready' | 'failed'>('loading');
  /** Null follows the world: the Earth is worth seeing with its night. */
  private readonly wantsSun = linkedSignal<World, boolean | null>({
    source: this.world,
    computation: () => null,
  });
  protected readonly sunlit = computed(() => this.wantsSun() ?? this.world() === 'Earth');

  private readonly hidden = signal(hiddenLayers());
  /** Those that make sense now. Polar lights are not known hours ahead, for the time of a pass. */
  protected readonly layers = computed(() => {
    const names: Layer[] =
      this.world() !== 'Earth'
        ? ['places']
        : ['places', 'cities', this.pass() ? 'shadow' : 'polarLights', 'path'];
    return names.map((name) => {
      const possible = this.sunlit() || name === 'places' || name === 'path';
      return { name, possible, shown: possible && !this.hidden().includes(name) };
    });
  });
  private readonly shows = (name: Layer) =>
    this.layers().some((layer) => layer.name === name && layer.shown);
  /** Only what can be seen is explained. */
  protected readonly hint = computed(() => {
    const { hints, layerHints } = this.text();
    const parts = (['cities', 'polarLights', 'path'] as const).filter(this.shows);
    return [hints[this.world()], ...parts.map((name) => layerHints[name])].join(' ');
  });

  private readonly satellites = satelliteResource(() => this.world() === 'Earth');
  private readonly station = stationTrack(
    computed(() => (this.satellites.hasValue() ? this.satellites.value().satellites : undefined)),
  );
  private readonly home = recentPlaces()[0];
  private readonly calculator = inject(Calculator);

  private readonly night = computed(
    () => {
      const night = this.world() === 'Earth' && this.home && nightAt(this.clock.now(), this.home);
      return night && 'dark' in night ? night : null;
    },
    { equal: (a, b) => a === b || (!!a && !!b && sameNight(a, b)) },
  );
  private readonly allPasses = resource({
    params: () => {
      const dark = this.night()?.dark;
      return dark && this.satellites.hasValue()
        ? { satellites: this.satellites.value().satellites, place: this.home, dark }
        : undefined;
    },
    loader: ({ params, abortSignal }) => this.calculator.run('passes', params, abortSignal),
  });
  /** What crosses the visitor's sky tonight: stations and trains, then what climbs highest. */
  private readonly passes = computed<Pass[]>(() => {
    const now = this.clock.now();
    const wanted = this.wantedId() ?? '';
    const importance = (pass: Pass) =>
      (isSamePass(pass.id, wanted) ? 1000 : isHighlight(pass) ? 100 : 0) + pass.highest.altitude;
    return (this.allPasses.hasValue() ? this.allPasses.value() : [])
      .filter((pass) => pass.end.time > now || isSamePass(pass.id, wanted))
      .sort((a, b) => importance(b) - importance(a))
      .slice(0, MOST_PASSES)
      .sort((a, b) => a.start.time.getTime() - b.start.time.getTime());
  });
  private readonly pass = computed(
    () => this.passes().find(({ id }) => isSamePass(id, this.wantedId() ?? '')) ?? null,
  );
  /** A chosen pass turns the whole globe to its time. */
  private readonly time = computed(() => this.pass()?.highest.time ?? this.clock.now());
  private readonly passTrack = resource({
    params: () => {
      const pass = this.pass();
      const satellite =
        pass &&
        this.satellites.hasValue() &&
        this.satellites.value().satellites.find((each) => each.NORAD_CAT_ID === pass.satellite);
      if (!pass || !satellite) return undefined;
      const from = new Date(pass.highest.time.getTime() - AROUND * MINUTE);
      return { satellite, from, minutes: 2 * AROUND };
    },
    loader: ({ params, abortSignal }) => this.calculator.run('ground', params, abortSignal),
  });
  private readonly track = computed(() => {
    if (this.world() !== 'Earth') return [];
    if (!this.pass()) return this.station.ahead();
    return this.passTrack.hasValue() ? this.passTrack.value() : [];
  });
  private readonly aurora = auroraOvalResource(() => this.shows('polarLights'));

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
      ? [...this.flyingMark(), ...this.homeMark(), ...places]
      : places;
  });
  /** Without the places, the visitor, what flies and what was chosen stay. */
  protected readonly drawnMarks = computed(() => {
    if (this.shows('places')) return this.marks();
    const kept = ['home', this.flyingMark()[0]?.id, this.selectedId()];
    return this.marks().filter(({ id }) => kept.includes(id));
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
  private readonly flyingMark = computed<Mark[]>(() => {
    const pass = this.pass();
    const point = pass ? groundPointAt(this.track(), pass.highest.time) : this.station.point();
    return point
      ? [
          {
            id: pass?.id ?? 'station',
            name: pass ? passName(pass, this.messages()) : this.messages().names.station,
            about: pass ? this.passText(pass, point.height) : this.text().station,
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
  protected readonly mission = computed(() => MISSIONS[this.selected()?.id ?? ''] ?? null);
  protected readonly groups = computed(() => {
    const { kinds, moving } = this.text();
    const marks = this.marks();
    const name = (id: string) => marks.find((mark) => mark.id === id)!.name;
    const own = marks.filter(({ id }) => id === 'home' || id === 'station');
    const passes = this.passes().map((pass) => ({
      id: pass.id,
      name: `${clockText(pass.highest.time, this.home.timeZone)} ${passName(pass, this.messages())}`,
    }));
    return [
      { title: moving, options: own.map(({ id, name }) => ({ id, name })) },
      { title: this.text().passes, options: passes },
      ...KINDS.map((kind) => ({
        title: kinds[kind],
        options: LANDMARKS[this.world()]
          .filter((place) => place.kind === kind)
          .map(({ id }) => ({ id, name: name(id) })),
      })),
    ].filter(({ options }) => options.length);
  });

  /** Changes when something is chosen or its place becomes known, not while it moves. */
  private readonly target = computed(
    () => {
      const mark = this.marks().find(({ id }) => id === this.selectedId());
      return mark && { ...mark, world: this.world() };
    },
    { equal: (a, b) => a?.id === b?.id && a?.world === b?.world },
  );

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
        if (!left && reloadForNewVersion(error)) return;
        console.warn('No 3D view', error);
        this.state.set('failed');
      }
    });

    effect(async () => {
      const globe = this.globe();
      const world = this.world();
      if (!globe) return;
      this.state.set('loading');
      const mark = untracked(this.target);
      const front = world === 'Earth' && this.home ? this.home : FRONT[world];
      globe.show(mark ?? front, mark?.size, true);
      try {
        const lights = world === 'Earth' ? 'globes/lights.webp' : undefined;
        await globe.dress(`globes/${world.toLowerCase()}.webp`, lights);
        if (this.world() === world) this.state.set('ready');
      } catch {
        if (this.world() === world) this.state.set('failed');
      }
    });
    effect(() => {
      const target = this.target();
      // From far enough to see where a satellite comes from and where it goes.
      if (target) this.globe()?.show(target, target.radius > 1 ? undefined : (target.size ?? 0));
    });
    effect(() =>
      this.globe()?.light(this.sunlit() ? underTheSun(this.world(), this.time()) : null),
    );
    effect(() => this.globe()?.showShadow(this.shows('shadow')));
    effect(() => this.globe()?.showCities(this.shows('cities')));
    effect(() => {
      const shown = this.shows('polarLights');
      this.globe()?.showPolarLights(shown && this.aurora.hasValue() ? this.aurora.value() : null);
    });
    effect(() =>
      this.globe()?.draw(
        (this.shows('path') ? this.track() : []).map((point) => ({
          ...point,
          radius: 1 + point.height / EARTH_RADIUS,
        })),
      ),
    );
    // Labels that are new or have moved find their place with the next picture.
    effect(() => {
      this.labels();
      this.drawnMarks();
      this.selectedId();
      this.state();
      this.globe()?.touch();
    });
  }

  protected choose(id: string): void {
    void this.router.navigate([], {
      queryParams: { world: this.world(), show: id },
      replaceUrl: true,
    });
  }

  private passText(pass: Pass, height: number): string {
    const { passAbout } = this.text();
    const at = ({ time }: { time: Date }) => clockText(time, this.home.timeZone);
    const kilometres = new Intl.NumberFormat(this.messages().locale).format(Math.round(height));
    return [
      passAbout.high(at(pass.highest), kilometres),
      leavesShadow(pass) && passAbout.lightsUp(at(pass.start)),
      entersShadow(pass) && passAbout.fades(at(pass.end)),
      !leavesShadow(pass) && !entersShadow(pass) && passAbout.stays,
    ]
      .filter(Boolean)
      .join(' ');
  }

  protected toggleSun(): void {
    this.wantsSun.set(!this.sunlit());
  }

  protected toggle(layer: Layer): void {
    this.hidden.update((hidden) =>
      hidden.includes(layer) ? hidden.filter((each) => each !== layer) : [...hidden, layer],
    );
    rememberHidden(this.hidden());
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
    const marks = this.drawnMarks();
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
