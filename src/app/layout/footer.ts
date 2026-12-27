import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Language } from '../language/language';
import { Icon } from './icon';

/** Where the data comes from and who made the app. */
@Component({
  imports: [Icon, RouterLink],
  selector: 'app-footer',
  template: `
    <footer class="mt-16 border-t border-paper/10 bg-surface/60">
      <div
        class="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 py-10 text-sm sm:px-8 lg:grid-cols-[2fr_1fr_1fr_1fr]"
      >
        <div class="max-lg:col-span-2">
          <p class="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <img src="favicon.svg" alt="" width="28" height="28" class="size-7" />Vesper
          </p>
          <p class="mt-2 max-w-xs text-pretty text-mist">{{ text().tagline }}</p>
        </div>
        <nav [attr.aria-label]="text().pages">
          <h2 class="font-semibold">{{ text().pages }}</h2>
          <ul class="mt-2">
            <li>
              <a class="footer-link" routerLink="/">{{ text().tonight }}</a>
            </li>
            <li>
              <a class="footer-link" routerLink="/sky">{{ text().sky }}</a>
            </li>
            <li>
              <a class="footer-link" routerLink="/moon">{{ text().moon }}</a>
            </li>
            <li>
              <a class="footer-link" routerLink="/explore">{{ text().explore }}</a>
            </li>
            <li>
              <a class="footer-link" routerLink="/about">{{ text().about }}</a>
            </li>
          </ul>
        </nav>
        <div>
          <h2 class="font-semibold">{{ text().data }}</h2>
          <ul class="mt-2">
            @for (source of sources; track source.name) {
              <li>
                <a class="footer-link" [href]="source.url">{{ source.name }}</a>
              </li>
            }
          </ul>
        </div>
        <div>
          <h2 class="font-semibold">{{ text().author }}</h2>
          <ul class="mt-2">
            <li>
              <a class="footer-link" href="https://akoskappel.dev">Ákos Kappel</a>
            </li>
            <li>
              <a class="footer-link" href="https://github.com/AkosKappel/Vesper">
                <app-icon class="size-4" name="code" />{{ text().source }}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().layout);
  protected readonly sources = [
    { name: 'CelesTrak', url: 'https://celestrak.org' },
    { name: 'Open-Meteo', url: 'https://open-meteo.com' },
    { name: 'NASA', url: 'https://www.nasa.gov' },
    { name: 'NOAA', url: 'https://www.swpc.noaa.gov' },
  ];
}
