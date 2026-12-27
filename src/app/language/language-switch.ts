import { Component, inject } from '@angular/core';
import { Language, LanguageCode } from './language';

/** Each language is named in itself, so it can be found from the other one. */
@Component({
  selector: 'app-language-switch',
  host: { class: 'shrink-0' },
  template: `
    <div
      role="group"
      aria-label="Language / Jazyk"
      class="flex rounded-full bg-ground/50 text-sm ring-1 ring-mist/30"
    >
      @for (option of options; track option.code) {
        <button
          type="button"
          class="min-h-9 min-w-10 rounded-full px-2.5 font-medium text-mist transition-colors hover:text-paper aria-pressed:bg-ember aria-pressed:text-ground"
          [lang]="option.code"
          [title]="option.name"
          [attr.aria-pressed]="option.code === language.code()"
          (click)="language.choose(option.code)"
        >
          {{ option.short }}<span class="sr-only">, {{ option.name }}</span>
        </button>
      }
    </div>
  `,
})
export class LanguageSwitch {
  protected readonly language = inject(Language);
  protected readonly options: { code: LanguageCode; name: string; short: string }[] = [
    { code: 'en', name: 'English', short: 'EN' },
    { code: 'sk', name: 'Slovenčina', short: 'SK' },
  ];
}
