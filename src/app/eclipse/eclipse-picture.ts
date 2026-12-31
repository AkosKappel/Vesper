import { Component, computed, input } from '@angular/core';
import { MoonPicture } from '../moon/moon-picture';
import { coverAt, Eclipse } from '../sky/eclipses';
import { Coordinates } from '../sky/night';

const TURN = 600_000;

/**
 * The Sun as through eclipse glasses, or the Moon in the shadow of the Earth, turned as they hang
 * in the sky of the place. Decorative, the words beside it say how much is covered.
 */
@Component({
  imports: [MoonPicture],
  selector: 'app-eclipse-picture',
  host: {
    class: 'relative isolate block aspect-square overflow-hidden rounded-3xl bg-ground',
    'aria-hidden': 'true',
  },
  template: `
    @if (body() === 'Moon') {
      <!-- As wide as the disc in the drawing above it. -->
      <app-moon-picture class="absolute inset-[18.75%]" [time]="turned()" [place]="place()" />
    }
    <svg
      viewBox="-1.6 -1.6 3.2 3.2"
      class="absolute inset-0 size-full"
      [class.mix-blend-multiply]="body() === 'Moon'"
    >
      <defs>
        <clipPath id="eclipse-moon"><circle r="1" /></clipPath>
        <radialGradient id="eclipse-sun">
          <stop offset="0" stop-color="#ffc46b" />
          <stop offset="0.75" stop-color="#ffa945" />
          <stop offset="1" stop-color="#f07f24" />
        </radialGradient>
        <radialGradient id="eclipse-corona">
          <stop offset="0.6" stop-color="#fff" />
          <stop offset="0.7" stop-color="#cfd6ff" stop-opacity="0.45" />
          <stop offset="1" stop-color="#cfd6ff" stop-opacity="0" />
        </radialGradient>
        <!-- The whole shadow glows red. Beside a bright part the eye sees it nearly black. -->
        <radialGradient id="eclipse-shadow">
          @if (cover().covered === 1) {
            <stop offset="0" stop-color="#7a2a16" />
            <stop offset="0.7" stop-color="#c4562c" />
            <stop offset="1" stop-color="#e59a68" />
          } @else {
            <stop offset="0" stop-color="#3d1a14" />
            <stop offset="0.94" stop-color="#3a2a2a" />
            <stop offset="1" stop-color="#8a7f7c" />
          }
        </radialGradient>
      </defs>
      @if (body() === 'Moon') {
        <g clip-path="url(#eclipse-moon)">
          <circle
            fill="url(#eclipse-shadow)"
            [attr.cx]="cover().x"
            [attr.cy]="-cover().y"
            [attr.r]="cover().radius"
          />
        </g>
      } @else {
        @if (cover().covered === 1) {
          <circle r="1.6" fill="url(#eclipse-corona)" />
        }
        <circle r="1" fill="url(#eclipse-sun)" />
        <circle
          class="fill-ground"
          [attr.cx]="cover().x"
          [attr.cy]="-cover().y"
          [attr.r]="cover().radius"
        />
      }
    </svg>
  `,
})
export class EclipsePicture {
  readonly body = input.required<Eclipse['body']>();
  readonly time = input.required<Date>();
  readonly place = input.required<Coordinates>();

  protected readonly cover = computed(() => coverAt(this.body(), this.time(), this.place()));

  /** Drawing the Moon takes a moment, and in ten minutes it hardly turns. */
  private readonly step = computed(() => Math.round(this.time().getTime() / TURN));
  protected readonly turned = computed(() => new Date(this.step() * TURN));
}
