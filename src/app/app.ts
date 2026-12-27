import { Component, computed, DOCUMENT, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, pairwise } from 'rxjs';
import { Language } from './language/language';
import { Header } from './layout/header';

const pathOf = (url: string) => url.split(/[?#]/)[0];

@Component({
  imports: [Header, RouterOutlet],
  selector: 'app-root',
  template: `
    <a href="#content" class="skip-link" (click)="skip($event)">{{ skipText() }}</a>
    <app-header />
    <div class="pt-(--header) pb-(--tabs)"><router-outlet /></div>
  `,
})
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly messages = inject(Language).messages;
  protected readonly skipText = computed(() => this.messages().layout.skip);

  constructor() {
    // A new page begins at its content, also for keyboards and screen readers.
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        map(({ urlAfterRedirects }) => pathOf(urlAfterRedirects)),
        pairwise(),
        filter(([before, after]) => before !== after),
        takeUntilDestroyed(),
      )
      .subscribe(() => setTimeout(() => this.focusContent()));
  }

  /** The address of the page has a base, so a plain link would leave it. */
  protected skip(event: Event): void {
    event.preventDefault();
    this.focusContent();
  }

  private focusContent(): void {
    this.document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
  }
}
