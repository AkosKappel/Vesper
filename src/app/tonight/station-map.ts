import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Clock } from '../clock';
import { stationTrack } from '../data/station';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { Place } from '../place/place';
import { Satellite } from '../sky/satellite';
import { distanceBetween, mapPath, nightSide, onMap } from '../sky/world';

/** Where the space station is right now, and where it flies next. */
@Component({
  imports: [Icon, RouterLink],
  selector: 'app-station-map',
  templateUrl: './station-map.html',
})
export class StationMap {
  readonly satellites = input.required<Satellite[]>();
  readonly place = input.required<Place>();

  private readonly clock = inject(Clock);
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().map);
  protected readonly crossings = computed(() => this.messages().crossings.open);

  private readonly track = stationTrack(this.satellites);
  protected readonly path = computed(() => mapPath(this.track.ahead()));
  protected readonly night = computed(() => nightSide(this.clock.now()));
  protected readonly home = computed(() => onMap(this.place()));

  protected readonly station = computed(() => {
    const point = this.track.point();
    return point && onMap(point);
  });
  /** Renewed twice a minute only, so that it can be read. */
  protected readonly detail = computed(() => {
    const point = this.track.calmPoint();
    if (!point) return '';
    const number = new Intl.NumberFormat(this.messages().locale);
    const distance = Math.round(distanceBetween(point, this.place()) / 100) * 100;
    return this.text().detail(number.format(distance), number.format(Math.round(point.height)));
  });
}
