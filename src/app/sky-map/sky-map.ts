import {
  afterRenderEffect,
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
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Clock } from '../clock';
import { cometResource } from '../data/comets';
import { starResource } from '../data/stars';
import { Language } from '../language/language';
import { Combobox } from '../layout/combobox';
import { Icon } from '../layout/icon';
import { ShareButton } from '../layout/share-button';
import { PhoneAim } from '../phone-aim';
import { fromParams, Place, toParams } from '../place/place';
import { Calculator } from '../sky/calculator';
import { scaleOf, Size, toDirection, View } from '../sky/dome';
import { localDay, nextDay, timeAt } from '../sky/local-time';
import { nightAt, sameNight } from '../sky/night';
import { clock, direction, height } from '../sky/words';
import { drawSky, Spot } from './draw-sky';
import { ALL_STARS, isUp, sceneAt, whereText } from './sky-scene';

const MINUTE = 60_000;
const YEAR = 365 * 1440 * MINUTE;
/** The horizon has to stay a circle below the view, and the zenith has no left and right. */
const LOWEST = 8;
const HIGHEST = 88;
const NARROWEST = 25;
const WIDEST = 150;
/** Pixels from a light within which a tap means it. */
const NEAR = 28;
/** Pixels a finger may move during a tap. */
const STILL = 8;

/** The positions stay right to a small part of a degree for longer, but the clocks do not. */
const FIRST_DAY = '1900-01-01';
const LAST_DAY = '2100-12-31';

const clamp = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value));

/** Written alike, days compare like words. */
const isDay = (day: string) => day >= FIRST_DAY && day <= LAST_DAY;

/** The whole sky of a place on a canvas, to look around at any time of the night. */
@Component({
  imports: [Combobox, Icon, ShareButton],
  providers: [PhoneAim],
  selector: 'app-sky-map',
  templateUrl: './sky-map.html',
})
export class SkyMap {
  private readonly language = inject(Language);
  private readonly messages = this.language.messages;
  protected readonly text = computed(() => this.messages().skyMap);
  private readonly now = inject(Clock).now;
  protected readonly phone = inject(PhoneAim);

  private readonly params = toSignal(inject(ActivatedRoute).queryParams, { requireSync: true });
  /** The route's guard lets only valid places in. The last one stays while leaving the page. */
  protected readonly place = linkedSignal<Place | null, Place>({
    source: () => fromParams(this.params()),
    computation: (place, previous) => place ?? previous!.value,
  });

