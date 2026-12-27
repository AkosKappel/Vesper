import { Component, computed, inject, input } from '@angular/core';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { Place } from '../place/place';
import { Pass } from '../sky/pass';
import { clock, fullDay, passName } from '../sky/words';
import { SightingStore } from './sighting-store';

/** Asks about the last bright pass and lists what was seen before. */
@Component({
  imports: [Icon],
  selector: 'app-sightings',
  template: `
    @if (question() || rows().length) {
      <section aria-labelledby="sightings">
        <h2 id="sightings" class="title"><app-icon name="eye" />{{ text().title }}</h2>
        <p class="mt-1 text-mist">{{ text().note }}</p>
        @if (question(); as question) {
          <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <p>{{ question }}</p>
            <button type="button" class="button-quiet" (click)="store.add(pass()!, place())">
              {{ text().seen }}
            </button>
          </div>
        }
        <ul class="mt-4 grid gap-x-10 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
          @for (row of rows(); track row.sighting.id) {
            <li class="flex items-center gap-3">
              <div class="min-w-0 grow">
                <h3 class="font-medium">{{ row.name }}</h3>
                <p class="text-sm text-mist first-letter:uppercase">{{ row.detail }}</p>
              </div>
              <button
                type="button"
                class="min-h-11 rounded-full px-3 text-sm text-mist transition-colors hover:text-paper"
                [attr.aria-label]="text().remove + ', ' + row.name + ', ' + row.detail"
                (click)="store.remove(row.sighting)"
              >
                {{ text().remove }}
              </button>
            </li>
          }
        </ul>
      </section>
    }
  `,
})
export class Sightings {
  /** The last bright pass of this night, null when there was none yet. */
  readonly pass = input.required<Pass | null>();
  readonly place = input.required<Place>();

  protected readonly store = inject(SightingStore);
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().sightings);

  protected readonly question = computed(() => {
    const pass = this.pass();
    if (!pass || this.store.has(pass)) return null;
    const time = clock(pass.start.time, this.place().timeZone);
    return this.text().question(passName(pass, this.messages()), time);
  });

  protected readonly rows = computed(() =>
    this.store.all().map((sighting) => {
      const time = new Date(sighting.time);
      const { timeZone, place } = sighting;
      const when = `${fullDay(time, timeZone, this.messages())}, ${clock(time, timeZone)}`;
      return {
        sighting,
        name: passName(sighting, this.messages()),
        detail: place ? `${when}, ${place}` : when,
      };
    }),
  );
}
