import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../layout/icon';
import { Language } from '../language/language';
import { Place, toParams } from '../place/place';
import { faintSky, JUPITER_MOONS, jupiterMoons } from '../sky/binoculars';
import { Moon, PlanetShowing } from '../sky/bodies';
import { Span } from '../sky/night';
import { clock, direction, height } from '../sky/words';

/** Radii of Jupiter from the middle to the edge of the picture. Callisto reaches 26. */
const WIDTH = 28;

/** For those who have binoculars, a small telescope or a camera on a tripod. */
@Component({
  imports: [Icon, RouterLink],
  selector: 'app-binoculars',
  templateUrl: './binoculars.html',
})
export class Binoculars {
  readonly dark = input.required<Span>();
  readonly now = input.required<Date>();
  readonly place = input.required<Place>();
  readonly moon = input.required<Moon>();
  readonly planets = input.required<PlanetShowing[]>();

  private readonly messages = inject(Language).messages;
  protected readonly text = computed(() => this.messages().binoculars);

  /** In steps of five minutes, so that not everything is calculated anew twice a minute. */
  private readonly left = computed<Span>(
    () => {
      const { start, end } = this.dark();
      const now = Math.floor(this.now().getTime() / 300_000) * 300_000;
      return { start: new Date(Math.max(start.getTime(), now)), end };
    },
    { equal: (a, b) => +a.start === +b.start && +a.end === +b.end },
  );
  private readonly faint = computed(() => faintSky(this.left(), this.place()));

  protected readonly darkest = computed(() => {
    const { moonless, milkyWay } = this.faint();
    const text = this.text();
    if (!moonless) return text.moonlit;
    const milkyWayText = milkyWay
      ? text.milkyWay(
          this.clock(milkyWay.start),
          this.clock(milkyWay.end),
          this.messages().inThe(direction(milkyWay.highest.azimuth)),
        )
      : text.noMilkyWay;
    return `${text.moonless(this.clock(moonless.start), this.clock(moonless.end))} ${milkyWayText}`;
  });

  /** Hardly any shadow, or hardly any light: nothing to see along the edge. */
  protected readonly moonShadows = computed(() => {
    const { lit, showing } = this.moon();
    return showing && showing.end > this.now() && lit > 0.05 && lit < 0.95;
  });

  protected readonly jupiter = computed(() => {
    const jupiter = this.planets().find(({ planet }) => planet === 'Jupiter');
    if (!jupiter || jupiter.end <= this.now()) return null;
    const time = new Date(Math.max(jupiter.highest.time.getTime(), this.left().start.getTime()));
    // Facing south, east is on the left. Facing north it is on the right.
    const side = Math.cos((jupiter.highest.azimuth * Math.PI) / 180) < 0 ? -1 : 1;
    const positions = jupiterMoons(time);
    const names = this.text().jupiterMoons;
    const moons = JUPITER_MOONS.map((moon) => ({ name: names[moon], x: side * positions[moon] }));
    return {
      time: this.clock(time),
      moons: moons
        .filter(({ x }) => Math.abs(x) > 1)
        .sort((a, b) => a.x - b.x)
        // Every other name stands above the line, so that neighbours do not touch.
        .map((moon, index) => ({
          ...moon,
          left: 50 + (moon.x / WIDTH) * 50,
          above: index % 2 === 1,
        })),
      hidden: moons.filter(({ x }) => Math.abs(x) <= 1).map(({ name }) => this.text().hidden(name)),
    };
  });
  /** The picture in words. */
  protected readonly jupiterText = computed(() => {
    const moons = this.jupiter()?.moons ?? [];
    const names = (items: typeof moons) => items.map(({ name }) => name);
    return [
      ...names(moons.filter(({ x }) => x < 0)),
      this.messages().bodies.Jupiter,
      ...names(moons.filter(({ x }) => x > 0)),
    ].join(', ');
  });

  protected readonly targets = computed(() =>
    this.faint().targets.map(({ target, highest }) => {
      const [name, detail] = this.text().things[target];
      const where = this.messages().inThe(direction(highest.azimuth));
      return {
        id: target,
        name,
        detail,
        best: this.text().best(
          this.clock(highest.time),
          height(highest.altitude, this.messages()),
          where,
        ),
        link: { ...toParams(this.place()), show: target, at: highest.time.toISOString() },
      };
    }),
  );

  private clock(time: Date): string {
    return clock(time, this.place().timeZone);
  }
}
