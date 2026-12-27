import { Component, inject } from '@angular/core';
import { Language, LanguageCode } from './language';

/** Each language is named in itself, so it can be found from the other one. */
@Component({
  selector: 'app-language-switch',
  template: `
    <div role="group" aria-label="Language / Jazyk" class="-ml-3 flex">
      @for (option of options; track option.code) {
        <button
          type="button"
          class="min-h-11 rounded-full px-3 transition-colors hover:text-paper aria-pressed:font-semibold aria-pressed:text-ember"
          [lang]="option.code"
          [attr.aria-pressed]="option.code === language.code()"
          (click)="language.choose(option.code)"
        >
          {{ option.name }}
        </button>
      }
    </div>
  `,
})
export class LanguageSwitch {
  protected readonly language = inject(Language);
  protected readonly options: { code: LanguageCode; name: string }[] = [
    { code: 'en', name: 'English' },
    { code: 'sk', name: 'Slovenčina' },
  ];
}
