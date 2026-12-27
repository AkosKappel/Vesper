import { Component, computed, inject, input, resource } from '@angular/core';
import { Clock } from '../clock';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { Place } from '../place/place';
import { Calculator } from '../sky/calculator';
import { Satellite } from '../sky/satellite';
import { STATION } from '../sky/words';
import { distanceBetween, groundPointAt, mapPath, nightSide, onMap } from '../sky/world';

/** A little more than one trip around the Earth. */
const MINUTES = 95;
const HALF_HOUR = 1_800_000;

/** Where the space station is right now, and where it flies next. */
@Component({
  imports: [Icon],
  selector: 'app-station-map',
  templateUrl: './station-map.html',
})
export class StationMap {
  readonly satellites = input.required<Satellite[]>();
  readonly place = input.required<Place>();

  private readonly clock = inject(Clock);
  private readonly calculator = inject(Calculator);
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().map);

  /** Calculated anew every half hour, long before the track runs out. */
  private readonly from = computed(
    () => Math.floor(this.clock.now().getTime() / HALF_HOUR) * HALF_HOUR,
  );
  private readonly track = resource({
    params: () => {
      const satellite = this.satellites().find(({ NORAD_CAT_ID }) => NORAD_CAT_ID === STATION);
      return satellite && { satellite, from: new Date(this.from()), minutes: MINUTES + 30 };
    },
    loader: ({ params, abortSignal }) => this.calculator.run('ground', params, abortSignal),
  });
  private readonly points = computed(() => (this.track.hasValue() ? this.track.value() : []));

  protected readonly path = computed(() => {
    const now = this.clock.now().getTime();
    return mapPath(
      this.points().filter(({ time }) => {
        const ahead = time.getTime() - now;
        return ahead > 0 && ahead < MINUTES * 60_000;
      }),
    );
  });
  protected readonly night = computed(() => nightSide(this.clock.now()));
  protected readonly home = computed(() => onMap(this.place()));

  private readonly point = computed(() => groundPointAt(this.points(), this.clock.second()));
  protected readonly station = computed(() => {
    const point = this.point();
    return point && onMap(point);
  });
  /** Renewed twice a minute only, so that it can be read. */
  protected readonly detail = computed(() => {
    const point = groundPointAt(this.points(), this.clock.now());
    if (!point) return '';
    const number = new Intl.NumberFormat(this.messages().locale);
    const distance = Math.round(distanceBetween(point, this.place()) / 100) * 100;
    return this.text().detail(number.format(distance), number.format(Math.round(point.height)));
  });
}
