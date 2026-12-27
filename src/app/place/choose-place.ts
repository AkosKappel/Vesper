import { Component, computed, debounced, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { placeSearchResource } from '../data/places';
import { NightVisionToggle } from '../night-vision-toggle';
import { toParams } from './place';

@Component({
  imports: [NightVisionToggle, RouterLink],
  selector: 'app-choose-place',
  templateUrl: './choose-place.html',
})
export class ChoosePlace {
  private readonly router = inject(Router);

  protected readonly query = signal('');
  private readonly settled = debounced(() => this.query().trim(), 250);
  protected readonly results = placeSearchResource(() =>
    this.settled.hasValue() ? this.settled.value() : '',
  );
  protected readonly toParams = toParams;

  protected readonly message = computed(() => {
    if (this.results.error()) return 'The search does not answer. Try again in a moment.';
    if (!this.results.hasValue()) return '';
    const count = this.results.value().length;
    if (count === 0) return 'No place with this name. Check the spelling or try a larger town.';
    return count === 1 ? '1 place found' : `${count} places found`;
  });

  protected readonly locating = signal(false);
  protected readonly locationProblem = signal('');

  protected useLocation(): void {
    this.locating.set(true);
    this.locationProblem.set('');
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude } }) => {
        const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
        void this.router.navigate(['/'], {
          queryParams: toParams({ name: null, latitude, longitude, timeZone }),
        });
      },
      () => {
        this.locating.set(false);
        this.locationProblem.set('Your location is not available. Search for a town instead.');
      },
      { timeout: 10_000, maximumAge: 600_000 },
    );
  }
}
