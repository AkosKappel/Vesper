import { Component, computed, inject, input } from '@angular/core';
import { Language } from '../language/language';
import { across, compass, trackPath } from '../sky/panorama';
import { entersShadow, leavesShadow, Pass, SkyPoint } from '../sky/pass';
import { clock } from '../sky/words';

/** The sky as seen when facing the highest point of a pass. Decorative: the caption says the same. */
@Component({
  selector: 'app-sky-view',
  templateUrl: './sky-view.html',
  host: { 'aria-hidden': 'true' },
})
export class SkyView {
  protected readonly messages = inject(Language).messages;

  readonly pass = input.required<Pass>();
  readonly timeZone = input.required<string>();

  private readonly facing = computed(() => this.pass().highest.azimuth);
  protected readonly compass = computed(() => compass(this.facing(), this.messages().compass));
  protected readonly path = computed(() => trackPath(this.pass().track, this.facing()));
  protected readonly start = computed(() => this.mark(this.pass().start));
  protected readonly highest = computed(() => this.mark(this.pass().highest));
  protected readonly end = computed(() => this.mark(this.pass().end));
  protected readonly toTheRight = computed(() => this.end().x > this.start().x);

  protected readonly fadesIn = computed(() => leavesShadow(this.pass()));
  protected readonly fadesOut = computed(() => entersShadow(this.pass()));

  /** A pass that begins or ends at its highest point needs no third label there. */
  protected readonly showHighest = computed(
    () => Math.min(this.distance(this.start()), this.distance(this.end())) > 8,
  );
  protected readonly startLabel = computed(() => this.labelSide(this.start(), this.toTheRight()));
  protected readonly endLabel = computed(() => this.labelSide(this.end(), !this.toTheRight()));

  private distance({ x, y }: { x: number; y: number }): number {
    return Math.hypot(x - this.highest().x, y - this.highest().y);
  }

  /** Under the arc, unless the point is near the middle, where the arc would be in the way. */
  private labelSide({ x }: { x: number }, arcOnTheRight: boolean): string {
    const nearTheMiddle = Math.abs(x - 50) < 25;
    return arcOnTheRight !== nearTheMiddle ? 'left-4' : 'right-4 text-right';
  }

  private mark(point: SkyPoint) {
    return {
      x: across(point.azimuth, this.facing()),
      y: 100 - (point.altitude / 90) * 100,
      time: clock(point.time, this.timeZone()),
    };
  }
}
