import { Coordinates, Span } from './night';

/** The Earth's magnetic north pole, as if the Earth were a bar magnet. */
const POLE = { latitude: 80.8, longitude: -72.8 };
/** From this far away the lights still stand above the horizon. */
const REACH = 4;

/** Strength of the magnetic field's disturbance, from 0 to 9. */
export interface KpSpan extends Span {
  kp: number;
}

export interface Aurora extends Span {
  /** Nearly overhead, or low above the horizon towards the pole. */
  overhead: boolean;
  southern: boolean;
}

/**
 * When polar lights are possible in the dark. The latitude they reach follows the table of the
 * American weather service: 66.5 degrees on a calm night, about 2 degrees less for each step.
 */
export function auroraDuring(dark: Span, place: Coordinates, forecast: KpSpan[]): Aurora | null {
  const latitude = magneticLatitude(place);
  const distance = (kp: number) => 66.5 - 2.05 * kp - Math.abs(latitude);
  const hours = forecast.filter(
    ({ start, end, kp }) => start < dark.end && end > dark.start && distance(kp) <= REACH,
  );
  if (!hours.length) return null;
  return {
    start: new Date(Math.max(dark.start.getTime(), hours[0].start.getTime())),
    end: new Date(Math.min(dark.end.getTime(), hours[hours.length - 1].end.getTime())),
    overhead: hours.some(({ kp }) => distance(kp) <= 0),
    southern: latitude < 0,
  };
}

function magneticLatitude({ latitude, longitude }: Coordinates): number {
  const radians = Math.PI / 180;
  const [here, pole] = [latitude * radians, POLE.latitude * radians];
  const turn = (longitude - POLE.longitude) * radians;
  const sine = Math.sin(here) * Math.sin(pole) + Math.cos(here) * Math.cos(pole) * Math.cos(turn);
  return Math.asin(sine) / radians;
}
