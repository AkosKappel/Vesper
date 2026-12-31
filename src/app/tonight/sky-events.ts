import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Clock } from '../clock';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { Place, toParams } from '../place/place';
import { Calculator } from '../sky/calculator';
import { eventText, fullDay } from '../sky/words';

/** Eclipses, meteor showers and close pairs of the coming weeks. */
@Component({
  imports: [Icon, RouterLink],
  selector: 'app-sky-events',
  template: `
    <section aria-labelledby="events">
      <h2 id="events" class="title"><app-icon name="star" />{{ text().title }}</h2>
      <p class="mt-1 text-mist">{{ text().note }}</p>
      <ul class="mt-4 divide-y divide-mist/15">
        @for (event of rows(); track $index) {
          <li class="min-h-20 py-3">
            <p class="text-sm text-mist first-letter:uppercase">{{ event.day }}</p>
            <h3 class="font-medium">{{ event.title }}</h3>
            <p class="max-w-prose text-sm text-mist">{{ event.detail }}</p>
            @if (event.eclipse; as params) {
              <a routerLink="/eclipses" [queryParams]="params" class="button-quiet mt-3 w-fit"
                ><app-icon class="size-4 text-ember" name="eye" />{{ messages().eclipses.open }}</a
              >
            }
          </li>
        }
      </ul>
    </section>
  `,
})
export class SkyEvents {
  readonly place = input.required<Place>();
  /** Start of tonight. */
  readonly from = input.required<Date>();

  private readonly now = inject(Clock).now;
  private readonly calculator = inject(Calculator);
  protected readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().events);

  private readonly events = resource({
    params: () => ({ place: this.place(), from: this.from() }),
    loader: ({ params, abortSignal }) => this.calculator.run('events', params, abortSignal),
  });

  protected readonly rows = computed(() => {
    const { timeZone } = this.place();
    const events = this.events.hasValue() ? this.events.value() : [];
    const coming = events.filter(
      (event) => event.kind !== 'eclipse' || event.eclipse.end > this.now(),
    );
    return coming.map((event) => ({
      day: fullDay(event.time, timeZone, this.messages()),
      ...eventText(event, timeZone, this.messages()),
      eclipse: event.kind === 'eclipse' && {
        ...toParams(this.place()),
        day: event.time.toISOString().slice(0, 10),
      },
    }));
  });
}
