import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Aim, cameraAim } from './sky/pointing';

/** What Safari adds to the standard, which has no compass there. */
interface SafariEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}
interface SafariConstructor {
  requestPermission?: () => Promise<PermissionState>;
}

const PATIENCE = 3000;

/**
 * Where the camera of the phone points. The compass shows magnetic north, which is a few degrees
 * off in most places: enough to find a bright light. Provided by the component that uses it.
 */
@Injectable()
export class PhoneAim {
  /** Computers have no use for it. */
  readonly available =
    'DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches;
  private readonly progress = signal<'off' | 'on' | 'failed'>('off');
  readonly state = this.progress.asReadonly();
  private readonly direction = signal<Aim | null>(null);
  readonly aim = this.direction.asReadonly();

  private readonly eventName =
    'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  /** Safari counts from where the phone was at first. This turns it to the north. */
  private offset: number | null = null;

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.destroyRef.onDestroy(() => this.stop());
  }

  async start(): Promise<void> {
    const safari = DeviceOrientationEvent as unknown as SafariConstructor;
    try {
      if (safari.requestPermission && (await safari.requestPermission()) !== 'granted') {
        this.progress.set('failed');
        return;
      }
    } catch {
      this.progress.set('failed');
      return;
    }
    // The visitor may have left while the question was open.
    if (this.destroyRef.destroyed) return;
    this.progress.set('on');
    addEventListener(this.eventName, this.listen);
    setTimeout(() => {
      if (this.progress() === 'on' && !this.direction()) {
        this.stop();
        this.progress.set('failed');
      }
    }, PATIENCE);
  }

  stop(): void {
    removeEventListener(this.eventName, this.listen);
    this.direction.set(null);
    this.offset = null;
    this.progress.set('off');
  }

  private readonly listen = (event: Event) => {
    const { alpha, beta, gamma, absolute, webkitCompassHeading } = event as SafariEvent;
    if (alpha === null || beta === null || gamma === null) return;

    if (webkitCompassHeading !== undefined) {
      // The heading is that of the upper edge, which says nothing once the phone stands upright.
      if (this.offset === null || Math.abs(beta) < 50) {
        this.offset = webkitCompassHeading + alpha;
      }
    } else if (!absolute) {
      return;
    }
    const { azimuth, altitude } = cameraAim({ alpha, beta, gamma });
    this.direction.set({ azimuth: (azimuth + (this.offset ?? 0) + 360) % 360, altitude });
  };
}
