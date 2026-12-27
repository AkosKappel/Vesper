import { Component, computed, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Language } from '../language/language';
import { Footer } from '../layout/footer';
import { Icon, IconName } from '../layout/icon';

/** What the app does, how, and with whose data. */
@Component({
  imports: [Footer, Icon, RouterLink],
  selector: 'app-about',
  template: `
    <main id="content" tabindex="-1" class="min-h-dvh">
      <div class="dusk">
        <div
          class="mx-auto flex max-w-7xl items-center justify-between gap-10 px-5 pt-14 pb-16 sm:px-8 lg:pt-20"
        >
          <div>
            <h1 class="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">
              {{ text().heading }}
            </h1>
            <p class="mt-5 max-w-2xl text-lg text-pretty text-paper/90">{{ text().intro }}</p>
            <a routerLink="/" class="button-main mt-7 w-fit">
              <app-icon name="star" />{{ text().start }}
            </a>
          </div>
          <img
            src="favicon.svg"
            alt=""
            width="256"
            height="256"
            class="size-64 shrink-0 drop-shadow-2xl max-lg:hidden"
          />
        </div>
      </div>

      <div class="mx-auto grid max-w-7xl gap-5 px-4 pt-6 sm:px-8">
        <section aria-labelledby="how" class="panel">
          <h2 id="how" class="title"><app-icon name="compass" />{{ text().how }}</h2>
          <ol class="mt-5 grid gap-6 md:grid-cols-3">
            @for (step of text().steps; track step.title; let index = $index) {
              <li>
                <span
                  aria-hidden="true"
                  class="grid size-11 place-items-center rounded-full bg-raised text-ember"
                >
                  <app-icon [name]="stepIcons[index]" />
                </span>
                <h3 class="mt-3 font-semibold">{{ step.title }}</h3>
                <p class="mt-1 text-pretty text-mist">{{ step.text }}</p>
              </li>
            }
          </ol>
        </section>

        <div class="grid items-start gap-5 lg:grid-cols-2">
          <section aria-labelledby="data" class="panel reveal">
            <h2 id="data" class="title"><app-icon name="satellite" />{{ text().data }}</h2>
            <ul class="mt-4 divide-y divide-paper/10">
              @for (source of sources; track source.name; let index = $index) {
                <li class="py-3">
                  <a
                    class="inline-flex min-h-6 items-center gap-1.5 font-medium underline decoration-ember underline-offset-4"
                    [href]="source.url"
                    >{{ source.name }}<app-icon class="size-3.5 text-mist" name="external"
                  /></a>
                  <p class="text-sm text-mist">{{ text().sources[index] }}</p>
                </li>
              }
            </ul>
          </section>

          <div class="grid gap-5">
            @for (part of parts(); track part.title) {
              <section class="panel reveal">
                <h2 class="title"><app-icon [name]="part.icon" />{{ part.title }}</h2>
                <p class="mt-2 text-pretty text-mist">{{ part.text }}</p>
              </section>
            }
            <section class="panel reveal">
              <h2 class="title"><app-icon name="code" />{{ text().author }}</h2>
              <p class="mt-2 text-pretty text-mist">{{ text().authorText }}</p>
              <div class="mt-4 flex flex-wrap gap-3">
                <a class="button-quiet" href="https://akoskappel.dev">
                  <app-icon class="size-4" name="globe" />akoskappel.dev
                </a>
                <a class="button-quiet" href="https://github.com/AkosKappel/Vesper">
                  <app-icon class="size-4" name="code" />{{ text().code }}
                </a>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
    <app-footer />
  `,
})
export class About {
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().aboutPage);

  protected readonly stepIcons: IconName[] = ['pin', 'satellite', 'cloud'];
  /** In the order of their descriptions in the texts. */
  protected readonly sources = [
    { name: 'CelesTrak', url: 'https://celestrak.org' },
    { name: 'Open-Meteo', url: 'https://open-meteo.com' },
    { name: 'NASA', url: 'https://www.nasa.gov' },
    { name: 'NOAA', url: 'https://www.swpc.noaa.gov' },
    { name: 'd3-celestial', url: 'https://github.com/ofrohn/d3-celestial' },
    { name: 'Natural Earth', url: 'https://www.naturalearthdata.com' },
    { name: 'USGS', url: 'https://planetarynames.wr.usgs.gov' },
  ];
  protected readonly parts = computed<{ icon: IconName; title: string; text: string }[]>(() => [
    { icon: 'shield', title: this.text().privacy, text: this.text().privacyText },
    { icon: 'eye', title: this.text().limits, text: this.text().limitsText },
  ]);

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(`${this.messages().layout.about} | Vesper`));
  }
}
