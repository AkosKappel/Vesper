import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { Language } from '../language/language';
import { LanguageSwitch } from '../language/language-switch';
import { recentPlaces } from '../place/place';
import { Icon, IconName } from './icon';

/** The way around the app: a bar on top, and on a phone also one within reach of the thumb. */
@Component({
  imports: [Icon, LanguageSwitch, RouterLink, RouterLinkActive],
  selector: 'app-header',
  templateUrl: './header.html',
})
export class Header {
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().layout);

  /** Without a place in the address, these pages open for the last one. */
  protected readonly links = computed<
    { path: string; icon: IconName; label: string; short: string }[]
  >(() => [
    { path: '/', icon: 'star', label: this.text().tonight, short: this.text().short.tonight },
    { path: '/sky', icon: 'compass', label: this.text().sky, short: this.text().short.sky },
    { path: '/moon', icon: 'moon', label: this.text().moon, short: this.text().short.moon },
    {
      path: '/explore',
      icon: 'globe',
      label: this.text().explore,
      short: this.text().short.explore,
    },
    { path: '/about', icon: 'about', label: this.text().about, short: this.text().short.about },
  ]);

  /** The route's guard has just put the current place first. */
  private readonly place = toSignal(
    inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => recentPlaces()[0] ?? null),
    ),
    { initialValue: null },
  );
  protected readonly placeName = computed(() => {
    const place = this.place();
    return place ? (place.name ?? this.messages().tonight.here) : this.text().choosePlace;
  });
}
