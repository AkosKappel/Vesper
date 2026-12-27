import { Component, computed, inject, input } from '@angular/core';
import { Clock } from '../clock';
import { Language } from '../language/language';
import { Pass } from '../sky/pass';
import { countdown, direction, height } from '../sky/words';
import { pointAt } from '../sky/panorama';

/** Counts down to a pass, then says where the satellite is at this moment. */
@Component({
  selector: 'app-pass-countdown',
  host: { class: 'font-medium text-ember tabular-nums' },
  template: `{{ text() }}`,
})
export class PassCountdown {
  readonly pass = input.required<Pass>();

  private readonly second = inject(Clock).second;
  private readonly messages = inject(Language).messages;

  protected readonly text = computed(() => {
    const now = this.second();
    const { live, inThe } = this.messages();
    const wait = this.pass().start.time.getTime() - now.getTime();
    if (wait > 0) return live.startsIn(countdown(wait));

    const point = pointAt(this.pass().track, now);
    return point
      ? live.now(inThe(direction(point.azimuth)), height(point.altitude, this.messages()))
      : live.over;
  });
}
