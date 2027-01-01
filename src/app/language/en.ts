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
    Sun: 'Sun',
    Earth: 'Earth',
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

  layout: {
    skip: 'Skip to content',
    navigation: 'Main',
    tonight: 'Tonight',
    sky: 'Sky map',
    moon: 'Moon and Sun',
    explore: 'Globes',
    about: 'About',
    short: { tonight: 'Tonight', sky: 'Map', moon: 'Moon', explore: 'Globes', about: 'About' },
    choosePlace: 'Choose a place',
    changePlace: 'change place',
    tagline: 'Tells you when it is worth looking up, and where.',
    pages: 'Pages',
    data: 'Data from',
    author: 'Made by',
    source: 'Source code',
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

  moonPage: {
    title: 'Moon and Sun',
    now: 'Tonight',
    lit: (percent: number) => `${percent}% of the side we see is lit.`,
    phases: [
      'It stands close to the Sun and cannot be seen. The best nights for faint stars.',
      'It can be seen in the evening after sunset.',
      'It stands high at sunset and goes down around midnight.',
      'It is up for most of the evening and night.',
      'It rises at sunset and shines all night.',
      'It rises in the evening and shines until morning.',
      'It rises around midnight and is still up in the morning.',
      'It can be seen in the morning before sunrise.',
    ],
    rises: 'Rises',
    sets: 'Sets',
    highest: 'Highest',
    down: 'stays below the horizon',
    distance: 'Distance',
    close: 'closer than usual',
    far: 'farther than usual',
    never: 'not on this day',
    guide: {
      title: 'Places on the Moon',
      hint: 'Tap a dot to learn what you see. The Moon is drawn as it hangs in your sky.',
      best: 'Stand out through binoculars, in low light:',
      light: {
        dark: 'It lies in the dark at this time.',
        low: 'The Sun is low there and shadows are long: this is when it looks best.',
        high: 'The Sun is high there now.',
      },
      globe: 'Turn the Moon yourself',
    },
    month: 'The next 30 days',
    monthHint: 'Choose a day to see how the Moon will look.',
    next: 'Next phases',
    sun: 'The Sun today',
    length: (hours: number, minutes: number) => `${hours} h ${minutes} min of daylight`,
    change: (minutes: number): string => {
      if (!minutes) return 'About as long as yesterday.';
      const count = Math.abs(minutes);
      const amount = count === 1 ? '1 minute' : `${count} minutes`;
      return `${amount} ${minutes > 0 ? 'longer' : 'shorter'} than yesterday.`;
    },
    polarNight: 'The Sun does not rise today.',
    polarDay: 'The Sun does not set today.',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    noon: 'Highest',
    golden: 'Golden hour, warm light for photos',
    blue: 'Blue hour, before sunrise and after sunset',
    none: 'not today',
    seasons: {
      march: 'March equinox, day and night are equal',
      june: 'June solstice, longest day in the north',
      september: 'September equinox, day and night are equal',
      december: 'December solstice, shortest day in the north',
    },
  },

  sunActivity: {
    alt: 'The disc of the Sun, photographed today',
    caption:
      "The Sun in the last hours, seen by NASA's SDO satellite. Never look at the Sun itself.",
    groups: 'Sunspots today',
    /** `earths`: how many times the Earth would fit into it, rounded. */
    group: (region: number, spots: number, earths: number) =>
      `Group ${region}: ${spots === 1 ? '1 spot' : `${spots} spots`}, ${earths < 1 ? 'smaller than' : earths === 1 ? 'about as large as' : `about ${earths} times as large as`} the Earth`,
    strongest: (name: string, level: number) =>
      `Strongest flare of the last seven days: ${name}, ${['a quiet week', 'nothing unusual', 'a strong one'][level]}.`,
    warning: 'Strong flare on the Sun',
    detail: (name: string, time: string) =>
      `The Sun flared up with strength ${name} on ${time}. If it threw a cloud of particles our way, polar lights can reach farther than usual one to three days later.`,
    open: 'See the Sun today',
  },

  explore: {
    title: 'Globes of the Moon, Mars and the Earth',
    planets: 'Planets',
    label: (world: string) =>
      `Globe: ${world}. Arrow keys turn it, plus and minus change the size. The list below leads to every place.`,
    worlds: 'World',
    loading: 'Loading the surface…',
    failed: 'This globe cannot be shown on your device. The list still tells about every place.',
    hints: {
      Moon: 'Drag to turn the Moon. In the sky you always see the same side: here is the other one too. The landings have photos.',
      Mars: 'Drag to turn Mars. In the sky it is only a reddish dot, even in a good telescope a small disc. The landings have photos.',
      Earth: 'The Earth right now, day and night.',
    },
    layers: 'What to show',
    layerNames: {
      places: 'Places worth knowing',
      cities: 'City lights',
      polarLights: 'Polar lights',
      path: 'Flight path',
      shadow: 'Shadow of the Earth',
    },
    layerHints: {
      cities: 'The dots of light are towns.',
      polarLights: 'Polar lights glow green.',
      path: 'The line is the next flight of the space station, blue in the shadow of the Earth.',
    },
    needsSun: 'Lights and shadow appear when sunlight is on.',
    find: 'Find a place',
    nothing: 'No place with this name.',
    across: (size: string) => `${size} km across`,
    sunlight: 'Sunlight',
    sunlightHint: 'Light it as the Sun does right now',
    inTheSky: 'In the sky',
    home: 'Your sky starts here.',
    station: 'The space station right now. It flies around the Earth in about an hour and a half.',
    moving: 'Right now',
    passes: 'Tonight in your sky',
    passAbout: {
      high: (time: string, height: string) =>
        `At ${time} it flies ${height} km up. It is night at your place, but the Sun reaches it up there.`,
      lightsUp: (time: string) => `It leaves the shadow of the Earth at ${time} and lights up.`,
      fades: (time: string) => `At ${time} it dives into the shadow of the Earth and fades.`,
      stays: 'It stays in sunlight for the whole pass.',
    },
    photos: {
      title: 'Photos',
      open: (caption: string) => `Open the photo: ${caption}`,
      close: 'Close',
      previous: 'Previous photo',
      next: 'Next photo',
      count: (index: number, count: number) => `${index} of ${count}`,
      landed: (date: string) => `Landed on ${date}`,
      hours: (hours: number) => `${hours} hours on the Moon`,
      lastSignal: (month: string) => `last signal in ${month}`,
      working: 'still at work',
    },
    onGlobe: 'On the globe',
    kinds: {
      plain: 'Plains and ice',
      crater: 'Craters',
      height: 'Mountains and volcanoes',
      valley: 'Valleys',
      landing: 'Landings',
      launch: 'Spaceports',
      observatory: 'Observatories',
      darkness: 'Dark skies',
    },
  },

  planets: {
    title: 'The solar system from above',
    hint: 'The planets seen from above the north pole of the Sun. Distances are drawn closer than they are, or Saturn would not fit. Choose a planet to learn when to look for it.',
    choose: 'Planet',
    date: 'Day',
    today: 'Today',
    play: 'Let time run',
    pause: 'Stop time',
    distance: (km: string, minutes: string) =>
      `${km} million km away: you see it as it was ${minutes} minutes ago.`,
    seen: {
      hidden: 'From here it stands close to the Sun and cannot be seen.',
      morning: 'Look for it in the morning, before sunrise.',
      evening: 'Look for it in the evening, after sunset.',
      allNight: 'It is opposite the Sun: up all night, close and bright.',
    },
    best: {
      inner: (day: string) => `Next time farthest from the Sun in the sky: ${day}.`,
      outer: (day: string) => `Next time closest and brightest: around ${day}.`,
    },
  },

  aboutPage: {
    heading: 'Most clear evenings have something worth seeing.',
    intro:
      'Vesper answers one question: is it worth going outside tonight, when, and where do I look? No telescope and no knowledge of astronomy needed.',
    start: 'See tonight',
    how: 'How it works',
    steps: [
      {
        title: 'You choose a place',
        text: 'The sky looks different from every town. Vesper works anywhere on Earth.',
      },
      {
        title: 'Your browser calculates the sky',
        text: 'It follows about 150 satellites, the Moon and the planets, and finds out which are lit by the Sun while it is dark where you are.',
      },
      {
        title: 'The forecast has the last word',
        text: 'A bright pass behind clouds is no reason to go out, and Vesper says so.',
      },
    ],
    data: 'Where the data comes from',
    sources: [
      'Orbits of satellites, several times a day.',
      'Weather forecast and the search for places.',
      'Asteroids, comets, pictures of planets, the surfaces of the globes, and the Sun of today.',
      'Polar lights, sunspots and flares of the Sun.',
      'Stars and the lines of the constellations.',
      'The map of the world.',
      'Names and positions of places on the Moon and Mars.',
    ],
    privacy: 'Your place stays with you',
    privacyText:
      'There is no account, no cookies and no tracking. Your places and sightings are kept in your browser. Only rounded coordinates go to the weather service.',
    limits: 'How exact it is',
    limitsText:
      'Times of tonight are right to within seconds, checked against calculations by NASA. Further ahead they can shift by minutes, because space stations change their orbit. Clouds are a forecast, and forecasts can be wrong.',
    author: 'Who made it',
    authorText: 'Ákos Kappel, a software engineer from Slovakia. The source code is open.',
    code: 'Source code',
  },

  skyMap: {
    title: 'Sky map',
    open: 'Open the sky map',
    teaser: 'Every star, planet and constellation above you, at any time of the night.',
    label: (where: string, height: string) =>
      `Map of the sky, looking ${where}, ${height}. Arrow keys turn it, plus and minus zoom.`,
    find: 'Find',
    choose: 'Search stars and planets',
    nothing: 'Nothing with this name is up at this time.',
    solarSystem: 'Sun, Moon and planets',
    constellations: 'Constellations',
    stars: 'Bright stars',
    targets: 'For binoculars',
    comets: 'Comets',
    comet: {
      now: [
        'A comet, visible by eye from a dark place.',
        'A comet for binoculars and a dark place.',
        'A comet. It is too faint now, even for binoculars.',
      ],
      best: (month: string) => `It should be brightest in ${month},`,
      then: [
        'perhaps visible by eye.',
        'perhaps bright enough for binoculars.',
        'but only telescopes will show it.',
      ],
    },
    time: 'Time',
    now: 'Now',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    day: 'Another day',
    dayTitle: 'The sky of any day',
    dayHint: 'Your birthday, a wedding, or a night you are planning.',
    date: 'Date',
    hour: 'Hour and minute',
    tonight: 'Back to tonight',
    daylight: 'By day the Sun hides the stars. This is what stood behind the blue sky.',
    share: (place: string, day: string, time: string) =>
      `The sky ${place && `over ${place} `}on ${day} at ${time}.`,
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
    sun: 'Our star. Never look at it without protection.',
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
    here: 'Your location',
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
  },

  calendar: {
    button: 'Add to calendar',
    where: 'Which calendar?',
    file: 'Apple and others (file)',
  },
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
    solarDetail: (percent: number, time: string) =>
      `The Moon covers ${percent}% of the Sun at ${time}. Never look at the Sun without eclipse glasses.`,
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

  crossings: {
    title: 'Space station in front of the Moon and Sun',
    teaser: 'It takes about a second. See when and where it happens near you.',
    open: 'When it crosses the Moon or Sun',
    loading: 'Looking for crossings…',
    failed: 'The orbit of the space station cannot be loaded right now. Try again later.',
    none: 'No crossing within 150 km of here in the next two weeks. Later ones cannot be known yet, so look again in a few days.',
    names: { Sun: 'In front of the Sun', Moon: 'In front of the Moon' },
    caption:
      'As through a telescope at the best spot, many moments in one picture. The station is drawn three times larger than it looks.',
    from: {
      seen: (seconds: string) => `From your place it can be seen too, for ${seconds} seconds.`,
      missed: (way: string) =>
        `From your place it passes beside it. Only a strip a few kilometres wide sees the crossing, and its middle is ${way} of you.`,
    },
    look: {
      Sun: 'A small dark shape flies across the Sun.',
      day: 'The sky is still bright, so the station is only a small pale shape in front of the Moon.',
      lit: 'The station comes as a bright star and flies across the Moon.',
      dark: 'The station is in the shadow of the Earth. Only a small dark shape flies across the bright part of the Moon.',
    },
    time: 'Exact time',
    lasts: 'Lasts',
    seconds: (seconds: string) => `${seconds} seconds`,
    spot: 'Best spot',
    where: 'Look there',
    near: 'Known well by now: the time to a few seconds and the spot to a kilometre or two. Start filming a minute earlier.',
    far: 'Still uncertain: the time can shift by a minute and the spot by 20 kilometres. Look here again the day before.',
    tools:
      'You need a telescope or a long lens, and a video catches it better than a photo. For the eye the station is too small in front of the Moon.',
    safety:
      'Never look or point a camera at the Sun without a solar filter in front of the lens. You need a telescope or a long lens, and a video catches it better than a photo.',
    map: 'Show the spot on a map',
    coming: 'The next two weeks',
    note: 'All crossings with a spot within 150 km.',
    away: (way: string) => `Best spot ${way}`,
    here: 'Can be seen from your place',
  },

  light: {
    title: 'What was that light?',
    teaser: 'You saw something in the sky and wonder what it was? Find out.',
    intro: 'Tell what you saw in the last two days. Leave open what you do not remember.',
    motion: 'What did it do?',
    motions: {
      glided: 'Glided steadily across the sky',
      row: 'Several lights in a row, one behind the other',
      still: 'Stood still, or nearly',
      blinked: 'Blinked or had coloured lights',
      flashed: 'Shot past in a second or two',
    },
    when: 'When',
    wrongTime: 'Choose a time in the last two days. Vesper keeps no orbits for older ones.',
    where: 'Where you saw it',
    height: 'How high',
    heading: 'Where it flew',
    unknown: 'not sure',
    phone: 'Point your phone there',
    keep: 'It was there',
    answer: 'The answer',
    waiting: 'Choose what it did, and the answer appears here.',
    loading: 'Looking at what flew by…',
    failed: 'The orbits cannot be loaded right now. Try again later.',
    likely: 'Most likely',
    possible: 'Perhaps',
    others: 'Also in the sky then',
    flew: (start: string, from: string, end: string, to: string) =>
      from === to ? `From ${start} to ${end} ${to}.` : `From ${start} ${from} to ${end} ${to}.`,
    highest: (time: string, height: string, where: string) =>
      `Highest at ${time}, ${height} ${where}.`,
    planet: 'A planet. It shines calmly and barely moves, so it was still there minutes later.',
    star: 'A bright star. Low above the horizon stars twinkle strongly and can flash in colours.',
    unmatched: {
      glided: {
        title: 'A plane or a fainter satellite',
        text: 'None of the brightest satellites flew there at that time. Vesper follows about 150 of them, and thousands of fainter ones can shine up for a moment. A plane far away can look the same until it turns.',
      },
      row: {
        title: 'No train that we know of',
        text: 'No fresh Starlink train flew by at that time. Planes on the same route or flying lanterns can look like one.',
      },
      still: {
        title: 'Not a planet or a bright star',
        text: 'None of them stood there at that time. A plane that flies towards you seems to stand still for minutes. A drone or a light on a hill can look like a star too.',
      },
      bright: {
        title: 'Hardly a satellite',
        text: 'The sky was still too bright to see one. Planes and balloons shine in the light of the Sun, above all when it is low.',
      },
    },
    blinked: {
      title: 'A plane',
      text: 'Satellites have no lamps and shine steadily. Red, green and regular flashes belong to planes, helicopters and drones. Without colours and with seconds between the flashes, it may have been an old rocket stage that tumbles.',
    },
    flashed: {
      title: 'A shooting star',
      text: 'A grain of dust that burned up about 100 km above you. On a clear, dark night a few can be seen every hour. If it took much longer and broke into pieces, it was probably space junk falling down.',
    },
  },

  eclipses: {
    title: 'Eclipses',
    teaser: 'See how the next ones will look from your place, minute by minute.',
    open: 'See how it will look',
    names: {
      Sun: {
        total: 'Total solar eclipse',
        ring: 'Ring-shaped solar eclipse',
        partial: 'Partial solar eclipse',
      },
      Moon: {
        total: 'Total lunar eclipse',
        ring: 'Lunar eclipse',
        partial: 'Partial lunar eclipse',
      },
    },
    caption: {
      Sun: 'Drawn as through eclipse glasses, turned as it hangs in your sky.',
      total: 'Drawn as without glasses, only while the Sun is covered completely.',
      Moon: 'Turned as it hangs in your sky. How red it becomes depends on the air around the Earth.',
    },
    part: {
      Sun: (percent: number) =>
        `The Moon covers ${percent < 1 ? 'less than 1' : percent}% of the Sun.`,
      Moon: (percent: number) =>
        `The Earth's shadow covers ${percent < 1 ? 'less than 1' : percent}% of the Moon.`,
    },
    full: {
      Sun: {
        total: 'The Moon covers the whole Sun. It is dark, and the corona shines around the Moon.',
        ring: 'The Moon is too far away to cover the Sun, and a ring of light stays around it.',
      },
      Moon: {
        total: 'The whole Moon is in the shadow and glows red.',
        ring: '',
      },
    },
    stands: {
      Sun: (height: string, where: string) => `The Sun stands ${height} ${where}.`,
      Moon: (height: string, where: string) => `The Moon stands ${height} ${where}.`,
    },
    covered: (percent: number) => `${percent}% covered`,
    begins: 'Begins',
    deepest: 'Deepest',
    ends: 'Ends',
    rises: { Sun: 'Rises already eclipsed', Moon: 'Rises already eclipsed' },
    sets: { Sun: 'Sets before the end', Moon: 'Sets before the end' },
    whole: { total: 'Covered completely', ring: 'Ring of light', partial: '' },
    glasses: 'Look at the Sun only through eclipse glasses, from the beginning to the end.',
    glassesTotal:
      'Look at the Sun only through eclipse glasses. Only while it is covered completely is it safe without them.',
    safe: 'A lunar eclipse is safe to watch without any protection. Binoculars bring out its colours.',
    time: 'Time',
    coming: 'The next five years',
    note: 'Eclipses that can be seen from this place, if the sky is clear.',
    loading: 'Looking for eclipses…',
    failed: 'The eclipses could not be calculated. Try to load the page again.',
    none: 'No eclipse can be seen from this place in the next five years.',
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
    speed: (speed: string) => `${speed} km a second`,
    all: 'All asteroids nearby',
    page: {
      title: 'Asteroids near the Earth',
      intro:
        'Everything known that comes within 20 times the distance of the Moon. None is a danger, and nearly all are far too faint for the eye.',
      when: 'When',
      coming: 'Coming',
      past: 'Already past',
      sort: 'Order',
      sorts: { date: 'By date', closest: 'Closest', largest: 'Largest', fastest: 'Fastest' },
      size: 'Size',
      anySize: 'Any size',
      atLeast: (metres: number) => `From ${metres} m`,
      within: 'Distance',
      anyDistance: 'Up to 20 Moon distances',
      closerThan: (moons: number) =>
        moons === 1 ? 'Closer than the Moon' : `Up to ${moons} Moon distances`,
      count: (count: number) => (count === 1 ? '1 asteroid' : `${count} asteroids`),
      chart: 'How close they come',
      chartNote:
        'Each dot is an asteroid, larger ones are drawn larger, but not to scale. Tap one to compare it.',
      moon: 'Moon',
      moons: (count: number) => `${count}×`,
      list: 'One by one',
      more: 'Show more',
      none: 'No asteroid fits. Choose a smaller size or a greater distance.',
      loading: 'Asking for asteroids…',
      failed: 'NASA does not answer right now. Try again later.',
      again: 'Try again',
      compared: {
        bus: 'Beside a bus 12 m long',
        pitch: 'Beside a football pitch 105 m long',
        tower: 'Beside the Eiffel Tower, 330 m high',
      },
      estimate:
        'The size is estimated from its brightness: the bright part is the least it can have, the pale one the most.',
      facts: { date: 'Closest on', distance: 'Distance', size: 'Size', speed: 'Speed' },
      details: 'Its orbit at NASA',
      why: 'Most small asteroids are found only days before they pass, so the list of past ones is longer. The date of a new one can still shift.',
    },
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
    cities: 'Or start from a city',
    citiesHint: 'The dark part of the map is where it is night right now.',
    cityNames: {
      reykjavik: 'Reykjavík',
      bratislava: 'Bratislava',
      newYork: 'New York',
      santiago: 'Santiago',
      nairobi: 'Nairobi',
      capeTown: 'Cape Town',
      delhi: 'New Delhi',
      tokyo: 'Tokyo',
      sydney: 'Sydney',
    },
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
