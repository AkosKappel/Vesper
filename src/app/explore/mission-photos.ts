import { Component, computed, ElementRef, inject, input, viewChild } from '@angular/core';
import { Language } from '../language/language';
import { Icon } from '../layout/icon';
import { Mission } from './missions';

/** Milliseconds without movement after which scrolling is over. */
const REST = 120;

/** Facts about a landing and its photos, small in a row and one by one on the whole screen. */
@Component({
  imports: [Icon],
  selector: 'app-mission-photos',
  host: {
    '(keydown.arrowLeft)': 'turn(-1, $event)',
    '(keydown.arrowRight)': 'turn(1, $event)',
  },
  template: `
    <p class="mt-1 text-sm text-pretty text-mist">{{ facts() }}</p>
    <ul class="mt-2 flex gap-2">
      @for (photo of photos(); track photo.id) {
        <li>
          <button
            type="button"
            class="block overflow-hidden rounded-xl ring-1 ring-mist/40 transition hover:ring-ember"
            [attr.aria-label]="text().open(photo.caption)"
            (click)="open($index)"
          >
            <img class="h-16 w-20 object-cover" alt="" width="80" height="64" [src]="photo.file" />
          </button>
        </li>
      }
    </ul>

    <dialog
      #dialog
      class="m-0 size-full max-h-none max-w-none bg-ground text-paper"
      [attr.aria-label]="name()"
    >
      <!-- Scrolls from photo to photo: by finger, with the arrow keys and with the buttons. -->
      <ul
        #strip
        tabindex="0"
        class="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden -outline-offset-2 motion-safe:scroll-smooth"
        [attr.aria-label]="text().title"
        (scroll)="scrolled()"
      >
        @for (photo of photos(); track photo.id) {
          <li class="h-full w-full shrink-0 snap-center">
            <figure class="flex h-full flex-col">
              <img
                class="min-h-0 w-full grow object-contain"
                [src]="photo.file"
                [alt]="photo.caption"
                [width]="photo.width"
                [height]="photo.height"
              />
              <figcaption class="mx-auto w-full max-w-3xl shrink-0 px-5 pt-3 pb-20">
                <p class="text-pretty">{{ photo.caption }}</p>
                <p class="mt-1 text-sm text-mist">
                  {{ text().count($index + 1, photos().length) }} · {{ photo.credit }}
                </p>
              </figcaption>
            </figure>
          </li>
        }
      </ul>
      <button
        type="button"
        class="round-button absolute top-4 right-4"
        [attr.aria-label]="text().close"
        (click)="dialog.close()"
      >
        <app-icon name="close" />
      </button>
      @if (photos().length > 1) {
        <div class="absolute inset-x-0 bottom-4 flex justify-center gap-3">
          <button
            type="button"
            class="round-button"
            [attr.aria-label]="text().previous"
            (click)="turn(-1)"
          >
            <app-icon name="back" />
          </button>
          <button
            type="button"
            class="round-button"
            [attr.aria-label]="text().next"
            (click)="turn(1)"
          >
            <app-icon class="rotate-180" name="back" />
          </button>
        </div>
      }
    </dialog>
  `,
})
export class MissionPhotos {
  readonly mission = input.required<Mission>();
  readonly name = input.required<string>();

  private readonly language = inject(Language);
  protected readonly text = computed(() => this.language.messages().explore.photos);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly strip = viewChild.required<ElementRef<HTMLElement>>('strip');

  protected readonly photos = computed(() =>
    this.mission().photos.map((photo) => ({
      ...photo,
      file: `photos/${photo.id}.webp`,
      caption: photo.caption[this.language.code()],
    })),
  );
  protected readonly facts = computed(() => {
    const { landed, hours, crew, lastSignal } = this.mission();
    const { locale } = this.language.messages();
    const text = this.text();
    const date = (time: Date, options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(time);
    return [
      text.landed(date(landed, { dateStyle: 'long' })),
      hours && text.hours(hours),
      crew?.join(', '),
      lastSignal && text.lastSignal(date(lastSignal, { month: 'long', year: 'numeric' })),
      lastSignal === null && text.working,
    ]
      .filter(Boolean)
      .join(' · ');
  });

  /** The photo that is shown, or the one it is scrolling to. */
  private index = 0;
  private resting: ReturnType<typeof setTimeout> | undefined;

  protected open(index: number): void {
    this.dialog().nativeElement.showModal();
    this.strip().nativeElement.focus();
    this.show(index, 'instant');
  }

  /** After the last one comes the first again. */
  protected turn(step: 1 | -1, event?: Event): void {
    if (!this.dialog().nativeElement.open) return;
    event?.preventDefault();
    const count = this.photos().length;
    this.show((this.index + step + count) % count);
  }

  /** A finger scrolls past `turn`. Counted only at rest: on the way, a quick press would be lost. */
  protected scrolled(): void {
    clearTimeout(this.resting);
    this.resting = setTimeout(() => {
      const { scrollLeft, clientWidth } = this.strip().nativeElement;
      if (clientWidth) this.index = Math.round(scrollLeft / clientWidth);
    }, REST);
  }

  private show(index: number, behavior?: ScrollBehavior): void {
    this.index = index;
    const strip = this.strip().nativeElement;
    strip.scrollTo({ left: index * strip.clientWidth, behavior });
  }
}
