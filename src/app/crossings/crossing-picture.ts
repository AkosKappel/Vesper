import { Component, computed, input } from '@angular/core';
import { MoonPicture } from '../moon/moon-picture';
import type { Crossing } from '../sky/crossings';

/** How often the station is drawn on its way across the picture. */
const TIMES = 11;
/** Radii of the disc from one side of the picture to the other. */
const WIDE = 3.2;
/** At its true size it would be a dot. The caption says so. */
const LARGER = 3;

/**
 * Many photos of the crossing in one, turned as the disc hangs in the sky of the spot. Decorative,
 * the words beside it say the same.
 */
@Component({
  imports: [MoonPicture],
  selector: 'app-crossing-picture',
  host: {
    class: 'relative isolate block aspect-square overflow-hidden rounded-3xl bg-ground',
    'aria-hidden': 'true',
  },
  template: `
    @if (crossing().body === 'Moon') {
      <!-- As wide as the disc in the drawing above it. -->
      <app-moon-picture
        class="absolute inset-[18.75%]"
        [time]="crossing().time"
        [place]="crossing().spot"
      />
    }
    <svg viewBox="-1.6 -1.6 3.2 3.2" class="absolute inset-0 size-full">
      <defs>
        <radialGradient id="crossing-sun">
          <stop offset="0" stop-color="#ffc46b" />
          <stop offset="0.75" stop-color="#ffa945" />
          <stop offset="1" stop-color="#f07f24" />
        </radialGradient>
      </defs>
      @if (crossing().body === 'Sun') {
        <circle r="1" fill="url(#crossing-sun)" />
      }
      <g [attr.transform]="'rotate(' + -crossing().angle + ')'">
        <path
          d="M-2.3 0H2.3"
          class="fill-none stroke-mist/50"
          stroke-width="1"
          stroke-dasharray="1 5"
          vector-effect="non-scaling-stroke"
        />
        @for (x of steps; track x) {
          <!-- Its long side stands across the flight. Drawn one unit long. -->
          <path
            d="M-.03 -.5H.03V.5H-.03ZM-.2 -.5H.2V-.4H-.2ZM-.2 -.36H.2V-.26H-.2ZM-.2 .26H.2V.36H-.2ZM-.2 .4H.2V.5H-.2ZM-.25 -.05H.2V.05H-.25Z"
            [class]="bright() ? 'fill-paper' : 'fill-ground'"
            [attr.transform]="'translate(' + x + ') scale(' + size() + ')'"
          />
        }
      </g>
    </svg>
  `,
})
export class CrossingPicture {
  readonly crossing = input.required<Crossing>();

  protected readonly steps = Array.from(
    { length: TIMES },
    (_, index) => ((index + 0.5) / TIMES - 0.5) * WIDE,
  );
  protected readonly size = computed(() => this.crossing().size * LARGER);
  protected readonly bright = computed(
    () => this.crossing().body === 'Moon' && this.crossing().lit,
  );
}
