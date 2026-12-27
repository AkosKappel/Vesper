import { Component, inject } from '@angular/core';
import { Language } from './language/language';
import { NightVision } from './night-vision';

@Component({
  selector: 'app-night-vision-toggle',
  host: { class: 'shrink-0' },
  template: `
    <button
      type="button"
      class="flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium ring-1 ring-mist/40 transition-colors hover:bg-paper/10 aria-pressed:bg-dusk aria-pressed:text-ember"
      [attr.aria-pressed]="nightVision.on()"
      (click)="nightVision.toggle()"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" class="size-4 fill-current">
        <path d="M20.5 14.6A8.8 8.8 0 0 1 9.4 3.5a8.8 8.8 0 1 0 11.1 11.1z" />
      </svg>
      {{ messages().nightVision }}
    </button>
  `,
})
export class NightVisionToggle {
  protected readonly messages = inject(Language).messages;
  protected readonly nightVision = inject(NightVision);
}
