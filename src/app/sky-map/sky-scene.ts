import { Illumination, Body } from 'astronomy-engine';
import { Constellation, StarCatalogue } from '../data/stars';
import { LanguageCode } from '../language/language';
import { Messages } from '../language/en';
import { Light, PLANETS, positionOf } from '../sky/bodies';
import { Target, TARGETS } from '../sky/binoculars';
import { cometAt, CometOutlook } from '../sky/comets';
import { Direction, skyAt, toDirection, toVector, Vector } from '../sky/dome';
import { Coordinates, sunAltitude } from '../sky/night';
import { direction, height } from '../sky/words';

/** Fainter than any star of the catalogue. */
export const ALL_STARS = 5;

const DAY = 86_400_000;
/** Of a comet's way ahead. */
const PATH_DAYS = 60;
const PATH_STEP = 3;

export interface SkyObject {
  id: string;
  kind: 'sun' | 'moon' | 'planet' | 'star' | 'constellation' | 'target' | 'comet';
  name: string;
  /** What it is, for someone who has just tapped it. */
  detail: string;
  /** Smaller is brighter. For constellations, how well known they are. */
  magnitude: number;
  color: number;
  at: Vector;
  /** Where it moves among the stars, with the day at some points. */
  path?: { at: Vector; day?: string }[];
}

export interface SkyScene {
  /** Everything with a name, brightest first. */
  objects: SkyObject[];
  /** Stars without a name, only to be drawn. */
  stars: { at: Vector; magnitude: number; color: number }[];
  lines: { constellation: string; points: Vector[] }[];
  /** Degrees, for the brightness of the sky. */
  sun: number;
  /** Magnitude of the faintest stars that twilight does not hide. */
  faintest: number;
}

/** Everything in the sky of a place at one moment, also what is below the horizon. */
export function sceneAt(
  time: Date,
  place: Coordinates,
  { stars, constellations }: StarCatalogue,
  messages: Messages,
  language: LanguageCode,
  comets: CometOutlook[] = [],
): SkyScene {
  const { skyMap: say, bodies } = messages;
  const locate = skyAt(time, place);
  const title = ({ name, slovak }: Constellation) => (language === 'sk' ? slovak : name);
  const titles = new Map(constellations.map((item) => [item.id, title(item)]));

  const near = (['Moon', ...PLANETS] as Light[]).map((body): SkyObject => {
    const { phase_fraction, mag } = Illumination(Body[body], time);
    return {
      id: body,
      kind: body === 'Moon' ? 'moon' : 'planet',
      name: bodies[body],
      detail: body === 'Moon' ? say.moon(Math.round(phase_fraction * 100)) : say.planet,
      magnitude: mag,
      color: 0.6,
      at: toVector(positionOf(body, time, place)),
    };
  });
  const sun: SkyObject = {
    id: 'Sun',
    kind: 'sun',
    name: bodies.Sun,
    detail: say.sun,
    magnitude: -27,
    color: 0,
    at: toVector(positionOf('Sun', time, place)),
  };
  const sunHeight = sunAltitude(time, place);
  const placed = stars.map((star) => ({ ...star, at: locate(...star.position) }));
  const named = placed.flatMap(({ name, constellation, ...star }): SkyObject[] => {
    if (!name) return [];
    const level = star.magnitude < 1 ? 0 : star.magnitude < 2.5 ? 1 : 2;
    const place = titles.get(constellation ?? '');
    return [
      {
        ...star,
        id: name,
        kind: 'star',
        name: name === 'Polaris' ? bodies.Polaris : name,
        detail: [place && say.star(place), say.brightness[level]].filter(Boolean).join(' '),
      },
    ];
  });
  const figures = constellations.map((item): SkyObject => ({
    id: item.id,
    kind: 'constellation',
    name: title(item),
    detail: say.constellation(item),
    magnitude: item.rank,
    color: 0,
    at: locate(...item.label),
  }));
  const targets = (Object.keys(TARGETS) as Target[]).map((id): SkyObject => {
    const [name, detail] = messages.binoculars.things[id];
    const [ra, dec] = TARGETS[id];
    return { id, kind: 'target', name, detail, magnitude: 3, color: 0, at: locate(ra, dec) };
  });
  const visitors = comets.map((outlook): SkyObject => {
    const { magnitude, position } = cometAt(outlook.comet, time);
    const path = Array.from({ length: PATH_DAYS / PATH_STEP + 1 }, (_, index) => {
      const later = new Date(time.getTime() + index * PATH_STEP * DAY);
      return {
        at: locate(...cometAt(outlook.comet, later).position),
        day: index && index % 5 === 0 ? shortDay(later, messages) : undefined,
      };
    });
    return {
      id: outlook.comet.name,
      kind: 'comet',
      name: outlook.comet.name,
      detail: cometText(magnitude, outlook, time, messages),
      magnitude,
      color: 0,
      at: locate(...position),
      path,
    };
  });
  return {
    objects: [sun, ...near, ...named, ...figures, ...targets, ...visitors],
    stars: placed.filter(({ name }) => !name),
    lines: constellations.flatMap(({ id, lines }) =>
      lines.map((line) => ({
        constellation: id,
        points: line.map((position) => locate(...position)),
      })),
    ),
    sun: sunHeight,
    faintest: sunHeight > -12 ? 4.6 - (sunHeight + 12) * 0.4 : ALL_STARS,
  };
}

const shortDay = (time: Date, { locale }: Messages) =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' }).format(
    time,
  );

/** By eye, with binoculars, or only with a telescope, from a dark place. */
const reach = (magnitude: number) => (magnitude < 5.5 ? 0 : magnitude < 9.5 ? 1 : 2);

function cometText(
  magnitude: number,
  { peak, peakMagnitude }: CometOutlook,
  time: Date,
  { skyMap: { comet }, locale }: Messages,
): string {
  const now = comet.now[reach(magnitude)];
  if (peak.getTime() - time.getTime() < 10 * DAY) return now;
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(peak);
  return `${now} ${comet.best(month)} ${comet.then[reach(peakMagnitude)]}`;
}

export const isUp = ({ at }: Pick<SkyObject, 'at'>) => at[2] > 0;

export function whereText({ at }: SkyObject, time: string, messages: Messages): string {
  const { azimuth, altitude }: Direction = toDirection(at);
  return altitude > 0
    ? messages.skyMap.where(time, height(altitude, messages), messages.inThe(direction(azimuth)))
    : messages.skyMap.below(time);
}
