import { Component, computed, inject, input } from '@angular/core';
import { asteroidResource } from '../data/asteroid';
import { RouterLink } from '@angular/router';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { MOON_DISTANCE } from '../sky/asteroids';
import { calendarDay, clock } from '../sky/words';

/** Asteroids that pass the Earth this week. Nothing is shown when NASA does not answer. */
@Component({
  imports: [Icon, RouterLink],
  selector: 'app-asteroids',
  template: `
    @if (rows().length) {
      <section aria-labelledby="asteroids">
        <h2 id="asteroids" class="title"><app-icon name="asteroid" />{{ text().title }}</h2>
        <p class="mt-1 text-mist">{{ text().note }}</p>
        <ul class="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-2 xl:grid-cols-5">
          @for (asteroid of rows(); track asteroid.name) {
            <li>
              <h3 class="font-medium">{{ asteroid.name }}</h3>
              <p class="text-sm text-mist">{{ asteroid.time }}</p>
              <p class="text-sm text-mist">{{ asteroid.distance }}</p>
              <p class="text-sm text-mist">{{ asteroid.size }}</p>
            </li>
          }
        </ul>
        <a routerLink="/asteroids" class="button-quiet mt-5 w-fit">
          <app-icon class="size-4 text-ember" name="asteroid" />{{ text().all }}
        </a>
      </section>
    }
  `,
})
export class Asteroids {
  readonly timeZone = input.required<string>();

  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().asteroids);
  private readonly asteroids = asteroidResource();

  protected readonly rows = computed(() => {
    const { locale } = this.messages();
    const number = new Intl.NumberFormat(locale, { maximumSignificantDigits: 2 });
    const list = this.asteroids.hasValue() ? this.asteroids.value() : [];
    return list.map(({ name, time, distance, smallest, largest }) => {
      const date = new Date(time);
      return {
        name,
        time: `${calendarDay(date, this.timeZone(), this.messages())}, ${clock(date, this.timeZone())}`,
        distance: this.text().distance(number.format(distance / MOON_DISTANCE)),
        size: this.text().size(number.format(smallest), number.format(largest)),
      };
    });
  });
}