  /** Where the Sun stays up, the day ahead can still be looked at. */
  private readonly night = computed(() => nightAt(this.now(), this.place()), { equal: sameNight });
  private readonly tonight = computed(() => {
    const night = this.night();
    const start = 'dark' in night ? night.start.getTime() : this.now().getTime();
    const end = 'dark' in night ? night.end.getTime() : start + 1440 * MINUTE;
    return { start, minutes: Math.round((end - start) / MINUTE) };
  });
  /** A link can also name the time, of tonight or of any other day. */
  private readonly linked = Date.parse(this.params()['at']);
  /** Null for tonight. Another day is shown from midnight to midnight. */
  protected readonly day = signal(this.linkedDay());
  protected readonly range = computed(() => {
    const day = this.day();
    if (!day) return this.tonight();
    const { timeZone } = this.place();
    const start = timeAt(day, '00:00', timeZone).getTime();
    const end = timeAt(nextDay(day), '00:00', timeZone).getTime();
    return { start, minutes: Math.round((end - start) / MINUTE) - 1 };
  });
  private readonly nowMinute = computed(() =>
    Math.round((this.now().getTime() - this.range().start) / MINUTE),
  );
  /** Null follows the clock. By day, that is the start of the coming night. */
  private readonly chosenMinute = signal(this.linkedMinute());
  protected readonly minute = computed(() =>
    clamp(this.chosenMinute() ?? this.nowMinute(), 0, this.range().minutes),
  );
  protected readonly canBeNow = computed(
    () => !this.day() && this.nowMinute() >= 0 && this.chosenMinute() !== null,
  );
  private readonly time = computed(() => new Date(this.range().start + this.minute() * MINUTE));
  protected readonly timeText = computed(() => clock(this.time(), this.place().timeZone));
  protected readonly dayText = computed(() => {
    const { locale } = this.messages();
    const { timeZone } = this.place();
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone }).format(this.time());
  });
  /** For the inputs, which also offer the day that is shown now. */
  protected readonly dayValue = computed(() => localDay(this.time(), this.place().timeZone));
  protected readonly firstDay = FIRST_DAY;
  protected readonly lastDay = LAST_DAY;
  protected readonly link = computed(() => ({
    ...toParams(this.place()),
    at: this.time().toISOString(),
  }));

  private readonly calculator = inject(Calculator);
  private readonly allComets = cometResource();
  private readonly comets = resource({
    params: () =>
      this.allComets.hasValue()
        ? { comets: this.allComets.value(), from: new Date(this.tonight().start) }
        : undefined,
    loader: ({ params, abortSignal }) => this.calculator.run('comets', params, abortSignal),
  });
  protected readonly stars = starResource();
  private readonly scene = computed(() => {
    if (!this.stars.hasValue()) return null;
    const scene = sceneAt(
      this.time(),
      this.place(),
      this.stars.value(),
      this.messages(),
      this.language.code(),
      // The orbits are those of today.
      Math.abs(this.time().getTime() - this.now().getTime()) < YEAR && this.comets.hasValue()
        ? this.comets.value()
        : [],
    );
    // On another day the question is what stood in the sky, not what could be seen.
    return this.day() ? { ...scene, faintest: ALL_STARS } : scene;
  });
  protected readonly daylight = computed(() => !!this.day() && (this.scene()?.sun ?? -90) > -6);
  protected readonly groups = computed(() => {
    const all = this.scene()?.objects ?? [];
    const up = all.filter(isUp);
    const byName = up
      .filter(({ kind }) => kind === 'constellation')
      .sort((a, b) => a.name.localeCompare(b.name, this.language.code()));
    const text = this.text();
    return [
      { title: text.solarSystem, options: up.filter(({ kind }) => /sun|moon|planet/.test(kind)) },
      { title: text.constellations, options: byName },
      // Few and rarely up, so that those below the horizon are worth a name too.
      { title: text.comets, options: all.filter(({ kind }) => kind === 'comet') },
      { title: text.targets, options: up.filter(({ kind }) => kind === 'target') },
      { title: text.stars, options: up.filter(({ kind }) => kind === 'star') },
    ].filter(({ options }) => options.length);
  });

  /** A link can name what to show. */
  private readonly selectedId = signal<string | null>(this.params()['show'] ?? null);
  protected readonly selected = computed(() => {
    const object = this.scene()?.objects.find(({ id }) => id === this.selectedId());
    return object
      ? { ...object, where: whereText(object, this.timeText(), this.messages()) }
      : null;
  });

  private readonly hand = linkedSignal<boolean, View>({
    source: () => this.stars.hasValue(),
    computation: () => {
      const linked = untracked(this.scene)?.objects.find(
        (object) => object.id === this.params()['show'] && isUp(object),
      );
      const start = linked
        ? toDirection(linked.at)
        : { azimuth: this.place().latitude < 0 ? 0 : 180, altitude: 38 };
      return { ...start, altitude: clamp(start.altitude, LOWEST, HIGHEST), field: 100 };
    },
  });
  private readonly view = computed<View>(() => {
    const aim = this.phone.aim();
    return aim
      ? {
          azimuth: aim.azimuth,
          altitude: clamp(aim.altitude, LOWEST, HIGHEST),
          field: this.hand().field,
        }
      : this.hand();
  });
  protected readonly label = computed(() => {
    const { azimuth, altitude } = this.view();
    const { towards } = this.messages();
    return this.text().label(towards(direction(azimuth)), height(altitude, this.messages()));
  });

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('sky');
  private readonly size = signal<Size>({ width: 0, height: 0 });
  /** A canvas does not draw itself again when the typeface arrives. */
  private readonly fontReady = signal(false);
  private spots: Spot[] = [];
  private readonly fingers = new Map<number, { x: number; y: number }>();
  /** How far the fingers have moved since the first came down. */
  private moved = 0;

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.text().title} | Vesper`));

    void document.fonts.ready.then(() => this.fontReady.set(true));

    let observer: ResizeObserver | undefined;
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
    afterRenderEffect(() => {
      const canvas = this.canvas().nativeElement;
      observer ??= new ResizeObserver(([{ contentRect }]) => {
        const { width, height } = contentRect;
        canvas.width = Math.round(width * devicePixelRatio);
        canvas.height = Math.round(height * devicePixelRatio);
        this.size.set({ width, height });
      });
      observer.observe(canvas);
    });
    afterRenderEffect(() => {
      const scene = this.scene();
      const size = this.size();
      this.fontReady();
      if (!scene || !size.width) return;
      this.spots = drawSky(
        this.canvas().nativeElement,
        scene,
        this.view(),
        size,
        this.selectedId(),
        this.messages().compass,
      );
    });
  }

  private linkedDay(): string | null {
    const minute = (this.linked - this.tonight().start) / MINUTE;
    if (Number.isNaN(minute) || (minute >= 0 && minute <= this.tonight().minutes)) return null;
    const day = localDay(new Date(this.linked), this.place().timeZone);
    return isDay(day) ? day : null;
  }

  private linkedMinute(): number | null {
    const minute = (this.linked - this.range().start) / MINUTE;
    return minute >= 0 && minute <= this.range().minutes ? Math.round(minute) : null;
  }

  /** The inputs send an empty text while something is missing. */
  protected setTime(day: string, clock: string): void {
    if (!isDay(day) || !clock) return;
    const time = timeAt(day, clock, this.place().timeZone).getTime();
    this.phone.stop();
    this.day.set(day);
    this.chosenMinute.set(Math.round((time - this.range().start) / MINUTE));
  }

  protected toTonight(): void {
    this.day.set(null);
    this.chosenMinute.set(null);
  }

  protected setMinute(value: string): void {
    this.chosenMinute.set(Number(value));
  }

  protected toNow(): void {
    this.chosenMinute.set(null);
  }

  /** From the list: turns the view there too. */
  protected find(id: string): void {
    const object = this.scene()?.objects.find((item) => item.id === id);
    if (!object) return;
    this.selectedId.set(id);
    this.phone.stop();
    this.look(toDirection(object.at));
  }

  protected zoom(factor: number): void {
    this.look({ field: clamp(this.hand().field * factor, NARROWEST, WIDEST) });
  }

  protected press(event: PointerEvent): void {
    if (!this.fingers.size) this.moved = 0;
    this.canvas().nativeElement.setPointerCapture(event.pointerId);
    this.fingers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });
  }

  protected drag(event: PointerEvent): void {
    const before = this.fingers.get(event.pointerId);
    if (!before) return;
    const after = { x: event.offsetX, y: event.offsetY };
    const [dx, dy] = [after.x - before.x, after.y - before.y];
    this.moved += Math.hypot(dx, dy);
    this.fingers.set(event.pointerId, after);

    const other = [...this.fingers].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const distance = (point: typeof after) => Math.hypot(point.x - other.x, point.y - other.y);
      this.zoom(distance(before) / Math.max(1, distance(after)));
    } else if (this.moved > STILL) {
      this.turnBy(dx, dy);
    }
  }

  protected release(event: PointerEvent): void {
    if (!this.fingers.delete(event.pointerId) || this.fingers.size || this.moved > STILL) return;
    if (event.type === 'pointercancel') return;
    const distance = ({ x, y }: Spot) => Math.hypot(x - event.offsetX, y - event.offsetY);
    const near = this.spots
      .filter((spot) => distance(spot) < NEAR)
      .sort((a, b) => distance(a) - distance(b));
    this.selectedId.set(near[0]?.object.id ?? null);
  }

  protected wheel(event: WheelEvent): void {
    event.preventDefault();
    this.zoom(Math.exp(event.deltaY / 600));
  }

  protected key(event: KeyboardEvent): void {
    const step = 60;
    const moves: Record<string, () => void> = {
      ArrowLeft: () => this.turnBy(step, 0),
      ArrowRight: () => this.turnBy(-step, 0),
      ArrowUp: () => this.turnBy(0, step),
      ArrowDown: () => this.turnBy(0, -step),
      '+': () => this.zoom(0.8),
      '-': () => this.zoom(1.25),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  }

  /** The sky follows the finger. */
  private turnBy(dx: number, dy: number): void {
    const { azimuth, altitude } = this.view();
    this.phone.stop();
    const degrees = 180 / Math.PI / scaleOf(this.hand(), this.size());
    const narrowing = Math.max(0.2, Math.cos((altitude * Math.PI) / 180));
    this.look({
      azimuth: (azimuth - (dx * degrees) / narrowing + 360) % 360,
      altitude: altitude + dy * degrees,
    });
  }

  private look(change: Partial<View>): void {
    this.hand.update((view) => {
      const next = { ...view, ...change };
      return { ...next, altitude: clamp(next.altitude, LOWEST, HIGHEST) };
    });
  }
}
