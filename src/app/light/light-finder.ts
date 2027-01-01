import { Component, computed, effect, inject, linkedSignal, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Clock } from '../clock';
import { satelliteResource } from '../data/satellites';
import { Language } from '../language/language';
import { Footer } from '../layout/footer';
import { Icon } from '../layout/icon';
import { PhoneAim } from '../phone-aim';
import { fromParams, Place } from '../place/place';
import { Calculator } from '../sky/calculator';
import { matchLights, matchPasses, Motion, MOTIONS, Observation } from '../sky/identify';
import { SkyLight } from '../sky/lights';
import { localMinute, timeAt } from '../sky/local-time';
import { sunAltitude } from '../sky/night';
import { Pass } from '../sky/pass';
import { about, clock, direction, height, heightLevel, passName } from '../sky/words';
import { SkyView } from '../tonight/sky-view';

const MINUTE = 60_000;
/** Two days. New trains climb and spread within days, so their orbits of today say little about older flights. */
const OLDEST = 2 * 1440 * MINUTE;
/** Around the remembered time, so that every pass that can fit is calculated whole. */
const AROUND = 25 * MINUTE;
const MOST_OTHERS = 3;
/** Degrees in the middle of each of the four heights. */
const HEIGHTS = [15, 37, 62, 85];
/** The Sun this high leaves no satellite to be seen. */
const BRIGHT = -3;

/** Steps of the compass and of the height. Null is not remembered. */
interface Direction {
  where: number | null;
  height: number | null;
}

interface Answer {
  likely: boolean | null;
  title: string;
  texts: string[];
  pass?: Pass;
  light?: SkyLight;
  others?: { name: string; detail: string }[];
}

