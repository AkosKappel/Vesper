import { DestroyRef, inject, Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Clock {
  private readonly slow = signal(new Date());
  private readonly fast = signal(this.slow());

  /** Renewed twice a minute, for everything that is calculated from it. */
  readonly now = this.slow.asReadonly();
  /** Renewed every second, for countdowns. */
  readonly second = this.fast.asReadonly();

  constructor() {
    const timer = setInterval(() => {
      const time = new Date();
      this.fast.set(time);
      if (time.getTime() - this.slow().getTime() >= 30_000) this.slow.set(time);
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
