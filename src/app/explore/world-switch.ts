import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Language } from '../language/language';
import { World, WORLDS } from './landmarks';

/** The way between the globes and the solar system. */
@Component({
  imports: [RouterLink],
  selector: 'app-world-switch',
  host: { class: 'absolute top-3 left-3 sm:left-6' },
  template: `
    <nav
      class="flex rounded-full bg-ground/80 p-1 ring-1 ring-mist/40"
      [attr.aria-label]="text().worlds"
    >
      @for (each of worlds; track each) {
        <a
          routerLink="/explore"
          replaceUrl
          class="world-link"
          [queryParams]="{ world: each }"
          [attr.aria-current]="each === world() ? 'page' : null"
          >{{ messages().bodies[each] }}</a
        >
      }
      <a
        routerLink="/explore/planets"
        replaceUrl
        class="world-link"
        [attr.aria-current]="world() ? null : 'page'"
        >{{ text().planets }}</a
      >
    </nav>
  `,
})
export class WorldSwitch {
  /** Without one, the solar system is shown. */
  readonly world = input<World>();

  protected readonly worlds = WORLDS;
  protected readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().explore);
}
