import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LANDMARKS } from '../explore/landmarks';
import { Language } from '../language/language';
import { Icon } from '../layout/icon';
import { moonView, sunHeight } from '../sky/moon';
import { Coordinates } from '../sky/night';
import { MoonPicture } from './moon-picture';

/** Closer to the edge a place is too narrow to be recognised. */
const EDGE = 0.22;
/** Degrees of the Sun above a place whose mountains and walls throw long shadows. */
const LOW_SUN = [1, 20];

/** The Moon as it looks from the place, with names on it and what stands out that night. */
@Component({
  imports: [Icon, MoonPicture, RouterLink],
  selector: 'app-moon-guide',
  templateUrl: './moon-guide.html',
})
export class MoonGuide {
  readonly time = input.required<Date>();
  readonly place = input.required<Coordinates>();

  private readonly language = inject(Language);
  protected readonly text = computed(() => this.language.messages().moonPage.guide);

  protected readonly marks = computed(() => {
    const view = moonView(this.time(), this.place());
    const language = this.language.code();
    return LANDMARKS.Moon.flatMap((landmark) => {
      const point = view.toDisc(landmark);
      if (point[2] < EDGE) return [];
      const sun = sunHeight(point, view.light);
      const [name, about] = landmark.words[language];
      const light: 'dark' | 'low' | 'high' =
        sun < LOW_SUN[0] ? 'dark' : sun < LOW_SUN[1] ? 'low' : 'high';
      return [
        {
          id: landmark.id,
          kind: landmark.kind,
          name,
          about,
          sun,
          light,
          x: 50 + point[0] * 50,
          y: 50 - point[1] * 50,
        },
      ];
    });
  });

  /** Craters and mountains at the edge of the light. Plains look best when the Sun is high. */
  protected readonly best = computed(() =>
    this.marks()
      .filter(({ kind, light }) => light === 'low' && /crater|height|valley/.test(kind))
      .slice(0, 3),
  );

  /** Forgotten when another day no longer shows the place. */
  private readonly chosenId = linkedSignal<string[], string | null>({
    source: () => this.marks().map(({ id }) => id),
    computation: (ids, previous) => ids.find((id) => id === previous?.value) ?? null,
  });
  protected readonly chosen = computed(
    () => this.marks().find(({ id }) => id === this.chosenId()) ?? null,
  );

  protected choose(id: string): void {
    this.chosenId.update((before) => (before === id ? null : id));
  }
}
