import type { Target } from '../sky/binoculars';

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
    train: (count: number) => `Starlink train of ${count} satellites`,
    hubble: 'Hubble telescope',
    rocket: (name: string) => `Rocket stage ${name}`,
    satellite: (name: string) => `Satellite ${name}`,
  },
  about: {
    station:
      'As big as a football pitch and home to astronauts since 2000. It shines because the Sun still reaches it up there.',
    chineseStation: 'Smaller than the other station, with Chinese astronauts on board.',
    train:
      'They were launched together a few days ago and still fly one behind the other. Soon they will spread out and fade.',
    hubble: 'A telescope as long as a bus. It has photographed distant galaxies since 1990.',
    rocket: 'The empty stage of a rocket that carried a satellite up and stayed there itself.',
  },

  bodies: {
    Moon: 'Moon',
    Mercury: 'Mercury',
    Venus: 'Venus',
    Mars: 'Mars',
    Jupiter: 'Jupiter',
    Saturn: 'Saturn',
    Polaris: 'North Star',
  },
  /** From new moon, in steps of an eighth. */
  moonPhases: [
    'New moon',
    'Waxing crescent',
    'First quarter',
    'Waxing gibbous',
    'Full moon',
    'Waning gibbous',
    'Last quarter',
    'Waning crescent',
  ],
  showing: (from: string, to: string, where: string, highest: string) =>
    `From ${from} to ${to}, highest ${where} at ${highest}.`,
  near: { moon: 'Close to the Moon.', planet: (name: string) => `Close to ${name}.` },
  moon: {
    lit: (phase: string, percent: number) => `${phase}, ${percent}% lit.`,
    rises: (time: string) => `Rises at ${time}.`,
    sets: (time: string) => `Sets at ${time}.`,
    down: 'Not up tonight.',
    bright: 'Its light hides faint stars.',
  },

  timeline: {
    title: 'The night at a glance',
    polarNight: 'The Sun does not rise.',
    sky: 'Sky',
    dark: (sunset: string, sunrise: string, dark: string | null) =>
      `Sunset ${sunset}, ${dark ? `dark from ${dark}, ` : ''}sunrise ${sunrise}.`,
    clouds: {
      unknown: 'No cloud forecast.',
      clear: 'Clear all night.',
      some: 'Some clouds all night.',
      covered: 'Cloudy all night.',
      clearest: (time: string) => `Clearest around ${time}.`,
    },
    highlights: 'Brightest passes',
    noPlanets: 'No planet can be seen tonight.',
  },

  binoculars: {
    title: 'With binoculars or a camera',
    darkest: 'The darkest hours',
    moonless: (from: string, to: string) =>
      `No Sun and no Moon from ${from} to ${to}: best for faint things and photos of the stars.`,
    moonlit: 'The Moon is up during all the dark hours. Faint things are hard to see.',
    milkyWay: (from: string, to: string, where: string) =>
      `The bright centre of the Milky Way is up from ${from} to ${to} ${where}. Go far from the lights of towns.`,
    noMilkyWay: 'The bright centre of the Milky Way is not up in the dark, only its fainter part.',
    jupiter: "Jupiter's moons",
    jupiterDetail: (time: string) =>
      `Binoculars held still show them as tiny dots in a line. This is their order around ${time}:`,
    jupiterMoons: { io: 'Io', europa: 'Europa', ganymede: 'Ganymede', callisto: 'Callisto' },
    hidden: (name: string) => `${name} is too close to Jupiter to be seen.`,
    moon: 'The Moon',
    moonDetail:
      'Look along the line between light and shadow. The low Sun there makes craters and mountains stand out.',
    targets: 'Worth finding',
    best: (time: string, height: string, where: string) => `Best at ${time}, ${height} ${where}.`,
    onMap: 'On the sky map',
    things: {
      pleiades: ['Pleiades', 'A small group of blue stars. The eye sees six, binoculars dozens.'],
      orionNebula: ['Orion Nebula', "A glowing cloud below Orion's belt, where stars are born."],
      andromeda: ['Andromeda Galaxy', 'A soft oval patch. Its light left 2.5 million years ago.'],
      largeCloud: ['Large Magellanic Cloud', 'A small galaxy next to ours, visible by eye.'],
      smallCloud: ['Small Magellanic Cloud', 'A small galaxy next to ours, visible by eye.'],
      carinaNebula: ['Carina Nebula', 'Bigger and brighter than the Orion Nebula.'],
      omegaCentauri: ['Omega Centauri', 'A ball of millions of stars, a round patch of light.'],
      beehive: ['Beehive', 'A swarm of faint stars that fills the view.'],
      lagoon: ['Lagoon Nebula', 'A glowing cloud near the centre of the Milky Way.'],
      hercules: [
        'Hercules Cluster',
        'A ball of hundreds of thousands of stars, a small round patch.',
      ],
      doubleCluster: ['Double Cluster', 'Two groups of stars side by side in one view.'],
    } satisfies Record<Target, [string, string]> as Record<Target, [name: string, detail: string]>,
  },

  skyMap: {
    title: 'Sky map',
    open: 'Open the sky map',
    back: 'Back to tonight',
    label: (where: string, height: string) =>
      `Map of the sky, looking ${where}, ${height}. Arrow keys turn it, plus and minus zoom.`,
    find: 'Find',
    choose: 'Choose something that is up',
    solarSystem: 'Moon and planets',
    constellations: 'Constellations',
    stars: 'Bright stars',
    targets: 'For binoculars',
    time: 'Time',
    now: 'Now',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    phone: 'Follow my phone',
    stopPhone: 'Stop following',
    phoneFailed: 'The phone does not tell where it points.',
    failed: 'The stars could not be loaded.',
    hint: 'Drag to look around. Tap a light to learn what it is.',
    where: (time: string, height: string, where: string) => `At ${time} ${height} ${where}.`,
    below: (time: string) => `Below the horizon at ${time}.`,
    star: (constellation: string) => `Star in the constellation ${constellation}.`,
    brightness: [
      'One of the brightest stars.',
      'Easy to see, also from a town.',
      'Needs a darker place.',
    ],
    planet: 'A planet. It shines steadily, stars twinkle.',
    moon: (percent: number) => `${percent}% of it is lit.`,
    constellation: ({ meaning }: { name: string; meaning?: string }) =>
      meaning ? `Constellation, in English: ${meaning}.` : 'Constellation.',
  },

  weather: {
    title: "The night's weather",
    unknown: 'There is no forecast at the moment.',
    covered: 'Clouds cover the sky all night.',
    open: 'The sky stays mostly open all night.',
    clearest: (from: string, to: string) => `The clearest hours are from ${from} to ${to}.`,
    thin: 'Only thin, high clouds: bright lights shine through them.',
    rain: (percent: number) => `Rain or snow is possible (${percent}%).`,
    fog: 'There may be fog.',
    cold: (degrees: number, wind: number) =>
      `It feels like ${degrees}\u00a0°C at the coldest, with wind up to ${wind}\u00a0km/h.`,
    byHour: 'Hour by hour',
    time: 'Time',
    clouds: 'Clouds',
    layers: (low: number, middle: number, high: number) =>
      `low ${low}%, middle ${middle}%, high ${high}%`,
    legend: 'Cloud bars from bottom to top: low, middle and high. Low clouds hide the most.',
    feelsLike: 'Feels like',
    wind: 'Wind (km/h)',
    rainShort: 'Rain',
  },

  aurora: {
    name: { north: 'Northern lights', south: 'Southern lights' },
    chance: { north: 'Northern lights are possible.', south: 'Southern lights are possible.' },
    low: (from: string, to: string, where: string) =>
      `Possible from ${from} to ${to}, low ${where}. Go somewhere dark.`,
    overhead: (from: string, to: string) => `Possible from ${from} to ${to}, even overhead.`,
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
    planet: {
      Mercury: 'Look for Mercury.',
      Venus: 'Look for Venus.',
      Mars: 'Look for Mars.',
      Jupiter: 'Look for Jupiter.',
      Saturn: 'Look for Saturn.',
    },
    planetsHidden: 'Planets are up, but clouds will probably hide them.',
    station: 'The space station',
    chineseStation: 'The Chinese space station',
    train: 'A Starlink train',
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
    changePlace: 'change place',
    loading: 'Looking up…',
    failed: 'No answer from the sky.',
    failedDetail: 'The satellite data could not be loaded.',
    retry: 'Try again',
    highlights: 'Brightest passes tonight',
    noHighlights: 'No space station can be seen from here tonight.',
    fainter: 'Fainter satellites',
    fainterDetail:
      'Most look like an ordinary star that moves. You need a dark place and a little patience.',
    feelsLike: (degrees: number) => `It will feel like ${degrees}\u00a0°C outside.`,
    updated: (time: string) => `Orbits from ${time}.`,
    offline: 'You are offline. This is the last saved forecast.',
    old: 'They are several days old, so times may be off by minutes.',
    sources: {
      satellites: 'Satellites:',
      weather: 'Clouds and places:',
      asteroids: 'Asteroids:',
      aurora: 'Northern lights:',
    },
  },

  calendar: 'Add to calendar',
  share: { button: 'Share', copied: 'Link copied' },

  sightings: {
    title: 'Your sightings',
    note: 'Kept only in this browser.',
    question: (what: string, time: string) => `${what}, ${time}. Did you see it?`,
    seen: 'I saw it',
    remove: 'Remove',
  },

  nights: {
    title: 'The coming nights',
    note: 'The best space station pass of each night. Times can still shift by a few minutes.',
    none: 'No space station',
    best: 'Best chance',
  },

  events: {
    title: 'Worth waiting for',
    note: 'What this place will see in the coming weeks, and eclipses up to a year ahead.',
    solar: (total: boolean): string => (total ? 'Total solar eclipse' : 'Partial solar eclipse'),
    solarDetail: (percent: number, time: string) =>
      `The Moon covers ${percent}% of the Sun at ${time}. Never look at the Sun without eclipse glasses.`,
    lunar: (total: boolean): string => (total ? 'Total lunar eclipse' : 'Partial lunar eclipse'),
    lunarDetail: (time: string) =>
      `The Moon passes through the Earth's shadow, deepest at ${time}.`,
    showers: {
      quadrantids: 'Quadrantids',
      lyrids: 'Lyrids',
      etaAquariids: 'Eta Aquariids',
      deltaAquariids: 'Delta Aquariids',
      perseids: 'Perseids',
      orionids: 'Orionids',
      leonids: 'Leonids',
      geminids: 'Geminids',
      ursids: 'Ursids',
    },
    showerDetail: (rate: number, time: string) =>
      `Meteor shower, up to ${rate} an hour from a very dark place. Best around ${time}.`,
    moonlight: 'Moonlight will hide many of them.',
    pair: (a: string, b: string) => `${a} and ${b}`,
    pairDetail: (where: string, time: string) => `Side by side ${where}, best around ${time}.`,
  },

  live: {
    startsIn: (time: string) => `Starts in ${time}`,
    now: (where: string, height: string) => `Passing now, ${height} ${where}`,
    over: 'Gone',
  },

  finder: {
    start: 'Find it with your phone',
    stop: 'Stop',
    hint: 'Hold the phone up as if you were taking a photo.',
    left: 'Turn left',
    right: 'Turn right',
    up: 'Higher',
    down: 'Lower',
    there: 'Right there',
    failed: 'This phone does not tell where it points.',
  },

  map: {
    title: 'The space station right now',
    detail: (distance: string, height: string) =>
      `${distance} km away from you and ${height} km above the ground. It flies around the Earth in about an hour and a half.`,
    station: 'Space station and its path',
    you: 'You',
  },

  asteroids: {
    title: 'Asteroids passing by',
    note: 'The closest of this week. All of them miss the Earth and are far too faint for the eye.',
    distance: (times: string) =>
      times === '1' ? 'As far as the Moon' : `${times} times as far as the Moon`,
    size: (from: string, to: string) => `Between ${from} and ${to} m across`,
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
    title: 'Vesper: what to see in the sky tonight',
    heading: 'Where will you look up?',
    intro: 'Vesper tells you when the space station and other satellites cross your sky.',
    label: 'Town or city',
    found: (count: number) => (count === 1 ? '1 place found' : `${count} places found`),
    notFound: 'No place with this name. Check the spelling or try a larger town.',
    searchFailed: 'The search does not answer. Try again in a moment.',
    recent: 'Recent places',
    remove: (name: string) => `Remove ${name}`,
    locate: 'Use my location',
    locating: 'Finding you…',
    locationFailed: 'Your location is not available. Search for a town instead.',
  },
};

function later(minutes: number): string {
  return minutes === 1 ? 'a minute later' : `${minutes} minutes later`;
}

/** Every language has the same texts, or the build fails. */
export type Messages = typeof EN;
