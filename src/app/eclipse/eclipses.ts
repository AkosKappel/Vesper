import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  linkedSignal,
  resource,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Clock } from '../clock';
import { Language } from '../language/language';
import { Footer } from '../layout/footer';
import { Icon, IconName } from '../layout/icon';
import { ShareButton } from '../layout/share-button';
import { fromParams, Place, toParams } from '../place/place';
import { positionOf } from '../sky/bodies';
import { Calculator } from '../sky/calculator';
import { coverAt, Eclipse } from '../sky/eclipses';
import { clock, direction, eclipseName, height, percent } from '../sky/words';
import { EclipsePicture } from './eclipse-picture';

const MINUTE = 60_000;
const DAY = 86_400_000;
const YEARS = 5;
/** One minute of the eclipse for each picture. */
const FRAME = 80;

/** Names an eclipse in links: there is never more than one on a day. */
const dayOf = ({ best }: Eclipse) => best.toISOString().slice(0, 10);

/** How the coming eclipses look from a place, minute by minute. */
@Component({
  imports: [EclipsePicture, Footer, Icon, RouterLink, ShareButton],
  selector: 'app-eclipses',
  templateUrl: './eclipses.html',
})
export class Eclipses {
  private readonly params = toSignal(inject(ActivatedRoute).queryParams, { requireSync: true });
  private readonly calculator = inject(Calculator);
  private readonly now = inject(Clock).now;
  protected readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().eclipses);

  /** The route's guard lets only valid places in. The last one stays while leaving the page. */
  protected readonly place = linkedSignal<Place | null, Place>({
    source: () => fromParams(this.params()),
    computation: (place, previous) => place ?? previous!.value,
  });

  private readonly today = computed(() => Math.floor(this.now().getTime() / DAY) * DAY);
  protected readonly eclipses = resource({
    params: () => {
      const { latitude, longitude } = this.place();
      const from = new Date(this.today());
      const until = new Date(this.today() + YEARS * 365.25 * DAY);
      return { from, until, place: { latitude, longitude } };
    },
    loader: ({ params, abortSignal }) => this.calculator.run('eclipses', params, abortSignal),
  });
  private readonly coming = computed(() =>
    this.eclipses.hasValue() ? this.eclipses.value().filter(({ end }) => end > this.now()) : [],
  );

  protected readonly chosen = computed(() => {
    const day = this.params()['day'];
    return this.coming().find((eclipse) => dayOf(eclipse) === day) ?? this.coming()[0] ?? null;
  });
  protected readonly list = computed(() =>
    this.coming().map((eclipse) => ({
      day: dayOf(eclipse),
      chosen: eclipse === this.chosen(),
      icon: (eclipse.body === 'Sun' ? 'sun' : 'moon') as IconName,
      name: eclipseName(eclipse, this.messages()),
      date: this.date(eclipse.best),
      covered: this.text().covered(percent(eclipse.covered)),
    })),
  );

  /** Minutes from the deepest moment, so that the slider always meets it. */
  protected readonly range = computed(() => {
    const { start, best, end } = this.chosen()!;
    const minutes = (time: Date) => (time.getTime() - best.getTime()) / MINUTE;
    return { min: Math.ceil(minutes(start)), max: Math.floor(minutes(end)) };
  });
  /** Opens at the deepest moment, or now while the eclipse goes on. */
  protected readonly minute = linkedSignal(() => {
    const eclipse = this.chosen();
    const now = untracked(this.now);
    if (!eclipse || now < eclipse.start || now > eclipse.end) return 0;
    return Math.floor((now.getTime() - eclipse.best.getTime()) / MINUTE);
  });
  protected readonly time = computed(
    () => new Date(this.chosen()!.best.getTime() + this.minute() * MINUTE),
  );
  protected readonly clock = computed(() => clock(this.time(), this.place().timeZone));

  protected readonly moment = computed(() => {
    const { body, type, full } = this.chosen()!;
    const time = this.time();
    const text = this.text();
    const { covered } = coverAt(body, time, this.place());
    const { altitude, azimuth } = positionOf(body, time, this.place());
    const stage =
      full && time >= full.start && time <= full.end && type !== 'partial'
        ? text.full[body][type]
        : text.part[body](percent(covered));
    const where = text.stands[body](
      height(altitude, this.messages()),
      this.messages().inThe(direction(azimuth)),
    );
    return { words: `${stage} ${where}`, dark: body === 'Sun' && covered === 1 };
  });

  protected readonly about = computed(() => {
    const eclipse = this.chosen()!;
    const { body, type, start, best, end, full, rises, sets } = eclipse;
    const text = this.text();
    const { timeZone } = this.place();
    const share = percent(eclipse.covered);
    const span = full && `${clock(full.start, timeZone)} – ${clock(full.end, timeZone)}`;
    return {
      name: eclipseName(eclipse, this.messages()),
      date: this.date(best),
      share: text.covered(share),
      safety: body === 'Moon' ? text.safe : type === 'total' ? text.glassesTotal : text.glasses,
      facts: [
        {
          icon: 'clock',
          name: rises ? text.rises[body] : text.begins,
          value: clock(start, timeZone),
        },
        {
          icon: 'eye',
          name: text.deepest,
          value: `${clock(best, timeZone)}, ${text.covered(share)}`,
        },
        ...(span ? [{ icon: 'star', name: text.whole[type], value: span } as const] : []),
        { icon: 'clock', name: sets ? text.sets[body] : text.ends, value: clock(end, timeZone) },
      ] satisfies { icon: IconName; name: string; value: string }[],
      params: { ...toParams(this.place()), day: dayOf(eclipse) },
    };
  });

  private readonly timer = signal<ReturnType<typeof setInterval> | null>(null);
  protected readonly running = computed(() => this.timer() !== null);

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.text().title} | Vesper`));
    effect(() => {
      this.chosen();
      untracked(() => this.stop());
    });
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected move(minute: number): void {
    this.stop();
    this.minute.set(minute);
  }

  protected toggle(): void {
    if (this.running()) return this.stop();
    const { min, max } = this.range();
    if (this.minute() >= max) this.minute.set(min);
    const step = () => {
      this.minute.update((minute) => Math.min(max, minute + 1));
      if (this.minute() === max) this.stop();
    };
    this.timer.set(setInterval(step, FRAME));
  }

  private stop(): void {
    clearInterval(this.timer() ?? undefined);
    this.timer.set(null);
  }

  /** With the year: some are years away. */
  private date(time: Date): string {
    const { timeZone } = this.place();
    const { locale } = this.messages();
    return new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone }).format(time);
  }
}
