import { Horizon, Observer } from 'astronomy-engine';
import { Light, PLANETS, positionOf } from './bodies';
import { Coordinates } from './night';

/** Bright stars: right ascension in hours, declination in degrees (J2000), brightness. */
const STARS: [name: string, ra: number, dec: number, magnitude: number][] = [
  ['Sirius', 6.7525, -16.716, -1.5],
  ['Canopus', 6.3992, -52.696, -0.7],
  ['Rigil Kentaurus', 14.6601, -60.834, -0.3],
  ['Arcturus', 14.261, 19.182, 0],
  ['Vega', 18.6156, 38.784, 0],
  ['Capella', 5.2782, 45.998, 0.1],
  ['Rigel', 5.2423, -8.202, 0.1],
  ['Procyon', 7.655, 5.225, 0.3],
  ['Betelgeuse', 5.9195, 7.407, 0.5],
  ['Achernar', 1.6286, -57.237, 0.5],
  ['Altair', 19.8464, 8.868, 0.8],
  ['Acrux', 12.4433, -63.099, 0.8],
  ['Aldebaran', 4.5987, 16.509, 0.9],
  ['Antares', 16.4901, -26.432, 1],
  ['Spica', 13.4199, -11.161, 1],
  ['Pollux', 7.7553, 28.026, 1.1],
  ['Fomalhaut', 22.9608, -29.622, 1.2],
  ['Deneb', 20.6905, 45.28, 1.3],
  ['Regulus', 10.1395, 11.967, 1.4],
  ['Castor', 7.5767, 31.888, 1.6],
  ['Bellatrix', 5.4189, 6.35, 1.6],
  ['Alnilam', 5.6036, -1.202, 1.7],
  ['Alnitak', 5.6793, -1.943, 1.7],
  ['Mintaka', 5.5334, -0.299, 2.2],
  ['Saiph', 5.7959, -9.67, 2.1],
  ['Dubhe', 11.0621, 61.751, 1.8],
  ['Merak', 11.0307, 56.382, 2.4],
  ['Phecda', 11.8972, 53.695, 2.4],
  ['Megrez', 12.2571, 57.033, 3.3],
  ['Alioth', 12.9005, 55.96, 1.8],
  ['Mizar', 13.3988, 54.925, 2.2],
  ['Alkaid', 13.7923, 49.313, 1.9],
  ['Polaris', 2.5303, 89.264, 2],
];

export interface SkyLight {
  name: string;
  kind: 'star' | 'planet' | 'moon';
  azimuth: number;
  altitude: number;
  magnitude: number;
}

/** What stands in the sky at one moment, for orientation: Moon, planets and bright stars. */
export function lightsAt(time: Date, place: Coordinates): SkyLight[] {
  const observer = new Observer(place.latitude, place.longitude, 0);
  const near: SkyLight[] = (['Moon', ...PLANETS] as Light[]).map((name) => {
    const { azimuth, altitude } = positionOf(name, time, place);
    const kind = name === 'Moon' ? 'moon' : 'planet';
    return { name, kind, azimuth, altitude, magnitude: kind === 'moon' ? -12 : -1 };
  });
  // The stars have moved by about a third of a degree since 2000, which the chart cannot show.
  const stars: SkyLight[] = STARS.map(([name, ra, dec, magnitude]) => {
    const { azimuth, altitude } = Horizon(time, observer, ra, dec);
    return { name, kind: 'star', azimuth, altitude, magnitude };
  });
  return [...near, ...stars].filter(({ altitude }) => altitude > 3);
}
