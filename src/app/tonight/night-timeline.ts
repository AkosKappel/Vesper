import { Component, computed, inject, input } from '@angular/core';
import { Hourly, valueAt } from '../data/weather';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { Moon, PlanetShowing } from '../sky/bodies';
import { Aurora } from '../sky/aurora';
import { Night, Span } from '../sky/night';
import { Pass } from '../sky/pass';
import { auroraText, clock, cloudyHours, moonText, showingText } from '../sky/words';
import { MoonPhase } from '../moon/moon-phase';

const HOUR = 3_600_000;

/** The night from sunset to sunrise on one axis. The bars only repeat what the texts say. */
@Component({
  imports: [Icon, MoonPhase],
  selector: 'app-night-timeline',
  templateUrl: './night-timeline.html',
})
export class NightTimeline {
  readonly night = input.required<Night>();
  readonly now = input.required<Date>();
  readonly timeZone = input.required<string>();
  readonly moon = input.required<Moon>();
  readonly planets = input.required<PlanetShowing[]>();
  readonly passes = input.required<Pass[]>();
  readonly clouds = input.required<Hourly | undefined>();
  readonly aurora = input.required<Aurora | null>();

  protected readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().timeline);

  private readonly length = computed(
    () => this.night().end.getTime() - this.night().start.getTime(),
  );

  protected readonly ticks = computed(() => {
    const step = this.length() > 9 * HOUR ? 3 : 2;
    const { start, end } = this.night();
    const ticks = [];
    for (let time = Math.ceil(start.getTime() / HOUR) * HOUR; time < end.getTime(); time += HOUR) {
      const label = clock(new Date(time), this.timeZone());
      const x = this.across(new Date(time));
      if (Number(label.slice(0, 2)) % step === 0 && x > 4 && x < 96) ticks.push({ label, x });
    }
    return ticks;
  });

  protected readonly hours = computed(() => {
    const forecast = this.clouds();
    const { start, end } = this.night();
    const hours = [];
    for (let time = Math.floor(start.getTime() / HOUR) * HOUR; time < end.getTime(); time += HOUR) {
      const cover = valueAt(forecast, new Date(time));
      const from = this.across(new Date(time));
      if (cover !== null) {
        hours.push({
          time: new Date(time),
          cover,
          ...this.clip(from, this.across(new Date(time + HOUR))),
        });
      }
    }
    return hours;
  });

  protected readonly skyText = computed(() =>
    cloudyHours(this.hours(), this.timeZone(), this.messages()),
  );
  protected readonly darkText = computed(() => {
    const { start, end, dark } = this.night();
    const time = (date: Date) => clock(date, this.timeZone());
    // In the polar night it is counted from noon to noon.
    if (this.length() === 24 * HOUR) return this.text().polarNight;
    return this.text().dark(time(start), time(end), dark && time(dark.start));
  });
  protected readonly moonText = computed(() =>
    moonText(this.moon(), this.timeZone(), this.messages()),
  );
  protected readonly planetRows = computed(() =>
    this.planets().map((planet) => ({
      name: this.messages().bodies[planet.planet],
      picture: `planets/${planet.planet.toLowerCase()}.webp`,
      text: showingText(planet, this.timeZone(), this.messages()),
      bar: this.bar(planet),
    })),
  );
  protected readonly moonBar = computed(() => {
    const { showing } = this.moon();
    return showing && this.bar(showing);
  });
  protected readonly auroraRow = computed(() => {
    const aurora = this.aurora();
    return (
      aurora && {
        name: this.messages().aurora.name[aurora.southern ? 'south' : 'north'],
        text: auroraText(aurora, this.timeZone(), this.messages()),
        bar: this.bar(aurora),
      }
    );
  });
  protected readonly darkBar = computed(() => {
    const { dark } = this.night();
    return dark && this.clip(this.across(dark.start), this.across(dark.end));
  });
  protected readonly passMarks = computed(() =>
    this.passes().map((pass) => ({ id: pass.id, x: this.across(pass.highest.time) })),
  );
  protected readonly passText = computed(() =>
    this.passes()
      .map((pass) => clock(pass.start.time, this.timeZone()))
      .join(', '),
  );
  protected readonly nowAt = computed(() => {
    const x = this.across(this.now());
    return x > 0 && x < 100 ? x : null;
  });

  private bar({ start, end }: Span) {
    return this.clip(this.across(start), this.across(end));
  }

  private clip(from: number, to: number) {
    const left = Math.max(0, from);
    return { left, width: Math.max(1, Math.min(100, to) - left) };
  }

  /** Position from sunset in percent. */
  private across(time: Date): number {
    return ((time.getTime() - this.night().start.getTime()) / this.length()) * 100;
  }
}
