import { Component, computed, input } from '@angular/core';
import type { Asteroid } from '../data/asteroid';
import { similarThing, THINGS } from '../sky/asteroids';

/** The asteroid to scale beside something familiar. Decorative, the words below say the same. */
@Component({
  selector: 'app-size-picture',
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <!-- One unit is one metre. -->
    <svg [attr.viewBox]="scene().box" preserveAspectRatio="xMidYMax meet" class="size-full">
      <g class="fill-mist/70 stroke-none">
        @switch (scene().thing) {
          @case ('bus') {
            <path
              fill-rule="evenodd"
              d="M.4 -3H11.6a.4 .4 0 0 1 .4 .4V-.5H0V-2.6a.4 .4 0 0 1 .4 -.4ZM.6 -2.5V-1.5H2.8V-2.5ZM3.2 -2.5V-1.5H5.6V-2.5ZM6 -2.5V-1.5H8.4V-2.5ZM8.8 -2.5V-1.5H11.4V-2.5Z"
            />
            <circle cx="2.5" cy="-.5" r=".5" />
            <circle cx="9.5" cy="-.5" r=".5" />
          }
          @case ('pitch') {
            <g class="fill-none stroke-mist" stroke-width="1">
              <path
                d="M.5 -67.5H104.5V-.5H.5ZM52.5 -67.5V-.5M.5 -54H17V-14H.5M104.5 -54H88V-14H104.5"
              />
              <circle cx="52.5" cy="-34" r="9" />
            </g>
          }
          @case ('tower') {
            <path
              fill-rule="evenodd"
              d="M61 -330H64L68 -205Q76 -90 125 0H93Q86 -38 62.5 -38T32 0H0Q49 -90 57 -205ZM52 -70H73L68 -115H57Z"
            />
          }
        }
      </g>
      <circle
        class="fill-ember/30"
        [attr.cx]="scene().x"
        [attr.cy]="-asteroid().largest / 2"
        [attr.r]="asteroid().largest / 2"
      />
      <circle
        class="fill-ember"
        [attr.cx]="scene().x"
        [attr.cy]="-asteroid().largest / 2"
        [attr.r]="asteroid().smallest / 2"
      />
    </svg>
  `,
})
export class SizePicture {
  readonly asteroid = input.required<Asteroid>();

  protected readonly scene = computed(() => {
    const { largest } = this.asteroid();
    const thing = similarThing(this.asteroid());
    const [width, height] = THINGS[thing];
    const gap = (width + largest) * 0.08;
    const top = Math.max(height, largest);
    return {
      thing,
      x: width + gap + largest / 2,
      box: `0 ${-top} ${width + gap + largest} ${top}`,
    };
  });
}
