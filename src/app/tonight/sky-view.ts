import { Component, computed, input } from '@angular/core';
import { across, compass, trackPath } from '../sky/panorama';
import { Pass, SkyPoint } from '../sky/pass';
import { clock } from '../sky/words';

/** The sky as seen when facing the highest point of a pass. Decorative: the caption says the same. */
@Component({
  selector: 'app-sky-view',
  templateUrl: './sky-view.html',
  host: { 'aria-hidden': 'true' },
})
export class SkyView {
  readonly pass = input.required<Pass>();
  readonly timeZone = input.required<string>();

  private readonly facing = computed(() => this.pass().highest.azimuth);
  protected readonly compass = computed(() => compass(this.facing()));
  protected readonly path = computed(() => trackPath(this.pass().track, this.facing()));
  protected readonly start = computed(() => this.mark(this.pass().start));
  protected readonly highest = computed(() => this.mark(this.pass().highest));
  protected readonly end = computed(() => this.mark(this.pass().end));
  protected readonly toTheRight = computed(() => this.end().x > this.start().x);

  /** Below the arc, unless the pass ends near its highest point, where the arc is in the way. */
  protected readonly endLabelOnTheRight = computed(() => {
    const nearTheMiddle = Math.abs(this.end().x - 50) < 25;
    return this.toTheRight() === nearTheMiddle;
  });

  private mark(point: SkyPoint) {
    return {
      x: across(point.azimuth, this.facing()),
      y: 100 - (point.altitude / 90) * 100,
      time: clock(point.time, this.timeZone()),
    };
  }
}
