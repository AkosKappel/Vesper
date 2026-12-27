import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Language } from '../language/language';
import { Place, toParams } from '../place/place';
import { Pass } from '../sky/pass';
import { instruction, passName } from '../sky/words';

/** Opens the share menu of the device. Where there is none, the link is copied. */
@Component({
  selector: 'app-share-button',
  template: `
    <button type="button" class="button-quiet" (click)="share()">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        class="size-4 fill-none stroke-current"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5M5 12v8h14v-8" />
      </svg>
      <span aria-live="polite">{{
        copied() ? messages().share.copied : messages().share.button
      }}</span>
    </button>
  `,
})
export class ShareButton {
  readonly pass = input.required<Pass>();
  readonly place = input.required<Place>();

  private readonly router = inject(Router);
  protected readonly messages = inject(Language).messages;
  protected readonly copied = signal(false);

  protected async share(): Promise<void> {
    const [pass, place] = [this.pass(), this.place()];
    const address = this.router.createUrlTree(['/'], {
      queryParams: { ...toParams(place), pass: pass.id },
    });
    const url = location.origin + this.router.serializeUrl(address);
    try {
      if ('share' in navigator) {
        const text = instruction(pass, place.timeZone, this.messages());
        await navigator.share({ title: passName(pass, this.messages()), text, url });
      } else {
        await (navigator as Navigator).clipboard.writeText(url);
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 3000);
      }
    } catch (error) {
      // Closing the menu is not a mistake.
      if ((error as Error).name !== 'AbortError') console.warn('Sharing failed', error);
    }
  }
}
