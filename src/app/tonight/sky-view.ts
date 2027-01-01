import { Component, computed, inject, input } from '@angular/core';
import { Language } from '../language/language';
import { Clock } from '../clock';
import { Place } from '../place/place';
import { lightsAt } from '../sky/lights';
import { across, compass, pointAt, trackPath } from '../sky/panorama';
import { entersShadow, leavesShadow, Pass, SkyPoint } from '../sky/pass';
import { clock } from '../sky/words';

interface Position {
  x: number;
  y: number;
}

/** The sky as seen when facing the highest point of a pass. Decorative: the caption says the same. */
@Component({
  selector: 'app-sky-view',
  templateUrl: './sky-view.html',
  // A container, because names give way where the chart is narrow, not only the window.
  host: { 'aria-hidden': 'true', class: '@container' },
})
export class SkyView {
  protected readonly messages = inject(Language).messages;
  private readonly second = inject(Clock).second;

  readonly pass = input.required<Pass>();
  readonly place = input.required<Place>();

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

  /** Where the satellite is right now, during its pass. */
  protected readonly live = computed(() => {
    const point = pointAt(this.pass().track, this.second());
    return point && this.mark(point);
  });

  protected readonly lights = computed(() => {
    const { track, highest } = this.pass();
    const inView = lightsAt(highest.time, this.place())
      .map((light) => ({ ...light, ...this.position(light), label: this.labelOf(light.name) }))
      .filter(({ x }) => x > 2 && x < 98);

    // Names give way to the labels of the pass, to its path and to brighter lights.
    const taken = [
      this.start(),
      this.highest(),
      this.end(),
      ...track.map((point) => this.position(point)),
    ];
    const isFree = (light: Position, width: number, height: number) =>
      taken.every(({ x, y }) => Math.abs(x - light.x) > width || Math.abs(y - light.y) > height);

    return inView
      .sort((a, b) => a.magnitude - b.magnitude)
      .map((light) => {
        const named = light.magnitude < 0.6 || light.name === 'Polaris';
        // The same text takes more of a narrow screen.
        const onPhone = isFree(light, 20, 25) && light.x > 10 && light.x < 90;
        const visible =
          named && isFree(light, 8, 15) && light.x > 4 && light.x < 96 && light.y < 92;
        const behindLabel = !isFree(light, 18, 7);
        if (visible) taken.push(light);
        return { ...light, label: visible ? light.label : null, onPhone, behindLabel };
      });
  });

  private labelOf(name: string): string {
    const { bodies } = this.messages();
    return name in bodies ? bodies[name as keyof typeof bodies] : name;
  }

  private distance({ x, y }: Position): number {
    return Math.hypot(x - this.highest().x, y - this.highest().y);
  }

  /** Under the arc, unless the point is near the middle, where the arc would be in the way. */
  private labelSide({ x }: { x: number }, arcOnTheRight: boolean): string {
    const nearTheMiddle = Math.abs(x - 50) < 25;
    return arcOnTheRight !== nearTheMiddle ? 'left-4' : 'right-4 text-right';
  }

  private mark(point: SkyPoint) {
    return {
      ...this.position(point),
      time: clock(point.time, this.place().timeZone),
    };
  }

  /** In percent from the upper left corner. */
  private position({ azimuth, altitude }: Pick<SkyPoint, 'azimuth' | 'altitude'>): Position {
    return { x: across(azimuth, this.facing()), y: 100 - (altitude / 90) * 100 };
  }
}
