import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { NightVision } from '../night-vision';
import { SAMPLE_NIGHT } from '../samples/tonight';
import { Pass } from '../sky/pass';
import { clock, clouds, direction, height } from '../sky/words';
import { SkyView } from './sky-view';

@Component({
  imports: [SkyView],
  selector: 'app-tonight',
  templateUrl: './tonight.html',
})
export class Tonight {
  protected readonly nightVision = inject(NightVision);
  protected readonly night = SAMPLE_NIGHT;
  protected readonly selected = signal(this.night.passes[0]);

  /** The afterglow is strongest at the start of the night and never quite gone. */
  protected readonly glow = computed(() =>
    Math.min(1, Math.max(0.35, 1 + (this.selected().sunAltitude + 12) / 18)),
  );

  private readonly sky = viewChild.required('sky', { read: ElementRef<HTMLElement> });

  protected select(pass: Pass): void {
    this.selected.set(pass);
    this.sky().nativeElement.scrollIntoView({ block: 'nearest' });
  }

  protected time(date: Date): string {
    return clock(date, this.night.timeZone);
  }

  protected instruction({ start, highest, end, fades }: Pass): string {
    const minutes = Math.round((end.time.getTime() - start.time.getTime()) / 60_000);
    const last = fades ? 'fades into shadow' : 'sinks';
    const path = highest.altitude < 25 ? 'stays low' : `climbs ${height(highest.altitude)}`;
    return `Look ${direction(start.azimuth)} at ${this.time(start.time)}. It ${path} in the ${direction(highest.azimuth)} and ${last} in the ${direction(end.azimuth)}, ${minutes} minutes later.`;
  }

  protected summary({ highest, cloudCover }: Pass): string {
    return `${clouds(cloudCover)}, ${height(highest.altitude)} in the ${direction(highest.azimuth)}`;
  }
}
