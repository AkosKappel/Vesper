const DIRECTIONS = [
  'north',
  'north-east',
  'east',
  'south-east',
  'south',
  'south-west',
  'west',
  'north-west',
];

/** Directions are counted clockwise from north, heights from low to overhead. */
export const EN = {
  locale: 'en-GB',
  compass: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
  heights: ['low', 'halfway up', 'high', 'almost overhead'],
  towards: (direction: number) => DIRECTIONS[direction],
  inThe: (direction: number) => `in the ${DIRECTIONS[direction]}`,
  clouds: {
    unknown: 'Clouds unknown',
    clear: 'Clear sky',
    some: 'Some clouds',
    covered: 'Probably hidden',
  },

  names: {
    station: 'Space station',
    chineseStation: 'Chinese space station',
    hubble: 'Hubble telescope',
    rocket: (name: string) => `Rocket stage ${name}`,
    satellite: (name: string) => `Satellite ${name}`,
  },

  instruction: {
    look: (towards: string, time: string) => `Look ${towards} at ${time}.`,
    lookIntoShadow: (towards: string, height: string, time: string) =>
      `Look ${towards}, ${height}, at ${time}. It lights up there as it leaves the Earth's shadow.`,
    staysLow: (where: string) => `It stays low ${where}.`,
    climbs: (height: string, where: string) => `It climbs ${height} ${where}.`,
    sinks: (where: string, minutes: number) => `It sinks ${where}, ${later(minutes)}.`,
    fades: (where: string, minutes: number) =>
      `It fades into the Earth's shadow ${where}, ${later(minutes)}.`,
  },

  verdict: {
    noNight: 'The Sun stays up.',
    nextNight: (day: string) => `There is no night here until ${day}.`,
    nextNightUnknown: 'There is no night here for a long time.',
    tooBright: 'Too bright tonight.',
    tooBrightDetail: 'The Sun stays so close to the horizon that satellites cannot be seen.',
    nothingMore: 'Nothing more tonight.',
    nothingMoreDetail: (sunrise: string) =>
      `The Sun rises at ${sunrise}. Come back in the evening.`,
    stayIn: 'Stay in tonight.',
    now: 'Look up now.',
    goAt: (time: string) => `Step outside at ${time}.`,
    station: 'The space station',
    chineseStation: 'The Chinese space station',
    fainter: 'A fainter satellite',
    hidden: (what: string, time: string) =>
      `${what} passes at ${time}, but clouds will probably hide it.`,
    passes: (what: string, height: string, where: string) => `${what} passes ${height} ${where}.`,
    sky: {
      unknown: 'There is no cloud forecast at the moment.',
      clear: 'The sky should be clear.',
      some: 'Some clouds may get in the way.',
    },
  },

  tonight: {
    title: 'Tonight | Vesper',
    inPlace: (name: string) => `in ${name}`,
    here: 'where you are',
    changePlace: (name: string | null) => `Change the place, now ${name ?? 'your location'}`,
    loading: 'Looking up…',
    failed: 'No answer from the sky.',
    failedDetail: 'The satellite data could not be loaded.',
    retry: 'Try again',
    stations: 'Space stations tonight',
    noStations: 'None can be seen from here tonight.',
    fainter: 'Fainter satellites',
    fainterDetail:
      'Most look like an ordinary star that moves. You need a dark place and a little patience.',
    updated: (time: string) => `Orbits from ${time}.`,
    old: 'They are several days old, so times may be off by minutes.',
    sources: { satellites: 'Satellites:', weather: 'Clouds and places:' },
  },

  chart: {
    halfway: 'halfway up',
    appears: 'appears',
    lightsUp: 'lights up',
    highest: 'highest',
    gone: 'gone',
    fades: 'fades',
  },

  place: {
    title: 'Choose a place | Vesper',
    heading: 'Where will you look up?',
    intro: 'Vesper tells you when the space station and other satellites cross your sky.',
    label: 'Town or city',
    found: (count: number) => (count === 1 ? '1 place found' : `${count} places found`),
    notFound: 'No place with this name. Check the spelling or try a larger town.',
    searchFailed: 'The search does not answer. Try again in a moment.',
    locate: 'Use my location',
    locating: 'Finding you…',
    locationFailed: 'Your location is not available. Search for a town instead.',
  },

  nightVision: 'Night vision',
};

function later(minutes: number): string {
  return minutes === 1 ? 'a minute later' : `${minutes} minutes later`;
}

/** Every language has the same texts, or the build fails. */
export type Messages = typeof EN;
