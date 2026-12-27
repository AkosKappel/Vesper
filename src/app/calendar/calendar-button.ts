import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Language } from '../language/language';
import { Icon } from '../layout/icon';
import { Place, toParams } from '../place/place';
import { Pass } from '../sky/pass';
import { instruction, passName } from '../sky/words';
import { calendarFile } from './calendar-file';
import { calendarLinks } from './calendar-links';

let count = 0;

/** Offers a pass to the calendars on the web, or as a file that every other calendar can open. */
@Component({
  imports: [Icon],
  selector: 'app-calendar-button',
  template: `
    <button
      type="button"
      class="button-quiet"
      [attr.aria-label]="label()"
      [attr.popovertarget]="id"
    >
      <app-icon class="size-4" name="calendar" />
      <!-- In a list the date needs the room on a phone. -->
      <span [class.max-sm:hidden]="label()">{{ text().button }}</span>
      <app-icon class="-mr-1 size-3.5 text-mist" name="chevron" />
    </button>
    <div #menu popover class="menu" [id]="id" role="group" [attr.aria-label]="text().where">
      @for (link of links(); track link.name) {
        <a
          class="menu-item"
          target="_blank"
          rel="noopener"
          [href]="link.url"
          (click)="menu.hidePopover()"
        >
          <span class="grow">{{ link.name }}</span>
          <app-icon class="size-4 text-mist" name="external" />
        </a>
      }
      <button type="button" class="menu-item" (click)="save(); menu.hidePopover()">
        <span class="grow text-left">{{ text().file }}</span>
        <app-icon class="size-4 text-mist" name="download" />
      </button>
    </div>
  `,
})
export class CalendarButton {
  readonly pass = input.required<Pass>();
  readonly place = input.required<Place>();
  /** Tells buttons in a list apart. */
  readonly label = input<string>();

  private readonly router = inject(Router);
  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().calendar);
  protected readonly id = `calendar-${count++}`;

  private readonly entry = computed(() => {
    const [pass, place] = [this.pass(), this.place()];
    const address = this.router.createUrlTree(['/'], { queryParams: toParams(place) });
    return {
      id: pass.id,
      start: pass.start.time,
      end: pass.end.time,
      title: passName(pass, this.messages()),
      description: instruction(pass, place.timeZone, this.messages()),
      place: place.name ?? '',
      url: location.origin + this.router.serializeUrl(address),
    };
  });
  protected readonly links = computed(() => calendarLinks(this.entry()));

  protected save(): void {
    const file = calendarFile(this.entry(), new Date());
    const url = URL.createObjectURL(new Blob([file], { type: 'text/calendar' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `vesper-${this.pass().id}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
