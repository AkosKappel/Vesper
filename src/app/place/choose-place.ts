import { Component, computed, debounced, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { placeSearchResource } from '../data/places';
import { Language } from '../language/language';
import { LanguageSwitch } from '../language/language-switch';
import { forgetPlace, Place, recentPlaces, toParams } from './place';

@Component({
  imports: [LanguageSwitch, RouterLink],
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
