export interface SkyPoint {
  time: Date;
  /** Degrees clockwise from north. */
  azimuth: number;
  /** Degrees above the horizon. */
  altitude: number;
}

/** The part of a satellite's flight that can be seen from the place. */
export interface Pass {
  id: string;
  /** Number in the satellite catalogue. */
  satellite: number;
  /** Name in the satellite catalogue. */
  name: string;
  /** Number of satellites in a chain that passes together. */
  train?: number;
  start: SkyPoint;
  highest: SkyPoint;
  end: SkyPoint;
  track: SkyPoint[];
  /** Height of the Sun in degrees, always negative during a pass. */
  sunAltitude: number;
}

export interface PassForecast extends Pass {
  /** Percent of the sky covered, null when there is no forecast. */
  cloudCover: number | null;
}

/** A link keeps working although newer orbits move the start of its pass by a few minutes. */
export function isSamePass(a: string, b: string): boolean {
  const [[satellite, minute], [other, otherMinute]] = [a.split('-'), b.split('-')];
  return satellite === other && Math.abs(Number(minute) - Number(otherMinute)) <= 10;
}

/** Passes end 10 degrees above the horizon. Higher up it is the Earth's shadow that ends them. */
const SHADOW_FROM = 12;

export const leavesShadow = ({ start }: Pass) => start.altitude > SHADOW_FROM;
export const entersShadow = ({ end }: Pass) => end.altitude > SHADOW_FROM;
