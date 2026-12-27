import { computed, inject, resource, Signal } from '@angular/core';
import { Clock } from '../clock';
import { Calculator } from '../sky/calculator';
import { Satellite } from '../sky/satellite';
import { STATION } from '../sky/words';
import { groundPointAt } from '../sky/world';

/** A little more than one trip around the Earth. */
const MINUTES = 95;
const HALF_HOUR = 1_800_000;

/** Where the space station is, and where it flies next. */
export function stationTrack(satellites: Signal<Satellite[] | undefined>) {
  const clock = inject(Clock);
  const calculator = inject(Calculator);

  /** Calculated anew every half hour, long before the track runs out. */
  const from = computed(() => Math.floor(clock.now().getTime() / HALF_HOUR) * HALF_HOUR);
  const track = resource({
    params: () => {
      const satellite = satellites()?.find(({ NORAD_CAT_ID }) => NORAD_CAT_ID === STATION);
      return satellite && { satellite, from: new Date(from()), minutes: MINUTES + 30 };
    },
    loader: ({ params, abortSignal }) => calculator.run('ground', params, abortSignal),
  });
  const points = computed(() => (track.hasValue() ? track.value() : []));

  return {
    /** The next trip around the Earth. */
    ahead: computed(() => {
      const now = clock.now().getTime();
      return points().filter(({ time }) => {
        const wait = time.getTime() - now;
        return wait > 0 && wait < MINUTES * 60_000;
      });
    }),
    /** Every second. */
    point: computed(() => groundPointAt(points(), clock.second())),
    /** Twice a minute only, so that it can be read. */
    calmPoint: computed(() => groundPointAt(points(), clock.now())),
  };
}
