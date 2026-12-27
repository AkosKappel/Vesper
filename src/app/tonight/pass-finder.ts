import { Component, computed, inject, input } from '@angular/core';
import { Clock } from '../clock';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { PhoneAim } from '../phone-aim';
import { pointAt } from '../sky/panorama';
import { Pass } from '../sky/pass';
import { guide } from '../sky/pointing';

const ARROWS = { right: 0, down: 90, left: 180, up: 270 };

/** Guides a phone to the place where a satellite is, or will appear. */
@Component({
  imports: [Icon],
  selector: 'app-pass-finder',
  providers: [PhoneAim],
  templateUrl: './pass-finder.html',
})
export class PassFinder {
  readonly pass = input.required<Pass>();

  private readonly second = inject(Clock).second;
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().finder);
  protected readonly phone = inject(PhoneAim);

  protected readonly step = computed(() => {
    const aim = this.phone.aim();
    const { track, start } = this.pass();
    return aim && guide(aim, pointAt(track, this.second()) ?? start);
  });
  protected readonly arrow = computed(() => {
    const step = this.step();
    return step && step !== 'there' ? ARROWS[step] : null;
  });
}
