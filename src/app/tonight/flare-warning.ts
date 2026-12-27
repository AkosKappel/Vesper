import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Clock } from '../clock';
import { flareResource } from '../data/sun-activity';
import { Language } from '../language/language';
import { Icon } from '../layout/icon';
import { STRONG } from '../sky/sun-disc';
import { calendarDay, clock } from '../sky/words';

/** The cloud of a flare needs up to three days to reach the Earth. */
const DAYS = 3 * 86_400_000;

/** After a strong flare on the Sun: polar lights may follow. Otherwise nothing. */
@Component({
  imports: [Icon, RouterLink],
  selector: 'app-flare-warning',
  template: `
    @if (flare(); as detail) {
      <section aria-labelledby="flare" class="panel ring-ember/50">
        <h2 id="flare" class="title"><app-icon name="sun" />{{ text().warning }}</h2>
        <p class="mt-2 max-w-prose text-pretty">{{ detail }}</p>
        <a routerLink="/moon" class="button-quiet mt-4 w-fit">{{ text().open }}</a>
      </section>
    }
  `,
})
export class FlareWarning {
  readonly timeZone = input.required<string>();

  private readonly now = inject(Clock).now;
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().sunActivity);
  private readonly flares = flareResource();

  protected readonly flare = computed(() => {
    const recent = (this.flares.hasValue() ? this.flares.value() : []).filter(
      ({ time, strength }) => strength >= STRONG && this.now().getTime() - time.getTime() < DAYS,
    );
    if (!recent.length) return null;
    const { name, time } = recent.reduce((a, b) => (b.strength > a.strength ? b : a));
    const day = calendarDay(time, this.timeZone(), this.messages());
    return this.text().detail(name, `${day}, ${clock(time, this.timeZone())}`);
  });
}
