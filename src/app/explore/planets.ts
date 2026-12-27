import { Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Clock } from '../clock';
import { Language } from '../language/language';
import { Icon } from '../layout/icon';
import { Planet, PLANETS } from '../sky/bodies';
import { Above, fromAbove, orbitOf, viewOf } from '../sky/solar-system';
import { WorldSwitch } from './world-switch';

const DAY = 86_400_000;
const FRAME = 50;
const DAYS_PER_FRAME = 2;
/** Two years: Mars needs about that long to come close again. */
const RANGE = 780;
const BODIES = ['Earth', ...PLANETS] as const;
/** Colour and size in pixels. */
const LOOKS = {
  Mercury: ['#b9b2aa', 8],
  Venus: ['#f5e6bd', 13],
  Earth: ['#7fb2ff', 13],
  Mars: ['#ff8b60', 10],
  Jupiter: ['#e8c39e', 24],
  Saturn: ['#ead79a', 20],
} as const;
/** Half of the drawing, in its own units, and the orbit that has to fit. */
const HALF = 100;
const WIDEST = Math.sqrt(10.2);

/** Square roots of the distances: true ones would squeeze the inner planets into the Sun. */
function onPaper({ x, y }: Above) {
  const distance = Math.hypot(x, y);
  const scale = (HALF * 0.93) / WIDEST / Math.sqrt(distance);
  return { x: x * scale, y: -y * scale };
}

/** The planets on their ways around the Sun, today and in the coming two years. */
@Component({
  imports: [Icon, WorldSwitch],
  selector: 'app-planets',
  templateUrl: './planets.html',
})
export class Planets {
  protected readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().planets);
  private readonly now = inject(Clock).now;
  /** The day alone, not to calculate everything anew each second. */
  private readonly today = computed(() => Math.floor(this.now().getTime() / DAY) * DAY + DAY / 2);

  protected readonly planets = PLANETS;
  protected readonly range = RANGE;
  protected readonly day = signal(0);
  protected readonly chosen = signal<Planet | null>(null);
  private readonly time = computed(() => new Date(this.today() + this.day() * DAY));

  protected readonly orbits = computed(() =>
    BODIES.map((body) =>
      orbitOf(body, new Date(this.today()))
        .map(onPaper)
        .map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)
        .join(' '),
    ),
  );
  protected readonly bodies = computed(() =>
    BODIES.map((body) => {
      const { x, y } = onPaper(fromAbove(body, this.time()));
      const [color, size] = LOOKS[body];
      return { body, x, y, left: (x + HALF) / 2, top: (y + HALF) / 2, color, size };
    }),
  );
  protected readonly sight = computed(() => {
    const [earth] = this.bodies();
    const other = this.bodies().find(({ body }) => body === this.chosen());
    return other ? { from: earth, to: other } : null;
  });

  private readonly dayFormat = computed(
    () => new Intl.DateTimeFormat(this.messages().locale, { dateStyle: 'long', timeZone: 'UTC' }),
  );
  protected readonly date = computed(() => this.dayFormat().format(this.time()));
  protected readonly about = computed(() => {
    const planet = this.chosen();
    if (!planet) return null;
    const { distance, light, seen, best } = viewOf(planet, this.time());
    const number = new Intl.NumberFormat(this.messages().locale, { maximumFractionDigits: 0 });
    const { best: words, seen: where, distance: far } = this.text();
    const inner = planet === 'Mercury' || planet === 'Venus';
    return [
      where[seen],
      words[inner ? 'inner' : 'outer'](this.dayFormat().format(best)),
      far(number.format(distance / 1e6), number.format(light)),
    ].join(' ');
  });

  private readonly timer = signal<ReturnType<typeof setInterval> | null>(null);
  protected readonly running = computed(() => this.timer() !== null);

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.text().title} | Vesper`));
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected choose(body: Planet | 'Earth'): void {
    if (body !== 'Earth') this.chosen.update((chosen) => (chosen === body ? null : body));
  }

  protected move(day: number): void {
    this.stop();
    this.day.set(day);
  }

  protected toggle(): void {
    if (this.running()) return this.stop();
    if (this.day() >= RANGE) this.day.set(0);
    const step = () => {
      this.day.update((day) => Math.min(RANGE, day + DAYS_PER_FRAME));
      if (this.day() === RANGE) this.stop();
    };
    this.timer.set(setInterval(step, FRAME));
  }

  private stop(): void {
    clearInterval(this.timer() ?? undefined);
    this.timer.set(null);
  }
}
