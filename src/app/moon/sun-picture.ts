import { Component, computed, inject, signal } from '@angular/core';
import { Clock } from '../clock';
import { flareResource, sunspotResource } from '../data/sun-activity';
import { Language } from '../language/language';
import { earthsIn, onSunDisc, STRONG } from '../sky/sun-disc';

const HOUR = 3_600_000;
/** Of the disc in NASA's picture, in percent of its width. */
const RADIUS = 47.2;

/** The Sun of today with its groups of spots, and how restless it has been. */
@Component({
  selector: 'app-sun-picture',
  template: `
    @if (!failed()) {
      <figure class="mx-auto w-full max-w-80">
        <div class="relative">
          <img
            class="aspect-square w-full mix-blend-screen"
            width="512"
            height="512"
            loading="lazy"
            [src]="picture()"
            [alt]="text().alt"
            (error)="failed.set(true)"
          />
          @for (group of groups(); track group.region) {
            <span
              aria-hidden="true"
              class="absolute size-8 -translate-1/2 rounded-full ring-2 ring-ground/70"
              [style.left.%]="group.x"
              [style.top.%]="group.y"
            >
              <span
                class="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-ground text-xs font-semibold"
                >{{ $index + 1 }}</span
              >
            </span>
          }
        </div>
        <figcaption class="mt-2 text-sm text-pretty text-mist">{{ text().caption }}</figcaption>
      </figure>
    }
    <div>
      @if (groups().length) {
        <h3 class="font-medium">{{ text().groups }}</h3>
        <ol class="mt-1 list-inside list-decimal space-y-1 text-mist">
          @for (group of groups(); track group.region) {
            <li>{{ group.detail }}</li>
          }
        </ol>
      }
      @if (strongest(); as flare) {
        <p class="mt-4 text-pretty text-mist">{{ flare }}</p>
      }
    </div>
  `,
})
export class SunPicture {
  private readonly now = inject(Clock).now;
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().sunActivity);
  private readonly hour = computed(() => Math.floor(this.now().getTime() / HOUR) * HOUR);

  /** NASA replaces the picture several times an hour. */
  protected readonly picture = computed(
    () => `https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_HMIIC.jpg?${this.hour()}`,
  );
  protected readonly failed = signal(false);

  private readonly sunspots = sunspotResource();
  protected readonly groups = computed(() => {
    const groups = this.sunspots.hasValue() ? this.sunspots.value() : [];
    return groups.flatMap((group) => {
      const place = onSunDisc(group, new Date(this.hour()));
      if (!place) return [];
      return [
        {
          region: group.region,
          x: 50 + place.x * RADIUS,
          y: 50 - place.y * RADIUS,
          detail: this.text().group(group.region, group.spots, Math.round(earthsIn(group.area))),
        },
      ];
    });
  });

  private readonly flares = flareResource();
  protected readonly strongest = computed(() => {
    const flares = this.flares.hasValue() ? this.flares.value() : [];
    if (!flares.length) return null;
    const { name, strength } = flares.reduce((a, b) => (b.strength > a.strength ? b : a));
    return this.text().strongest(name, strength >= STRONG ? 2 : strength >= STRONG / 5 ? 1 : 0);
  });
}
