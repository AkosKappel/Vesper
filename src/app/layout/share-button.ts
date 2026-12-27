import { Component, inject, input, signal } from '@angular/core';
import { Params, Router } from '@angular/router';
import { Language } from '../language/language';
import { Icon } from './icon';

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
  /** Page of the app that the link opens, with its parameters. */
  readonly path = input('/');
  readonly params = input.required<Params>();
  readonly title = input.required<string>();
  readonly text = input.required<string>();

  private readonly router = inject(Router);
  protected readonly messages = inject(Language).messages;
  protected readonly copied = signal(false);

  protected async share(): Promise<void> {
    const address = this.router.createUrlTree([this.path()], { queryParams: this.params() });
    const url = location.origin + this.router.serializeUrl(address);
    try {
      if ('share' in navigator) {
        await navigator.share({ title: this.title(), text: this.text(), url });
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
