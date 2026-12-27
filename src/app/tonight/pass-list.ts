import { Component, inject, input, output } from '@angular/core';
import { Language } from '../language/language';
import { PassForecast } from '../sky/pass';
import { clock, passName, summary } from '../sky/words';

@Component({
  selector: 'app-pass-list',
  template: `
    <ul class="grid gap-1">
      @for (pass of passes(); track pass.id) {
        <li>
          <button
            type="button"
            class="flex h-full w-full items-baseline gap-4 rounded-2xl px-4 py-3 text-left transition-colors hover:bg-raised aria-pressed:bg-raised aria-pressed:ring-1 aria-pressed:ring-ember/50"
            [attr.aria-pressed]="pass.id === selected()"
            (click)="choose.emit(pass)"
          >
            <span class="text-2xl font-semibold tracking-tight text-ember tabular-nums">{{
              clock(pass.start.time, timeZone())
            }}</span>
            <span class="min-w-0">
              <span class="block font-medium">{{ passName(pass, messages()) }}</span>
              <span class="block text-sm text-mist">{{ summary(pass, messages()) }}</span>
            </span>
          </button>
        </li>
      }
    </ul>
  `,
})
export class PassList {
  protected readonly messages = inject(Language).messages;

  readonly passes = input.required<PassForecast[]>();
  readonly selected = input.required<string | undefined>();
  readonly timeZone = input.required<string>();
  readonly choose = output<PassForecast>();

  protected readonly clock = clock;
  protected readonly passName = passName;
  protected readonly summary = summary;
}
