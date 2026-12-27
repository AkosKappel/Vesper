import { Component, computed, input } from '@angular/core';

/** Drawn for Vesper on a grid of 24, all with the same line. */
const ICONS = {
  about: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.5M12 7.5v.01',
  asteroid: 'M9 4.5l6-.5 4.5 5-.5 6-5 5-6.5-1L4 13l1-5.5zM9.5 10v.01M14 13.5v.01M10.5 15v.01',
  back: 'M19 12H5M11 6l-6 6 6 6',
  binoculars:
    'M6 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM18 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM9.5 16.5h5M2.8 15l2.3-8.5a1.7 1.7 0 0 1 3.3 0l1.1 3.5h5l1.1-3.5a1.7 1.7 0 0 1 3.3 0L21.2 15',
  calendar:
    'M6 5h12a2.5 2.5 0 0 1 2.5 2.5V18a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V7.5A2.5 2.5 0 0 1 6 5zM3.5 10h17M8 2.8V6M16 2.8V6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  chevron: 'M6 9l6 6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2',
  cloud: 'M7 18.5a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.6 1.3 4 4 0 0 1-.6 7.7z',
  code: 'M8.5 7l-5 5 5 5M15.5 7l5 5-5 5',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.7 8.3l-2.1 5.3-5.3 2.1 2.1-5.3z',
  drop: 'M12 3.5c3.5 4 6 7 6 10.2a6 6 0 0 1-12 0c0-3.2 2.5-6.2 6-10.2z',
  download: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14',
  external: 'M14 5h5v5M19 5l-8 8M18 14v5H5V6h5',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z',
  globe:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3.7 6 3.7 9s-.7 6-3.7 9c-3-3-3.7-6-3.7-9S9 6 12 3z',
  layers: 'M12 3.5l8.5 4.5-8.5 4.5L3.5 8zM4 12.5l8 4.2 8-4.2M4 16.5l8 4.2 8-4.2',
  locate:
    'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v3M12 19v3M2 12h3M19 12h3M12 10.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z',
  minus: 'M5 12h14',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z',
  pause: 'M8.5 5.5v13M15.5 5.5v13',
  phone:
    'M8.5 2.5h7A1.5 1.5 0 0 1 17 4v16a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20V4a1.5 1.5 0 0 1 1.5-1.5zM11 18.5h2',
  pin: 'M12 21.5c4.5-4.5 7-8 7-11.5a7 7 0 1 0-14 0c0 3.5 2.5 7 7 11.5zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  play: 'M8 5.5v13l10.5-6.5z',
  plus: 'M12 5v14M5 12h14',
  satellite:
    'M12 8.5l3.5 3.5-3.5 3.5L8.5 12zM10 10L6 6M8 4L4 8M14 14l4 4M20 16l-4 4M14 10l2.5-2.5M16 4.5A3.5 3.5 0 0 1 19.5 8',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3l5.2 5.2',
  share: 'M12 15V3.5M7.5 7.5L12 3l4.5 4.5M5 12v8h14v-8',
  shield: 'M12 3l7.5 2.8v5.7c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.5V5.8zM8.8 12l2.3 2.3 4.2-4.5',
  star: 'M12 3c.8 5.2 3.8 8.2 9 9-5.2.8-8.2 3.8-9 9-.8-5.2-3.8-8.2-9-9 5.2-.8 8.2-3.8 9-9z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  sunrise: 'M3 19h18M7 19a5 5 0 0 1 10 0M12 11V3.5M9 6.5l3-3 3 3',
  sunset: 'M3 19h18M7 19a5 5 0 0 1 10 0M12 3.5V11M9 8l3 3 3-3',
  thermometer: 'M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0zM12 17v.01',
  wind: 'M3 9h11a2.5 2.5 0 1 0-2.4-3.2M3 13h15a2.5 2.5 0 1 1-2.4 3.2M3 17h7',
};
export type IconName = keyof typeof ICONS;

/** Decorative: the words beside it, or the label of its button, say the same. */
@Component({
  selector: 'app-icon',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg
      viewBox="0 0 24 24"
      class="size-full fill-none stroke-current"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path [attr.d]="path()" />
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  protected readonly path = computed(() => ICONS[this.name()]);
}
