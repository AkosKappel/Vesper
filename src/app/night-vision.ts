import { effect, Injectable, signal } from '@angular/core';

const KEY = 'night-vision';

/** Shows everything in dim red, which leaves eyes used to the dark. Remembered in the browser. */
@Injectable({ providedIn: 'root' })
export class NightVision {
  private readonly state = signal(localStorage.getItem(KEY) === 'on');
  readonly on = this.state.asReadonly();

  constructor() {
    effect(() => {
      document.documentElement.toggleAttribute('data-night-vision', this.on());
      localStorage.setItem(KEY, this.on() ? 'on' : 'off');
    });
  }

  toggle(): void {
    this.state.update((on) => !on);
  }
}
