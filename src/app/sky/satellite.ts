/** Orbit of one satellite in the field names of the OMM standard, which satellite.js reads. */
export interface Satellite {
  OBJECT_NAME: string;
  OBJECT_ID: string;
  EPOCH: string;
  MEAN_MOTION: number;
  ECCENTRICITY: number;
  INCLINATION: number;
  RA_OF_ASC_NODE: number;
  ARG_OF_PERICENTER: number;
  MEAN_ANOMALY: number;
  NORAD_CAT_ID: number;
  BSTAR: number;
  MEAN_MOTION_DOT: number;
  MEAN_MOTION_DDOT: number;
  /** Number of satellites when this one stands for a chain of them. */
  TRAIN?: number;
}

export interface SatelliteData {
  /** When the orbits were downloaded. */
  updated: string;
  satellites: Satellite[];
}
