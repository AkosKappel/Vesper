import { httpResource } from '@angular/common/http';

/** Right ascension and declination in degrees, for the year 2000. */
export type Position = [ra: number, dec: number];

export interface Star {
  position: Position;
  /** Smaller is brighter. The eye reaches about 6, this list 4.6. */
  magnitude: number;
  /** Colour index: below 0 blue, above 1 orange. */
  color: number;
  name?: string;
  constellation?: string;
}

export interface Constellation {
  id: string;
  /** Latin name. */
  name: string;
  /** In English, when it differs from the Latin name. */
  meaning?: string;
  slovak: string;
  /** 1 for the best known to 3 for the faintest. */
  rank: number;
  label: Position;
  lines: Position[][];
}

export interface StarCatalogue {
  stars: Star[];
  constellations: Constellation[];
}

type Row = [
  ra: number,
  dec: number,
  magnitude: number,
  color: number,
  name?: string,
  constellation?: string,
];

/** A file of this app, made from the catalogue of d3-celestial. */
export function starResource() {
  return httpResource<StarCatalogue>(() => '/stars.json', {
    parse: (answer) => {
      const { stars, constellations } = answer as {
        stars: Row[];
        constellations: Constellation[];
      };
      return {
        constellations,
        stars: stars.map(([ra, dec, magnitude, color, name, constellation]) => ({
          position: [ra, dec],
          magnitude,
          color,
          name,
          constellation,
        })),
      };
    },
  });
}
