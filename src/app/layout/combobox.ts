import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { fuzzyFilter } from './fuzzy';
import { Icon } from './icon';

export interface Option {
  id: string;
  name: string;
}
export interface OptionGroup {
  title: string;
  options: Option[];
}

/** A long list to choose from by typing. Follows the combobox pattern of the ARIA guide. */
@Component({
  imports: [Icon],
  selector: 'app-combobox',
  host: { class: 'relative block' },
  templateUrl: './combobox.html',
})
export class Combobox {
  readonly label = input.required<string>();
  readonly placeholder = input.required<string>();
  readonly nothing = input.required<string>();
  readonly groups = input.required<OptionGroup[]>();
  readonly value = input.required<string | null>();
  /** While the options are loading. An empty list would say that nothing was found. */
  readonly disabled = input(false);
  readonly choose = output<string>();

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  /** Null while nothing is being typed: then the chosen name is shown. */
  private readonly query = signal<string | null>(null);
  protected readonly open = signal(false);
  protected readonly active = signal(0);

  protected readonly shown = computed(() => {
    const chosen = this.groups()
      .flatMap(({ options }) => options)
      .find(({ id }) => id === this.value());
    return this.query() ?? chosen?.name ?? '';
  });
  /** With a running number for the keyboard. */
  protected readonly found = computed(() => {
    let index = 0;
    return this.groups()
      .map(({ title, options }) => ({
        title,
        options: fuzzyFilter(this.query() ?? '', options).map((option) => ({
          ...option,
          index: index++,
        })),
      }))
      .filter(({ options }) => options.length);
  });
  private readonly flat = computed(() => this.found().flatMap(({ options }) => options));

  protected show(): void {
    if (this.open()) return;
    this.open.set(true);
    this.active.set(
      Math.max(
        0,
        this.flat().findIndex(({ id }) => id === this.value()),
      ),
    );
    this.field().nativeElement.select();
    this.scroll();
  }

  protected hide(): void {
    this.open.set(false);
    this.query.set(null);
    // The browser keeps typed text when the bound value has not changed.
    this.field().nativeElement.value = this.shown();
  }

  protected type(text: string): void {
    this.query.set(text);
    this.open.set(true);
    this.active.set(0);
    this.scroll();
  }

  protected take(id: string): void {
    this.choose.emit(id);
    this.hide();
  }

  protected key(event: KeyboardEvent): void {
    const last = this.flat().length - 1;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        if (!this.open()) return this.show();
        const next = this.active() + (event.key === 'ArrowDown' ? 1 : -1);
        this.active.set(next > last ? 0 : next < 0 ? Math.max(0, last) : next);
        return this.scroll();
      }
      case 'Enter': {
        const option = this.flat()[this.active()];
        if (this.open() && option) {
          event.preventDefault();
          this.take(option.id);
        }
        return;
      }
      case 'Escape':
        if (this.open()) {
          event.preventDefault();
          this.hide();
        }
    }
  }

  private scroll(): void {
    setTimeout(() =>
      this.list()
        ?.nativeElement.querySelector('[aria-selected=true]')
        ?.scrollIntoView({ block: 'nearest' }),
    );
  }
}
