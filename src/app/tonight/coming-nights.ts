import { Component, computed, inject, input, resource } from '@angular/core';
import { CalendarButton } from '../calendar/calendar-button';
import { Hourly, valueAt } from '../data/weather';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { Place } from '../place/place';
import { Calculator } from '../sky/calculator';
import { Satellite } from '../sky/satellite';
import { bestPass } from '../sky/verdict';
import { clock, cloudLevel, fullDay, nightDays, passName, STATIONS, summary } from '../sky/words';

/** Further ahead, the orbits are too old for times to the minute. */
const NIGHTS = 5;

/** The best space station pass of each coming night. */
@Component({
  imports: [Icon, CalendarButton],
  selector: 'app-coming-nights',
  template: `
    <section aria-labelledby="nights">
      <h2 id="nights" class="title"><app-icon name="calendar" />{{ text().title }}</h2>
      <p class="mt-1 text-mist">{{ text().note }}</p>
      <ul class="mt-4 divide-y divide-mist/15">
        @for (item of rows(); track item.day) {
          <li class="flex min-h-20 items-center gap-4 py-3">
            <div class="min-w-0 grow">
              <h3 class="text-sm text-mist first-letter:uppercase">{{ item.day }}</h3>
              @if (item.pass; as pass) {
                <p class="font-medium">
                  <span class="text-ember tabular-nums">{{ item.time }}</span> {{ item.name }}
                </p>
                <p class="text-sm text-mist">{{ item.summary }}</p>
                @if (pass === best()) {
                  <p class="mt-1 text-sm font-semibold text-ember">{{ text().best }}</p>
                }
              } @else {
                <p>{{ text().none }}</p>
              }
            </div>
            @if (item.pass; as pass) {
              <app-calendar-button
                [pass]="pass"
                [place]="place()"
                [label]="messages().calendar.button + ', ' + item.day"
              />
            }
          </li>
        }
      </ul>
    </section>
  `,
})
export class ComingNights {
  readonly place = input.required<Place>();
  readonly tonight = input.required<Date>();
  readonly satellites = input.required<Satellite[]>();
  readonly clouds = input.required<Hourly | undefined>();

  private readonly calculator = inject(Calculator);
  protected readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().nights);

  private readonly nights = resource({
    params: () => ({
      satellites: this.satellites().filter(({ NORAD_CAT_ID }) => STATIONS.includes(NORAD_CAT_ID)),
      place: this.place(),
      tonight: this.tonight(),
      count: NIGHTS,
    }),
    loader: ({ params, abortSignal }) => this.calculator.run('nights', params, abortSignal),
  });

  /** The pass to wait for. None when all of them are behind clouds or too far ahead to know. */
  protected readonly best = computed(() => {
    const open = this.rows().flatMap(({ pass }) =>
      pass && pass.cloudCover !== null && cloudLevel(pass.cloudCover) !== 'covered' ? [pass] : [],
    );
    return bestPass(open);
  });

  protected readonly rows = computed(() => {
    const { timeZone } = this.place();
    const nights = this.nights.hasValue() ? this.nights.value() : [];
    return nights.map(({ night, passes }) => {
      const pass = bestPass(
        passes.map((item) => ({
          ...item,
          cloudCover: valueAt(this.clouds(), item.highest.time),
        })),
      );
      return {
        // A pass can be in the morning, so it carries its own day.
        day: pass
          ? fullDay(pass.start.time, timeZone, this.messages())
          : nightDays(night, timeZone, this.messages()),
        pass,
        time: pass && clock(pass.start.time, timeZone),
        name: pass && passName(pass, this.messages()),
        summary: pass && summary(pass, this.messages()),
      };
    });
  });
}
