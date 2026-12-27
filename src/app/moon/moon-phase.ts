import { Component, computed, input } from '@angular/core';

/** The Moon as it looks from the northern hemisphere: a waxing Moon is lit on the right. */
@Component({
  selector: 'app-moon-phase',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg viewBox="-10.5 -10.5 21 21" class="size-full">
      <circle r="10" class="fill-raised stroke-mist/40" stroke-width="0.6" />
      <path [attr.d]="path()" class="fill-moon" />
    </svg>
  `,
})
export class MoonPhase {
  /** Lit part from 0 to 1. */
  readonly lit = input.required<number>();
  readonly phase = input.required<number>();

  /** Half a circle on the lit side, closed by half an ellipse as the edge of the shadow. */
  protected readonly path = computed(() => {
    const waxing = this.phase() <= 4 ? 1 : 0;
    const bulge = Math.abs(1 - 2 * this.lit()) * 10;
    const gibbous = this.lit() > 0.5 ? 1 : 0;
    const back = waxing === gibbous ? 1 : 0;
    return `M0 -10A10 10 0 0 ${waxing} 0 10A${bulge.toFixed(2)} 10 0 0 ${back} 0 -10Z`;
  });
}
