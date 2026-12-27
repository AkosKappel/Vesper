import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Language } from '../language/language';
import { Place, toParams } from '../place/place';
import { Pass } from '../sky/pass';
import { instruction, passName } from '../sky/words';
import { calendarFile } from './calendar-file';

/** Saves a pass as a file that every calendar can open. */
@Component({
  selector: 'app-calendar-button',
  template: `
    <button type="button" class="button-quiet" [attr.aria-label]="label()" (click)="save()">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        class="size-4 fill-none stroke-current"
        stroke-width="2"
        stroke-linecap="round"
      >
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M3.5 10h17M8 2.8V6M16 2.8V6" />
      </svg>
      {{ messages().calendar }}
    </button>
  `,
})
export class CalendarButton {
  readonly pass = input.required<Pass>();
  readonly place = input.required<Place>();
  /** Tells buttons in a list apart. */
  readonly label = input<string>();

  private readonly router = inject(Router);
  protected readonly messages = inject(Language).messages;

  protected save(): void {
    const pass = this.pass();
    const place = this.place();
    const address = this.router.createUrlTree(['/'], { queryParams: toParams(place) });
    const file = calendarFile(
      {
        id: pass.id,
        start: pass.start.time,
        end: pass.end.time,
        title: passName(pass, this.messages()),
        description: instruction(pass, place.timeZone, this.messages()),
        place: place.name ?? '',
        url: location.origin + this.router.serializeUrl(address),
      },
      new Date(),
    );

    const url = URL.createObjectURL(new Blob([file], { type: 'text/calendar' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `vesper-${pass.id}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
