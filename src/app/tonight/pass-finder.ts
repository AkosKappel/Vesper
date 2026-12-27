import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { Clock } from '../clock';
import { Language } from '../language/language';
import { pointAt } from '../sky/panorama';
import { Pass } from '../sky/pass';
import { Aim, cameraAim, guide } from '../sky/pointing';

/** What Safari adds to the standard, which has no compass there. */
interface SafariEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}
interface SafariConstructor {
  requestPermission?: () => Promise<PermissionState>;
}

const PATIENCE = 3000;
const ARROWS = { right: 0, down: 90, left: 180, up: 270 };

/**
 * Guides a phone to the place where a satellite is, or will appear. The compass of a phone shows
 * magnetic north, which is a few degrees off in most places: enough to find a bright light.
 */
@Component({
  selector: 'app-pass-finder',
  templateUrl: './pass-finder.html',
})
export class PassFinder {
  readonly pass = input.required<Pass>();

  private readonly second = inject(Clock).second;
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().finder);

  /** Computers have no use for it. */
  protected readonly available =
    'DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches;
  protected readonly state = signal<'off' | 'on' | 'failed'>('off');
  private readonly aim = signal<Aim | null>(null);
  private readonly eventName =
    'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  /** Safari counts from where the phone was at first. This turns it to the north. */
  private offset: number | null = null;

  protected readonly step = computed(() => {
    const aim = this.aim();
    const { track, start } = this.pass();
    return aim && guide(aim, pointAt(track, this.second()) ?? start);
  });
  protected readonly arrow = computed(() => {
    const step = this.step();
    return step && step !== 'there' ? ARROWS[step] : null;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected async start(): Promise<void> {
    const safari = DeviceOrientationEvent as unknown as SafariConstructor;
    try {
      if (safari.requestPermission && (await safari.requestPermission()) !== 'granted') {
        this.state.set('failed');
        return;
      }
    } catch {
      this.state.set('failed');
      return;
    }
    this.state.set('on');
    addEventListener(this.eventName, this.listen);
    setTimeout(() => {
      if (this.state() === 'on' && !this.aim()) {
        this.stop();
        this.state.set('failed');
      }
    }, PATIENCE);
  }

  protected stop(): void {
    removeEventListener(this.eventName, this.listen);
    this.aim.set(null);
    this.offset = null;
    this.state.set('off');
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
    this.aim.set({ azimuth: (azimuth + (this.offset ?? 0) + 360) % 360, altitude });
  };
}
