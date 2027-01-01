import { computed, effect, Injectable, signal } from '@angular/core';
import { EN, Messages } from './en';
import { recall, remember } from '../storage';
import { SK } from './sk';

const MESSAGES = { en: EN, sk: SK } satisfies Record<string, Messages>;
export type LanguageCode = keyof typeof MESSAGES;

const KEY = 'language';
const isKnown = (code: string | null): code is LanguageCode =>
  code !== null && Object.hasOwn(MESSAGES, code);

/** The visitor's choice, else the first known language of the browser, else English. */
function initialLanguage(): LanguageCode {
  const wanted = [recall(KEY), ...navigator.languages.map((tag) => tag.slice(0, 2))];
  return wanted.find(isKnown) ?? 'en';
}

@Injectable({ providedIn: 'root' })
export class Language {
  private readonly state = signal(initialLanguage());
  readonly code = this.state.asReadonly();
  readonly messages = computed<Messages>(() => MESSAGES[this.code()]);

  constructor() {
    effect(() => (document.documentElement.lang = this.code()));
  }

  choose(code: LanguageCode): void {
    this.state.set(code);
    remember(KEY, code);
  }
}
