import { Component, computed, effect, inject, linkedSignal, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Clock } from '../clock';
import { satelliteResource } from '../data/satellites';
import { Language } from '../language/language';
import { Footer } from '../layout/footer';
import { Icon, IconName } from '../layout/icon';
import { fromParams, Place } from '../place/place';
import { Calculator } from '../sky/calculator';
import type { Crossing } from '../sky/crossings';
import { direction, fullDay, height, STATION } from '../sky/words';
import { CrossingPicture } from './crossing-picture';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** The station is pushed higher now and then, so later crossings would be guesses. */
const DAYS = 14;
/** Orbits up to this many days ahead are good to a few seconds. */
const SURE = 2;

/** When the space station flies in front of the Moon or the Sun, and from where to see it. */
@Component({
  imports: [CrossingPicture, Footer, Icon],
  selector: 'app-crossings',
  templateUrl: './crossings.html',
})
export class Crossings {
  private readonly params = toSignal(inject(ActivatedRoute).queryParams, { requireSync: true });
  private readonly calculator = inject(Calculator);
  private readonly now = inject(Clock).now;
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().crossings);

  /** The route's guard lets only valid places in. The last one stays while leaving the page. */
  private readonly place = linkedSignal<Place | null, Place>({
    source: () => fromParams(this.params()),
    computation: (place, previous) => place ?? previous!.value,
  });

  private readonly satellites = satelliteResource();
  private readonly station = computed(() =>
    this.satellites.hasValue()
      ? this.satellites.value().satellites.find(({ NORAD_CAT_ID }) => NORAD_CAT_ID === STATION)
      : undefined,
  );
  private readonly hour = computed(() => Math.floor(this.now().getTime() / HOUR) * HOUR);
  private readonly crossings = resource({
    params: () => {
      const satellite = this.station();
      const { latitude, longitude } = this.place();
      const start = this.hour();
      return (
        satellite && {
          satellite,
          place: { latitude, longitude },
          start: new Date(start),
          end: new Date(start + DAYS * DAY),
        }
      );
    },
    loader: ({ params, abortSignal }) => this.calculator.run('crossings', params, abortSignal),
  });
  private readonly coming = computed(() =>
    this.crossings.hasValue() ? this.crossings.value().filter(({ time }) => time > this.now()) : [],
  );
  protected readonly state = computed(() => {
    const missing = this.satellites.hasValue() && !this.station();
    if (this.satellites.error() || this.crossings.error() || missing) return this.text().failed;
    return this.crossings.hasValue() ? this.text().none : this.text().loading;
  });

  /** Stays chosen when the list is calculated anew. */
  protected readonly chosen = linkedSignal<Crossing[], Crossing | null>({
    source: this.coming,
    computation: (coming, previous) =>
      coming.find(({ time }) => time.getTime() === previous?.value?.time.getTime()) ??
      coming[0] ??
      null,
  });
  protected readonly list = computed(() =>
    this.coming().map((crossing) => ({
      crossing,
      icon: (crossing.body === 'Sun' ? 'sun' : 'moon') as IconName,
      name: this.text().names[crossing.body],
      date: `${this.day(crossing.time)}, ${this.clock(crossing.time)}`,
      way: crossing.secondsHere ? this.text().here : this.text().away(this.way(crossing)),
    })),
  );

  protected readonly about = computed(() => {
    const crossing = this.chosen()!;
    const { body, time, spot, altitude, seconds, secondsHere, lit, day } = crossing;
    const text = this.text();
    const [latitude, longitude] = [spot.latitude.toFixed(4), spot.longitude.toFixed(4)];
    const look = body === 'Sun' ? 'Sun' : day ? 'day' : lit ? 'lit' : 'dark';
    const from = secondsHere
      ? text.from.seen(this.number(secondsHere))
      : text.from.missed(this.way(crossing));
    return {
      name: text.names[body],
      day: this.day(time),
      words: `${text.look[look]} ${from}`,
      safety: body === 'Sun' ? text.safety : text.tools,
      sure: time.getTime() - this.now().getTime() < SURE * DAY ? text.near : text.far,
      facts: [
        { icon: 'clock', name: text.time, value: this.clock(time) },
        { icon: 'star', name: text.lasts, value: text.seconds(this.number(seconds)) },
        { icon: 'pin', name: text.spot, value: `${latitude}, ${longitude}` },
        {
          icon: 'eye',
          name: text.where,
          value: `${height(altitude, this.messages())} ${this.messages().inThe(direction(crossing.direction))}`,
        },
      ] satisfies { icon: IconName; name: string; value: string }[],
      map: `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=13/${latitude}/${longitude}`,
    };
  });

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.text().title} | Vesper`));
  }

  private way({ distance, azimuth }: Crossing): string {
    return `${Math.max(1, Math.round(distance))} km ${this.messages().towards(direction(azimuth))}`;
  }

  private day(time: Date): string {
    return fullDay(time, this.place().timeZone, this.messages());
  }

  /** With seconds, because it is over in one. */
  private clock(time: Date): string {
    const { timeZone } = this.place();
    return new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium', timeZone }).format(time);
  }

  private number(value: number): string {
    const { locale } = this.messages();
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(value);
  }
}
