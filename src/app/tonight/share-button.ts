import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { Place, toParams } from '../place/place';
import { Pass } from '../sky/pass';
import { instruction, passName } from '../sky/words';

/** Opens the share menu of the device. Where there is none, the link is copied. */
@Component({
  imports: [Icon],
  selector: 'app-share-button',
  template: `
    <button type="button" class="button-quiet" (click)="share()">
      <app-icon class="size-4" [name]="copied() ? 'check' : 'share'" />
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
