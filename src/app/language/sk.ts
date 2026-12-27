import { Messages } from './en';

/** Answers "kam": na sever. */
const TOWARDS = [
  'sever',
  'severovýchod',
  'východ',
  'juhovýchod',
  'juh',
  'juhozápad',
  'západ',
  'severozápad',
];

/** Answers "kde": na severe. */
const WHERE = [
  'severe',
  'severovýchode',
  'východe',
  'juhovýchode',
  'juhu',
  'juhozápade',
  'západe',
  'severozápade',
];

export const SK: Messages = {
  locale: 'sk-SK',
  compass: ['S', 'SV', 'V', 'JV', 'J', 'JZ', 'Z', 'SZ'],
  heights: ['nízko', 'stredne vysoko', 'vysoko', 'takmer nad hlavou'],
  towards: (direction) => `na ${TOWARDS[direction]}`,
  inThe: (direction) => `na ${WHERE[direction]}`,
  clouds: {
    unknown: 'Oblačnosť neznáma',
    clear: 'Jasná obloha',
    some: 'Miestami mraky',
    covered: 'Zrejme za mrakmi',
  },

  names: {
    station: 'Vesmírna stanica',
    chineseStation: 'Čínska vesmírna stanica',
    hubble: 'Hubblov teleskop',
    rocket: (name) => `Raketový stupeň ${name}`,
    satellite: (name) => `Družica ${name}`,
  },

  instruction: {
    look: (towards, time) => `O ${time} sa pozri ${towards}.`,
    lookIntoShadow: (towards, height, time) =>
      `O ${time} sa pozri ${towards}, ${height}. Rozžiari sa tam, keď vyletí z tieňa Zeme.`,
    staysLow: (where) => `Drží sa nízko ${where}.`,
    climbs: (height, where) => `Najvyššie bude ${where}, ${height}.`,
    sinks: (where, minutes) => `${after(minutes)} zapadne ${where}.`,
    fades: (where, minutes) => `${after(minutes)} zhasne ${where} v tieni Zeme.`,
  },

  verdict: {
    noNight: 'Slnko nezapadá.',
    nextNight: (day) => `Najbližšia noc tu bude ${day}.`,
    nextNightUnknown: 'Noc tu ešte dlho nebude.',
    tooBright: 'Dnes je priveľa svetla.',
    tooBrightDetail: 'Slnko ostáva tak blízko pod obzorom, že družice nevidno.',
    nothingMore: 'Dnes už nič nepreletí.',
    nothingMoreDetail: (sunrise) => `Slnko vychádza o ${sunrise}. Vráť sa večer.`,
    stayIn: 'Dnes zostaň doma.',
    now: 'Pozri sa hore.',
    goAt: (time) => `Vyjdi von o ${time}.`,
    station: 'Vesmírna stanica',
    chineseStation: 'Čínska vesmírna stanica',
    fainter: 'Slabšia družica',
    hidden: (what, time) => `${what} preletí o ${time}, ale zrejme ju zakryjú mraky.`,
    passes: (what, height, where) => `${what} preletí ${height} ${where}.`,
    sky: {
      unknown: 'Predpoveď oblačnosti práve chýba.',
      clear: 'Obloha by mala byť jasná.',
      some: 'Výhľad môžu kaziť mraky.',
    },
  },

  tonight: {
    title: 'Dnes v noci | Vesper',
    // The name would need another case after a preposition, so it stands alone.
    inPlace: (name) => name,
    here: 'tvoja poloha',
    changePlace: (name) => `Zmeniť miesto, teraz ${name ?? 'tvoja poloha'}`,
    loading: 'Pozerám na oblohu…',
    failed: 'Obloha neodpovedá.',
    failedDetail: 'Údaje o družiciach sa nepodarilo načítať.',
    retry: 'Skúsiť znova',
    stations: 'Vesmírne stanice dnes v noci',
    noStations: 'Dnes v noci odtiaľto žiadnu nevidno.',
    fainter: 'Slabšie družice',
    fainterDetail:
      'Väčšina vyzerá ako obyčajná hviezda, ktorá sa hýbe. Treba tmavé miesto a trochu trpezlivosti.',
    updated: (time) => `Dráhy družíc z ${time}.`,
    old: 'Sú staré niekoľko dní, preto sa časy môžu líšiť o minúty.',
    sources: { satellites: 'Družice:', weather: 'Oblačnosť a miesta:' },
  },

  chart: {
    halfway: 'v polovici',
    appears: 'zjaví sa',
    lightsUp: 'rozžiari sa',
    highest: 'najvyššie',
    gone: 'zapadne',
    fades: 'zhasne',
  },

  place: {
    title: 'Výber miesta | Vesper',
    heading: 'Odkiaľ sa budeš dívať?',
    intro: 'Vesper ti povie, kedy tvojou oblohou preletí vesmírna stanica a ďalšie družice.',
    label: 'Mesto alebo obec',
    found: (count) => `Počet nájdených miest: ${count}`,
    notFound: 'Také miesto sme nenašli. Skontroluj názov alebo skús väčšie mesto.',
    searchFailed: 'Vyhľadávanie neodpovedá. Skús to o chvíľu.',
    locate: 'Použiť moju polohu',
    locating: 'Hľadám ťa…',
    locationFailed: 'Tvoja poloha nie je dostupná. Vyhľadaj radšej mesto.',
  },

  nightVision: 'Nočné videnie',
};

function after(minutes: number): string {
  return minutes === 1 ? 'O minútu' : `Po ${minutes} minútach`;
}
