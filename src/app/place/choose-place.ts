import { Component, computed, debounced, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { placeSearchResource } from '../data/places';
import { Language } from '../language/language';
import { Clock } from '../clock';
import { Footer } from '../layout/footer';
import { Icon } from '../layout/icon';
import { nightSide, onMap } from '../sky/world';
import { forgetPlace, Place, recentPlaces, toParams } from './place';

/** One for each part of the world, to have a look without searching. */
const CITIES = {
  reykjavik: [64.15, -21.94, 'Atlantic/Reykjavik'],
  bratislava: [48.15, 17.11, 'Europe/Bratislava'],
  newYork: [40.71, -74.01, 'America/New_York'],
  santiago: [-33.45, -70.67, 'America/Santiago'],
  nairobi: [-1.29, 36.82, 'Africa/Nairobi'],
  capeTown: [-33.93, 18.42, 'Africa/Johannesburg'],
  delhi: [28.61, 77.21, 'Asia/Kolkata'],
  tokyo: [35.68, 139.69, 'Asia/Tokyo'],
  sydney: [-33.87, 151.21, 'Australia/Sydney'],
} as const;
type City = keyof typeof CITIES;

@Component({
  imports: [Footer, Icon, RouterLink],
  selector: 'app-choose-place',
  templateUrl: './choose-place.html',
})
export class ChoosePlace {
  private readonly router = inject(Router);

  private readonly language = inject(Language);
  protected readonly text = computed(() => this.language.messages().place);

  protected readonly query = signal('');
  private readonly settled = debounced(() => this.query().trim(), 250);
  protected readonly results = placeSearchResource(
    () => (this.settled.hasValue() ? this.settled.value() : ''),
    this.language.code,
  );
  protected readonly toParams = toParams;

  protected readonly message = computed(() => {
    if (this.results.error()) return this.text().searchFailed;
    if (!this.results.hasValue()) return '';
    const count = this.results.value().length;
    return count ? this.text().found(count) : this.text().notFound;
  });

  protected readonly recent = signal(recentPlaces());
  protected readonly nameOf = ({ name }: Place) => name ?? this.language.messages().tonight.here;

  private readonly now = inject(Clock).now;
  protected readonly night = computed(() => nightSide(this.now()));
  protected readonly cities = computed(() =>
    (Object.keys(CITIES) as City[]).map((id) => {
      const [latitude, longitude, timeZone] = CITIES[id];
      const place: Place = { name: this.text().cityNames[id], latitude, longitude, timeZone };
      const { x, y } = onMap(place);
      return { id, place, x: x / 3.6, y: y / 1.8 };
    }),
  );

  protected readonly locating = signal(false);
  protected readonly locationFailed = signal(false);

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(this.text().title));
  }

  protected forget(place: Place): void {
    forgetPlace(place);
    this.recent.set(recentPlaces());
  }

  protected useLocation(): void {
    this.locating.set(true);
    this.locationFailed.set(false);
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
        void this.router.navigate(['/'], {
          queryParams: toParams({ name: null, latitude, longitude, timeZone }),
        });
      },
      () => {
        this.locating.set(false);
        this.locationFailed.set(true);
      },
      { timeout: 10_000, maximumAge: 600_000 },
    );
  }
}