/** Turns what someone remembers of a light in the sky into what it probably was. */
@Component({
  imports: [Footer, Icon, RouterLink, SkyView],
  providers: [PhoneAim],
  selector: 'app-light-finder',
  templateUrl: './light-finder.html',
})
export class LightFinder {
  private readonly params = toSignal(inject(ActivatedRoute).queryParams, { requireSync: true });
  private readonly calculator = inject(Calculator);
  private readonly now = inject(Clock).now;
  protected readonly phone = inject(PhoneAim);
  protected readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().light);

  /** The route's guard lets only valid places in. The last one stays while leaving the page. */
  protected readonly place = linkedSignal<Place | null, Place>({
    source: () => fromParams(this.params()),
    computation: (place, previous) => place ?? previous!.value,
  });

  protected readonly motions = MOTIONS;
  protected readonly motion = signal<Motion | null>(null);
  protected readonly flew = computed(() => this.motion() === 'glided' || this.motion() === 'row');
  protected readonly heading = signal<number | null>(null);

  /** As the input writes it, in the time of the place. */
  protected readonly when = signal(localMinute(this.now(), this.place().timeZone));
  protected readonly limits = computed(() => {
    const { timeZone } = this.place();
    return {
      first: localMinute(new Date(this.now().getTime() - OLDEST), timeZone),
      last: localMinute(this.now(), timeZone),
    };
  });
  /** Null when it is missing or out of reach. Written alike, times compare like words. */
  protected readonly time = computed(
    () => {
      const [when, { first, last }] = [this.when(), this.limits()];
      if (!when || when < first || when > last) return null;
      const [day, minute] = when.split('T');
      return timeAt(day, minute, this.place().timeZone);
    },
    { equal: (a, b) => a?.getTime() === b?.getTime() },
  );

  private readonly chosen = signal<Direction>({ where: null, height: null });
  /** While the phone points somewhere, that counts. */
  protected readonly direction = computed<Direction>(() => {
    const aim = this.phone.aim();
    return aim
      ? { where: direction(aim.azimuth), height: heightLevel(aim.altitude) }
      : this.chosen();
  });

  private readonly satellites = satelliteResource();
  private readonly passes = resource({
    params: () => {
      const time = this.time()?.getTime();
      if (!time || !this.flew() || !this.satellites.hasValue()) return undefined;
      return {
        satellites: this.satellites.value().satellites,
        place: this.place(),
        // Whether it was dark enough is decided afterwards, because it differs for each of them.
        dark: { start: new Date(time - AROUND), end: new Date(time + AROUND) },
      };
    },
    loader: ({ params, abortSignal }) => this.calculator.run('passes', params, abortSignal),
  });

  private readonly seen = computed<Observation | null>(() => {
    const time = this.time();
    const { where, height } = this.direction();
    return (
      time && {
        time,
        azimuth: where === null ? null : where * 45,
        altitude: height === null ? null : HEIGHTS[height],
        heading: this.heading() === null ? null : this.heading()! * 45,
      }
    );
  });

  protected readonly status = computed(() => {
    const text = this.text();
    if (!this.motion()) return text.waiting;
    if (!this.time()) return text.wrongTime;
    if (!this.flew()) return null;
    if (this.satellites.error() || this.passes.error()) return text.failed;
    return this.passes.hasValue() ? null : text.loading;
  });
  protected readonly answer = computed<Answer | null>(() => {
    const [motion, seen] = [this.motion(), this.seen()];
    if (!motion || !seen || this.status()) return null;
    if (motion === 'blinked' || motion === 'flashed') {
      const { title, text } = this.text()[motion];
      return { likely: true, title, texts: [text] };
    }
    return (
      (motion === 'still' ? this.lightAnswer(seen) : this.passAnswer(seen, motion === 'row')) ??
      this.unmatched(motion, seen)
    );
  });

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.text().title} | Vesper`));
  }

  /** The first option is the one for not remembered. */
  protected step(select: HTMLSelectElement): number | null {
    return select.selectedIndex ? select.selectedIndex - 1 : null;
  }

  protected choose(change: Partial<Direction>): void {
    const next = { ...this.direction(), ...change };
    this.phone.stop();
    this.chosen.set(next);
  }

  private passAnswer(seen: Observation, onlyTrains: boolean): Answer | null {
    const passes = this.passes.value()!.filter(({ train }) => train || !onlyTrains);
    const [first, ...others] = matchPasses(passes, seen, this.place());
    if (!first) return null;
    const { highest } = first.what;
    const messages = this.messages();
    const { inThe } = messages;
    const fact = about(first.what, messages);
    return {
      likely: first.likely,
      title: passName(first.what, messages),
      texts: [
        `${this.flight(first.what)} ${this.text().highest(
          this.clock(highest.time),
          height(highest.altitude, messages),
          inThe(direction(highest.azimuth)),
        )}`,
        ...(fact ? [fact] : []),
      ],
      pass: first.what,
      others: others.slice(0, MOST_OTHERS).map(({ what }) => ({
        name: passName(what, messages),
        detail: this.flight(what),
      })),
    };
  }

  private lightAnswer(seen: Observation): Answer | null {
    const [first, ...others] = matchLights(seen, this.place());
    if (!first) return null;
    return {
      likely: first.likely,
      title: this.nameOf(first.what),
      texts: [
        this.position(first.what, seen.time),
        first.what.kind === 'planet' ? this.text().planet : this.text().star,
      ],
      light: first.what,
      others: others.slice(0, MOST_OTHERS).map(({ what }) => ({
        name: this.nameOf(what),
        detail: this.position(what, seen.time),
      })),
    };
  }

  private unmatched(motion: 'glided' | 'row' | 'still', { time }: Observation): Answer {
    const bright = motion !== 'still' && sunAltitude(time, this.place()) > BRIGHT;
    const { title, text } = this.text().unmatched[bright ? 'bright' : motion];
    return { likely: null, title, texts: [text] };
  }

  private flight({ start, end }: Pass): string {
    const { inThe } = this.messages();
    return this.text().flew(
      this.clock(start.time),
      inThe(direction(start.azimuth)),
      this.clock(end.time),
      inThe(direction(end.azimuth)),
    );
  }

  private position({ azimuth, altitude }: SkyLight, time: Date): string {
    const messages = this.messages();
    return messages.skyMap.where(
      this.clock(time),
      height(altitude, messages),
      messages.inThe(direction(azimuth)),
    );
  }

  private nameOf({ name }: SkyLight): string {
    const { bodies } = this.messages();
    return name in bodies ? bodies[name as keyof typeof bodies] : name;
  }

  private clock(time: Date): string {
    return clock(time, this.place().timeZone);
  }
}
