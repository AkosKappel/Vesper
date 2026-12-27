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
  name: string;
  start: SkyPoint;
  highest: SkyPoint;
  end: SkyPoint;
  track: SkyPoint[];
  /** The satellite enters the Earth's shadow before it reaches the horizon. */
  fades: boolean;
  /** Percent of the sky covered, null when there is no forecast. */
  cloudCover: number | null;
  /** Height of the Sun in degrees, always negative during a pass. */
  sunAltitude: number;
}
