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
    train: (count) => `Reťaz ${count} družíc Starlink`,
    hubble: 'Hubblov teleskop',
    rocket: (name) => `Raketový stupeň ${name}`,
    satellite: (name) => `Družica ${name}`,
  },
  about: {
    station:
      'Je veľká ako futbalové ihrisko a od roku 2000 na nej žijú astronauti. Svieti, lebo tam hore na ňu ešte dopadá slnko.',
    chineseStation: 'Je menšia ako druhá stanica a žijú na nej čínski astronauti.',
    train:
      'Vypustili ich spolu pred pár dňami a ešte letia jedna za druhou. Čoskoro sa rozptýlia a zoslabnú.',
    hubble: 'Ďalekohľad dlhý ako autobus. Od roku 1990 fotí vzdialené galaxie.',
    rocket: 'Prázdny stupeň rakety, ktorá vyniesla družicu. Sám zostal na obežnej dráhe.',
  },

  bodies: {
    Sun: 'Slnko',
    Earth: 'Zem',
    Moon: 'Mesiac',
    Mercury: 'Merkúr',
    Venus: 'Venuša',
    Mars: 'Mars',
    Jupiter: 'Jupiter',
    Saturn: 'Saturn',
    Polaris: 'Polárka',
  },
  moonPhases: [
    'Nov',
    'Dorastajúci kosáčik',
    'Prvá štvrť',
    'Dorastajúci Mesiac',
    'Spln',
    'Cúvajúci Mesiac',
    'Posledná štvrť',
    'Cúvajúci kosáčik',
  ],
  showing: (from, to, where, highest) => `Od ${from} do ${to}, najvyššie ${where} o ${highest}.`,
  near: { moon: 'Blízko Mesiaca.', planet: (name) => `Blízko je aj ${name}.` },
  moon: {
    lit: (phase, percent) => `${phase}, osvetlených ${percent}\u00a0%.`,
    rises: (time) => `Vychádza o ${time}.`,
    sets: (time) => `Zapadá o ${time}.`,
    down: 'Dnes v noci nevyjde.',
    bright: 'Jeho svetlo zakryje slabé hviezdy.',
  },

  timeline: {
    title: 'Noc v skratke',
    polarNight: 'Slnko nevychádza.',
    sky: 'Obloha',
    dark: (sunset, sunrise, dark) =>
      `Západ slnka ${sunset}, ${dark ? `tma od ${dark}, ` : ''}východ ${sunrise}.`,
    clouds: {
      unknown: 'Predpoveď oblačnosti chýba.',
      clear: 'Celú noc jasno.',
      some: 'Celú noc miestami mraky.',
      covered: 'Celú noc zamračené.',
      clearest: (time) => `Najjasnejšie okolo ${time}.`,
    },
    highlights: 'Najjasnejšie prelety',
    noPlanets: 'Dnes v noci nevidno žiadnu planétu.',
  },

  layout: {
    skip: 'Preskočiť na obsah',
    navigation: 'Hlavná navigácia',
    tonight: 'Dnes v noci',
    sky: 'Mapa oblohy',
    moon: 'Mesiac a Slnko',
    explore: 'Glóbusy',
    about: 'O aplikácii',
    short: { tonight: 'Dnes', sky: 'Mapa', moon: 'Mesiac', explore: 'Glóbusy', about: 'O appke' },
    choosePlace: 'Vyber miesto',
    changePlace: 'zmeniť miesto',
    tagline: 'Povie ti, kedy sa oplatí pozrieť hore a kam.',
    pages: 'Stránky',
    data: 'Zdroje dát',
    author: 'Autor',
    source: 'Zdrojový kód',
  },

  binoculars: {
    title: 'S ďalekohľadom alebo fotoaparátom',
    darkest: 'Najtmavšie hodiny',
    moonless: (from, to) =>
      `Bez Slnka aj Mesiaca od ${from} do ${to}: najlepší čas na slabé objekty a fotky hviezd.`,
    moonlit: 'Mesiac svieti počas všetkých tmavých hodín. Slabé objekty sa hľadajú ťažko.',
    milkyWay: (from, to, where) =>
      `Jasný stred Mliečnej cesty je nad obzorom od ${from} do ${to} ${where}. Choď ďaleko od svetiel miest.`,
    noMilkyWay: 'Jasný stred Mliečnej cesty v tme nevyjde, vidno len jej slabšiu časť.',
    jupiter: 'Mesiace Jupitera',
    jupiterDetail: (time) =>
      `Pevne držaný ďalekohľad ich ukáže ako drobné bodky v rade. Toto je ich poradie okolo ${time}:`,
    jupiterMoons: { io: 'Io', europa: 'Európa', ganymede: 'Ganymedes', callisto: 'Kallisto' },
    hidden: (name) => `Mesiac ${name} je priblízko pri Jupiteri, nevidno ho.`,
    moon: 'Mesiac',
    moonDetail:
      'Pozri sa na hranicu svetla a tieňa. Slnko je tam nízko, a tak krátery a pohoria vyniknú.',
    targets: 'Oplatí sa nájsť',
    best: (time, height, where) => `Najlepšie o ${time}, ${height} ${where}.`,
    onMap: 'Na mape oblohy',
    things: {
      pleiades: [
        'Plejády',
        'Malá skupina modrých hviezd. Okom ich vidno šesť, ďalekohľadom desiatky.',
      ],
      orionNebula: [
        'Hmlovina v Orióne',
        'Žiariaci oblak pod Oriónovým pásom, kde vznikajú hviezdy.',
      ],
      andromeda: ['Galaxia v Androméde', 'Jemná oválna škvrna. Jej svetlo letí 2,5 milióna rokov.'],
      largeCloud: ['Veľký Magellanov oblak', 'Malá galaxia vedľa našej, viditeľná okom.'],
      smallCloud: ['Malý Magellanov oblak', 'Malá galaxia vedľa našej, viditeľná okom.'],
      carinaNebula: ['Hmlovina v Kýle', 'Väčšia a jasnejšia než hmlovina v Orióne.'],
      omegaCentauri: ['Omega Centauri', 'Guľa z miliónov hviezd, okrúhla svetlá škvrna.'],
      beehive: ['Jasličky', 'Roj slabých hviezd, ktorý vyplní celý obraz.'],
      lagoon: ['Hmlovina Lagúna', 'Žiariaci oblak blízko stredu Mliečnej cesty.'],
      hercules: ['Hviezdokopa v Herkulovi', 'Guľa zo stoviek tisíc hviezd, malá okrúhla škvrna.'],
      doubleCluster: ['Dvojitá hviezdokopa', 'Dve skupiny hviezd vedľa seba v jednom obraze.'],
    },
  },

  moonPage: {
    title: 'Mesiac a Slnko',
    now: 'Dnes v noci',
    lit: (percent) => `Osvetlených je ${percent}\u00a0% strany, ktorú vidíme.`,
    phases: [
      'Je blízko Slnka a nevidno ho. Najlepšie noci na slabé hviezdy.',
      'Vidno ho večer po západe slnka.',
      'Pri západe slnka je vysoko a zapadá okolo polnoci.',
      'Svieti väčšinu večera a noci.',
      'Vychádza pri západe slnka a svieti celú noc.',
      'Vychádza večer a svieti až do rána.',
      'Vychádza okolo polnoci a ráno je ešte na oblohe.',
      'Vidno ho ráno pred východom slnka.',
    ],
    rises: 'Vychádza',
    sets: 'Zapadá',
    highest: 'Najvyššie',
    down: 'ostáva pod obzorom',
    distance: 'Vzdialenosť',
    close: 'bližšie než zvyčajne',
    far: 'ďalej než zvyčajne',
    never: 'v tento deň nie',
    guide: {
      title: 'Miesta na Mesiaci',
      hint: 'Ťukni na bodku a zistíš, čo vidíš. Mesiac je nakreslený tak, ako visí na tvojej oblohe.',
      best: 'V ďalekohľade vyniknú, svetlo je tam nízko:',
      light: {
        dark: 'V tomto čase je v tme.',
        low: 'Slnko je tam nízko a tiene sú dlhé: práve vtedy vyzerá najlepšie.',
        high: 'Slnko je tam teraz vysoko.',
      },
      globe: 'Otoč si Mesiac',
    },
    month: 'Najbližších 30 dní',
    monthHint: 'Vyber deň a uvidíš, ako bude Mesiac vyzerať.',
    next: 'Najbližšie fázy',
    sun: 'Slnko dnes',
    length: (hours, minutes) => `Deň trvá ${hours} h ${minutes} min`,
    change: (minutes) => {
      if (!minutes) return 'Približne rovnako ako včera.';
      const count = Math.abs(minutes);
      const amount = count === 1 ? '1 minútu' : count <= 4 ? `${count} minúty` : `${count} minút`;
      return `O ${amount} ${minutes > 0 ? 'dlhšie' : 'kratšie'} než včera.`;
    },
    polarNight: 'Slnko dnes nevyjde.',
    polarDay: 'Slnko dnes nezapadne.',
    sunrise: 'Východ slnka',
    sunset: 'Západ slnka',
    noon: 'Najvyššie',
    golden: 'Zlatá hodinka, teplé svetlo na fotky',
    blue: 'Modrá hodinka, pred východom a po západe',
    none: 'dnes nie',
    seasons: {
      march: 'Marcová rovnodennosť, deň a noc sú rovnaké',
      june: 'Júnový slnovrat, na severe najdlhší deň',
      september: 'Septembrová rovnodennosť, deň a noc sú rovnaké',
      december: 'Decembrový slnovrat, na severe najkratší deň',
    },
  },

  sunActivity: {
    alt: 'Slnečný kotúč na dnešnej fotografii',
    caption:
      'Slnko v posledných hodinách očami družice SDO agentúry NASA. Do samotného Slnka sa nikdy nepozeraj.',
    groups: 'Dnešné slnečné škvrny',
    group: (region, spots, earths) =>
      `Skupina ${region}: ${spots} ${spots === 1 ? 'škvrna' : spots < 5 ? 'škvrny' : 'škvŕn'}, ${earths < 1 ? 'menšia než' : earths === 1 ? 'asi taká veľká ako' : `asi ${earths}-krát väčšia než`} Zem`,
    strongest: (name, level) =>
      `Najsilnejšia erupcia za sedem dní: ${name}, ${['pokojný týždeň', 'nič nezvyčajné', 'silná'][level]}.`,
    warning: 'Silná erupcia na Slnku',
    detail: (name, time) =>
      `Na Slnku nastala erupcia so silou ${name}: ${time}. Ak k nám vyvrhla oblak častíc, polárna žiara môže o jeden až tri dni siahať ďalej než zvyčajne.`,
    open: 'Pozrieť dnešné Slnko',
  },

  explore: {
    planets: 'Planéty',
    title: 'Glóbusy Mesiaca, Marsu a Zeme',
    label: (world) =>
      `Glóbus: ${world}. Šípkami sa otáča, plus a mínus menia veľkosť. Zoznam nižšie vedie ku každému miestu.`,
    worlds: 'Svet',
    loading: 'Načítava sa povrch…',
    failed:
      'Tento glóbus sa na tvojom zariadení nedá zobraziť. Zoznam aj tak povie o každom mieste.',
    hints: {
      Moon: 'Ťahaním otočíš Mesiac. Na oblohe vidíš stále tú istú stranu, tu si pozrieš aj druhú. Pristátia majú fotky.',
      Mars: 'Ťahaním otočíš Mars. Na oblohe je to iba červenkastá bodka, aj v dobrom ďalekohľade malý kotúč. Pristátia majú fotky.',
      Earth: 'Zem práve teraz, deň aj noc.',
    },
    layers: 'Čo zobraziť',
    layerNames: {
      places: 'Zaujímavé miesta',
      cities: 'Svetlá miest',
      polarLights: 'Polárna žiara',
      path: 'Dráha letu',
      shadow: 'Tieň Zeme',
    },
    layerHints: {
      cities: 'Svetelné body sú mestá.',
      polarLights: 'Polárna žiara svieti nazeleno.',
      path: 'Čiara ukazuje najbližší oblet vesmírnej stanice, v tieni Zeme je modrá.',
    },
    needsSun: 'Svetlá a tieň uvidíš, keď zapneš svetlo Slnka.',
    find: 'Nájsť miesto',
    nothing: 'Miesto s týmto názvom tu nie je.',
    across: (size) => `priemer ${size} km`,
    sunlight: 'Svetlo Slnka',
    sunlightHint: 'Osvetliť tak, ako práve svieti Slnko',
    inTheSky: 'Na oblohe',
    home: 'Tu sa začína tvoja obloha.',
    station: 'Vesmírna stanica práve teraz. Zem obletí asi za hodinu a pol.',
    moving: 'Práve teraz',
    passes: 'Dnes v noci na tvojej oblohe',
    passAbout: {
      high: (time, height) =>
        `O ${time} letí vo výške ${height} km. U teba je noc, ale tam hore svieti Slnko.`,
      lightsUp: (time) => `O ${time} vyjde z tieňa Zeme a rozsvieti sa.`,
      fades: (time) => `O ${time} sa ponorí do tieňa Zeme a zhasne.`,
      stays: 'Počas celého preletu zostáva na slnku.',
    },
    photos: {
      title: 'Fotky',
      open: (caption) => `Otvoriť fotku: ${caption}`,
      close: 'Zavrieť',
      previous: 'Predchádzajúca fotka',
      next: 'Ďalšia fotka',
      count: (index, count) => `${index} z ${count}`,
      landed: (date) => `Pristátie ${date}`,
      hours: (hours) => `${hours} hodín na Mesiaci`,
      lastSignal: (month) => `posledný signál: ${month}`,
      working: 'stále pracuje',
    },
    onGlobe: 'Na glóbuse',
    kinds: {
      plain: 'Roviny a ľad',
      crater: 'Krátery',
      height: 'Hory a sopky',
      valley: 'Údolia',
      landing: 'Pristátia',
      launch: 'Kozmodrómy',
      observatory: 'Observatóriá',
      darkness: 'Tmavá obloha',
    },
  },

  planets: {
    title: 'Slnečná sústava zhora',
    hint: 'Planéty pri pohľade zhora, spoza severného pólu Slnka. Vzdialenosti sú nakreslené menšie, inak by sa Saturn nezmestil. Vyber planétu a zistíš, kedy ju hľadať.',
    choose: 'Planéta',
    date: 'Deň',
    today: 'Dnes',
    play: 'Spustiť čas',
    pause: 'Zastaviť čas',
    distance: (km, minutes) =>
      `Vzdialenosť ${km} mil. km: vidíš ju takú, aká bola pred ${minutes} min.`,
    seen: {
      hidden: 'Od nás je blízko Slnka a nevidno ju.',
      morning: 'Hľadaj ju ráno pred východom Slnka.',
      evening: 'Hľadaj ju večer po západe Slnka.',
      allNight: 'Je oproti Slnku: svieti celú noc, je blízko a jasná.',
    },
    best: {
      inner: (day) => `Najďalej od Slnka na oblohe bude ${day}.`,
      outer: (day) => `Najbližšie a najjasnejšia bude okolo ${day}.`,
    },
  },

  aboutPage: {
    heading: 'Takmer každý jasný večer sa oplatí pozrieť hore.',
    intro:
      'Vesper odpovedá na jednu otázku: oplatí sa dnes v noci vyjsť von, kedy a kam sa pozrieť? Nepotrebuješ ďalekohľad ani znalosti astronómie.',
    start: 'Pozrieť dnešnú noc',
    how: 'Ako to funguje',
    steps: [
      {
        title: 'Vyberieš si miesto',
        text: 'Z každého mesta vyzerá obloha inak. Vesper funguje kdekoľvek na Zemi.',
      },
      {
        title: 'Oblohu vypočíta tvoj prehliadač',
        text: 'Sleduje asi 150 družíc, Mesiac a planéty a zistí, na ktoré svieti Slnko, kým je u teba tma.',
      },
      {
        title: 'Posledné slovo má predpoveď',
        text: 'Jasný prelet za mrakmi nie je dôvod ísť von a Vesper to povie.',
      },
    ],
    data: 'Odkiaľ sú dáta',
    sources: [
      'Dráhy družíc, niekoľkokrát denne.',
      'Predpoveď počasia a vyhľadávanie miest.',
      'Asteroidy, kométy, snímky planét, povrchy glóbusov a dnešné Slnko.',
      'Polárna žiara, slnečné škvrny a erupcie na Slnku.',
      'Hviezdy a čiary súhvezdí.',
      'Mapa sveta.',
      'Názvy a polohy miest na Mesiaci a Marse.',
    ],
    privacy: 'Tvoje miesto ostáva u teba',
    privacyText:
      'Žiadny účet, žiadne cookies, žiadne sledovanie. Miesta a pozorovania sú uložené v tvojom prehliadači. Službe s počasím sa posielajú iba zaokrúhlené súradnice.',
    limits: 'Aké je to presné',
    limitsText:
      'Časy dnešnej noci sú presné na sekundy, overené podľa výpočtov NASA. Ďalej dopredu sa môžu posunúť o minúty, lebo vesmírne stanice menia dráhu. Oblačnosť je predpoveď a tá sa môže mýliť.',
    author: 'Kto to vytvoril',
    authorText: 'Ákos Kappel, softvérový inžinier zo Slovenska. Zdrojový kód je verejný.',
    code: 'Zdrojový kód',
  },

  skyMap: {
    title: 'Mapa oblohy',
    open: 'Otvoriť mapu oblohy',
    teaser: 'Všetky hviezdy, planéty a súhvezdia nad tebou, v ktorúkoľvek hodinu noci.',
    label: (where, height) =>
      `Mapa oblohy, pohľad ${where}, ${height}. Šípky ju otáčajú, plus a mínus približujú.`,
    find: 'Nájsť',
    choose: 'Hľadať hviezdy a planéty',
    nothing: 'Nič s týmto názvom teraz nie je nad obzorom.',
    solarSystem: 'Slnko, Mesiac a planéty',
    constellations: 'Súhvezdia',
    stars: 'Jasné hviezdy',
    targets: 'Pre ďalekohľad',
    comets: 'Kométy',
    comet: {
      now: [
        'Kométa viditeľná z tmavého miesta aj voľným okom.',
        'Kométa pre malý ďalekohľad a tmavé miesto.',
        'Kométa. Teraz je príliš slabá aj pre malý ďalekohľad.',
      ],
      best: (month) => `Najjasnejšia má byť v mesiaci ${month},`,
      then: [
        'možno ju uvidíš voľným okom.',
        'možno bude stačiť malý ďalekohľad.',
        'ale ukážu ju len väčšie ďalekohľady.',
      ],
    },
    time: 'Čas',
    now: 'Teraz',
    zoomIn: 'Priblížiť',
    zoomOut: 'Oddialiť',
    day: 'Iný deň',
    dayTitle: 'Obloha v ktorýkoľvek deň',
    dayHint: 'V deň narodenia, svadby alebo v noci, ktorú plánuješ.',
    date: 'Dátum',
    hour: 'Hodina a minúta',
    tonight: 'Späť na dnešnú noc',
    daylight: 'Cez deň hviezdy skrýva Slnko. Toto bolo za modrou oblohou.',
    share: (place, day, time) => `Obloha ${place && `v mieste ${place} `}dňa ${day} o ${time}.`,
    phone: 'Podľa telefónu',
    stopPhone: 'Prestať sledovať',
    phoneFailed: 'Telefón neprezradil, kam mieri.',
    failed: 'Hviezdy sa nepodarilo načítať.',
    hint: 'Potiahnutím sa rozhliadneš. Ťukni na svetlo a zistíš, čo to je.',
    where: (time, height, where) => `O ${time} ${height} ${where}.`,
    below: (time) => `O ${time} pod obzorom.`,
    star: (constellation) => `Hviezda v súhvezdí ${constellation}.`,
    brightness: [
      'Jedna z najjasnejších hviezd.',
      'Dobre viditeľná aj z mesta.',
      'Treba tmavšie miesto.',
    ],
    sun: 'Naša hviezda. Nikdy sa do nej nepozeraj bez ochrany.',
    planet: 'Planéta. Svieti pokojne, hviezdy blikajú.',
    moon: (percent) => `Osvetlených je ${percent}\u00a0%.`,
    constellation: ({ name }) => `Súhvezdie, latinsky ${name}.`,
  },

  weather: {
    title: 'Počasie v noci',
    unknown: 'Predpoveď práve chýba.',
    covered: 'Celú noc bude zamračené.',
    open: 'Obloha bude celú noc prevažne otvorená.',
    clearest: (from, to) => `Najjasnejšie bude od ${from} do ${to}.`,
    thin: 'Len tenké vysoké mraky: jasné svetlá cez ne presvitnú.',
    rain: (percent) => `Môže pršať alebo snežiť (${percent}\u00a0%).`,
    fog: 'Môže byť hmla.',
    cold: (degrees, wind) =>
      `Najchladnejšie bude pocitovo ${degrees}\u00a0°C, vietor do ${wind}\u00a0km/h.`,
    byHour: 'Po hodinách',
    time: 'Čas',
    clouds: 'Mraky',
    layers: (low, middle, high) =>
      `nízke ${low}\u00a0%, stredné ${middle}\u00a0%, vysoké ${high}\u00a0%`,
    legend: 'Prúžky zdola nahor: nízke, stredné a vysoké mraky. Najviac zakryjú nízke.',
    feelsLike: 'Pocitovo',
    wind: 'Vietor (km/h)',
    rainShort: 'Dážď',
  },

  aurora: {
    name: { north: 'Polárna žiara', south: 'Polárna žiara' },
    chance: { north: 'Môže sa objaviť polárna žiara.', south: 'Môže sa objaviť polárna žiara.' },
    low: (from, to, where) => `Možná od ${from} do ${to}, nízko ${where}. Choď niekam do tmy.`,
    overhead: (from, to) => `Možná od ${from} do ${to}, aj nad hlavou.`,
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
    planet: {
      Mercury: 'Nájdi Merkúr.',
      Venus: 'Nájdi Venušu.',
      Mars: 'Nájdi Mars.',
      Jupiter: 'Nájdi Jupiter.',
      Saturn: 'Nájdi Saturn.',
    },
    planetsHidden: 'Na oblohe sú planéty, ale zrejme ich zakryjú mraky.',
    station: 'Vesmírna stanica',
    chineseStation: 'Čínska vesmírna stanica',
    train: 'Reťaz družíc Starlink',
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
    here: 'Tvoja poloha',
    loading: 'Pozerám na oblohu…',
    failed: 'Obloha neodpovedá.',
    failedDetail: 'Údaje o družiciach sa nepodarilo načítať.',
    retry: 'Skúsiť znova',
    highlights: 'Najjasnejšie prelety dnes v noci',
    noHighlights: 'Vesmírnu stanicu dnes v noci odtiaľto nevidno.',
    fainter: 'Slabšie družice',
    fainterDetail:
      'Väčšina vyzerá ako obyčajná hviezda, ktorá sa hýbe. Treba tmavé miesto a trochu trpezlivosti.',
    feelsLike: (degrees) => `Vonku bude pocitovo ${degrees}\u00a0°C.`,
    updated: (time) => `Dráhy družíc z ${time}.`,
    offline: 'Si bez pripojenia. Toto je posledná uložená predpoveď.',
    old: 'Sú staré niekoľko dní, preto sa časy môžu líšiť o minúty.',
  },

  calendar: {
    button: 'Do kalendára',
    where: 'Do ktorého kalendára?',
    file: 'Apple a iné (súbor)',
  },
  share: { button: 'Zdieľať', copied: 'Odkaz skopírovaný' },

  sightings: {
    title: 'Tvoje pozorovania',
    note: 'Uložené iba v tomto prehliadači.',
    question: (what, time) => `${what}, ${time}. Podarilo sa?`,
    seen: 'Podarilo sa',
    remove: 'Odstrániť',
  },

  nights: {
    title: 'Najbližšie noci',
    note: 'Najlepší prelet vesmírnej stanice každú noc. Časy sa ešte môžu posunúť o pár minút.',
    none: 'Bez vesmírnej stanice',
    best: 'Najlepšia šanca',
  },

  events: {
    title: 'Oplatí sa počkať',
    note: 'Čo odtiaľto uvidíš v najbližších týždňoch a zatmenia na rok dopredu.',
    solarDetail: (percent, time) =>
      `Mesiac zakryje ${percent}\u00a0% Slnka o ${time}. Nikdy sa nepozeraj na Slnko bez okuliarov na zatmenie.`,
    lunarDetail: (time) => `Mesiac prechádza tieňom Zeme, najhlbšie o ${time}.`,
    showers: {
      quadrantids: 'Kvadrantidy',
      lyrids: 'Lyridy',
      etaAquariids: 'Éta Akvaridy',
      deltaAquariids: 'Delta Akvaridy',
      perseids: 'Perzeidy',
      orionids: 'Orionidy',
      leonids: 'Leonidy',
      geminids: 'Geminidy',
      ursids: 'Ursidy',
    },
    showerDetail: (rate, time) =>
      `Meteorický roj, z veľmi tmavého miesta až ${rate} meteorov za hodinu. Najlepšie okolo ${time}.`,
    moonlight: 'Mnohé zakryje svetlo Mesiaca.',
    pair: (a, b) => `${a} a ${b}`,
    pairDetail: (where, time) => `Vedľa seba ${where}, najlepšie okolo ${time}.`,
  },

  crossings: {
    title: 'Vesmírna stanica pred Mesiacom a Slnkom',
    teaser: 'Trvá to asi sekundu. Pozri sa, kedy a kde to bude v tvojom okolí.',
    open: 'Kedy preletí pred Mesiacom či Slnkom',
    loading: 'Hľadám prelety…',
    failed: 'Dráhu vesmírnej stanice sa teraz nedá načítať. Skús to neskôr.',
    none: 'Najbližšie dva týždne to nebude vidno nikde do 150 km odtiaľto. Neskoršie prelety sa ešte nedajú určiť, pozri sa sem znova o pár dní.',
    names: { Sun: 'Pred Slnkom', Moon: 'Pred Mesiacom' },
    caption:
      'Ako v ďalekohľade na najlepšom mieste, viac okamihov na jednom obrázku. Stanica je nakreslená trikrát väčšia, než sa zdá.',
    from: {
      seen: (seconds) => `Vidno to aj od teba, trvá to tam ${seconds} s.`,
      missed: (way) =>
        `Od teba preletí vedľa. Vidno to len z pásu širokého niekoľko kilometrov a jeho stred je ${way} od teba.`,
    },
    look: {
      Sun: 'Popred Slnko preletí malý tmavý tvar.',
      day: 'Obloha je ešte svetlá, preto bude stanica pred Mesiacom len malý bledý tvar.',
      lit: 'Stanica priletí ako jasná hviezda a prejde popred Mesiac.',
      dark: 'Stanica je v tieni Zeme. Popred svietiacu časť Mesiaca preletí len malý tmavý tvar.',
    },
    time: 'Presný čas',
    lasts: 'Trvá',
    seconds: (seconds) => `${seconds} s`,
    spot: 'Najlepšie miesto',
    where: 'Kam sa pozerať',
    near: 'Už je to dosť isté: čas na pár sekúnd a miesto na kilometer či dva. Začni nakrúcať o minútu skôr.',
    far: 'Zatiaľ je to neisté: čas sa môže posunúť o minútu a miesto o 20 kilometrov. Pozri sa sem znova deň vopred.',
    tools:
      'Potrebuješ ďalekohľad alebo dlhý objektív a video to zachytí lepšie než fotka. Voľným okom je stanica pred Mesiacom príliš malá.',
    safety:
      'Nikdy sa nepozeraj na Slnko ani naň nemier fotoaparátom bez slnečného filtra pred objektívom. Potrebuješ ďalekohľad alebo dlhý objektív a video to zachytí lepšie než fotka.',
    map: 'Ukázať miesto na mape',
    coming: 'Najbližšie dva týždne',
    note: 'Všetky prelety, ktoré vidno z miesta do 150 km.',
    away: (way) => `Najlepšie miesto ${way}`,
    here: 'Vidno to aj od teba',
  },

  light: {
    title: 'Čo to bolo za svetlo?',
    teaser: 'Niečo svietilo na oblohe a nevieš, čo to bolo? Zisti to.',
    intro:
      'Opíš svetlo, ktoré bolo na oblohe za posledné dva dni. Čo si nepamätáš, nechaj nevyplnené.',
    motion: 'Čo robilo?',
    motions: {
      glided: 'Plynulo letelo po oblohe',
      row: 'Viac svetiel v rade za sebou',
      still: 'Stálo na mieste alebo sa skoro nehýbalo',
      blinked: 'Blikalo alebo malo farebné svetlá',
      flashed: 'Preletelo za sekundu či dve',
    },
    when: 'Kedy',
    wrongTime: 'Vyber čas za posledné dva dni. K starším preletom Vesper nemá dráhy.',
    where: 'Kde to bolo',
    height: 'Ako vysoko',
    heading: 'Kam letelo',
    unknown: 'neviem',
    phone: 'Ukázať telefónom',
    keep: 'Bolo to tam',
    answer: 'Odpoveď',
    waiting: 'Vyber, čo svetlo robilo, a tu sa objaví odpoveď.',
    loading: 'Hľadám, čo vtedy letelo…',
    failed: 'Dráhy družíc sa teraz nedajú načítať. Skús to neskôr.',
    likely: 'Najpravdepodobnejšie',
    possible: 'Možno',
    others: 'Vtedy na oblohe aj',
    flew: (start, from, end, to) =>
      from === to ? `Od ${start} do ${end} ${to}.` : `Od ${start} ${from} do ${end} ${to}.`,
    highest: (time, height, where) => `Najvyššie o ${time}, ${height} ${where}.`,
    planet: 'Planéta. Svieti pokojne a takmer sa nehýbe, takže tam bola aj o pár minút neskôr.',
    star: 'Jasná hviezda. Nízko nad obzorom hviezdy silno blikocú a môžu meniť farby.',
    unmatched: {
      glided: {
        title: 'Lietadlo alebo slabšia družica',
        text: 'Žiadna z najjasnejších družíc tam vtedy neletela. Vesper ich sleduje asi 150 a tisíce slabších sa môžu na chvíľu rozžiariť. Aj vzdialené lietadlo vyzerá rovnako, kým nezabočí.',
      },
      row: {
        title: 'Žiadna známa reťaz družíc',
        text: 'Čerstvo vypustené družice Starlink vtedy neleteli. Podobne môžu vyzerať lietadlá na rovnakej trase alebo lampióny šťastia.',
      },
      still: {
        title: 'Planéta ani jasná hviezda to nebola',
        text: 'Žiadna z nich tam vtedy nestála. Lietadlo, ktoré letí smerom k tebe, akoby celé minúty stálo na mieste. Hviezdu pripomína aj dron alebo svetlo na kopci.',
      },
      bright: {
        title: 'Družica to sotva bola',
        text: 'Obloha bola ešte príliš svetlá. Lietadlá a balóny sa na slnku lesknú, najmä keď je nízko.',
      },
    },
    blinked: {
      title: 'Lietadlo',
      text: 'Družice nemajú lampy a svietia stále rovnako. Červené, zelené a pravidelne blikajúce svetlá majú lietadlá, vrtuľníky a drony. Ak nemalo farby a medzi zábleskami boli sekundy, mohol to byť starý raketový stupeň, ktorý sa prevracia.',
    },
    flashed: {
      title: 'Padajúca hviezda',
      text: 'Zrnko prachu, ktoré zhorelo asi 100 km nad tebou. Za jasnej a tmavej noci ich za hodinu vidno niekoľko. Ak to trvalo oveľa dlhšie a rozpadlo sa to na kusy, zrejme padal vesmírny odpad.',
    },
  },

  eclipses: {
    title: 'Zatmenia',
    teaser: 'Pozri sa, ako budú najbližšie vyzerať z tvojho miesta, minútu po minúte.',
    open: 'Ako bude vyzerať',
    names: {
      Sun: {
        total: 'Úplné zatmenie Slnka',
        ring: 'Prstencové zatmenie Slnka',
        partial: 'Čiastočné zatmenie Slnka',
      },
      Moon: {
        total: 'Úplné zatmenie Mesiaca',
        ring: 'Zatmenie Mesiaca',
        partial: 'Čiastočné zatmenie Mesiaca',
      },
    },
    caption: {
      Sun: 'Nakreslené ako cez okuliare na zatmenie a natočené tak, ako bude na tvojej oblohe.',
      total: 'Nakreslené ako bez okuliarov, iba kým je Slnko úplne zakryté.',
      Moon: 'Natočený tak, ako bude na tvojej oblohe. Ako veľmi sčervenie, závisí od vzduchu okolo Zeme.',
    },
    part: {
      Sun: (percent) => `Mesiac zakrýva ${percent < 1 ? 'menej než 1' : percent}\u00a0% Slnka.`,
      Moon: (percent) =>
        `Tieň Zeme zakrýva ${percent < 1 ? 'menej než 1' : percent}\u00a0% Mesiaca.`,
    },
    full: {
      Sun: {
        total: 'Mesiac zakrýva celé Slnko. Je tma a okolo Mesiaca žiari koróna.',
        ring: 'Mesiac je priďaleko, aby zakryl celé Slnko, a okolo neho ostáva svetelný prstenec.',
      },
      Moon: { total: 'Celý Mesiac je v tieni a svieti načerveno.', ring: '' },
    },
    stands: {
      Sun: (height, where) => `Slnko je ${height} ${where}.`,
      Moon: (height, where) => `Mesiac je ${height} ${where}.`,
    },
    covered: (percent) => `zakrytých ${percent}\u00a0%`,
    begins: 'Začiatok',
    deepest: 'Najväčšie',
    ends: 'Koniec',
    rises: { Sun: 'Vychádza už zatmené', Moon: 'Vychádza už zatmený' },
    sets: { Sun: 'Zapadá pred koncom', Moon: 'Zapadá pred koncom' },
    whole: { total: 'Úplne zakryté', ring: 'Svetelný prstenec', partial: '' },
    glasses: 'Na Slnko sa pozeraj iba cez okuliare na zatmenie, od začiatku až do konca.',
    glassesTotal:
      'Na Slnko sa pozeraj iba cez okuliare na zatmenie. Bez nich je to bezpečné, len kým je zakryté úplne.',
    safe: 'Zatmenie Mesiaca môžeš pozorovať bez akejkoľvek ochrany. V ďalekohľade vyniknú jeho farby.',
    time: 'Čas',
    coming: 'Najbližších päť rokov',
    note: 'Zatmenia, ktoré odtiaľto vidno, ak bude jasno.',
    loading: 'Hľadám zatmenia…',
    failed: 'Zatmenia sa nepodarilo vypočítať. Skús stránku načítať znova.',
    none: 'V najbližších piatich rokoch odtiaľto nevidno žiadne zatmenie.',
  },

  live: {
    startsIn: (time) => `Začne o ${time}`,
    now: (where, height) => `Práve letí, ${height} ${where}`,
    over: 'Už je po prelete',
  },

  finder: {
    start: 'Nájsť telefónom',
    stop: 'Zavrieť',
    hint: 'Drž telefón pred sebou, akoby si fotil.',
    left: 'Otoč sa doľava',
    right: 'Otoč sa doprava',
    up: 'Vyššie',
    down: 'Nižšie',
    there: 'Presne tam',
    failed: 'Tento telefón neprezradí, kam mieri.',
  },

  map: {
    title: 'Kde je vesmírna stanica práve teraz',
    detail: (distance, height) =>
      `${distance} km od teba a ${height} km nad zemou. Zem obletí asi za hodinu a pol.`,
    station: 'Vesmírna stanica a jej dráha',
    you: 'Ty',
  },

  asteroids: {
    title: 'Asteroidy nablízku',
    note: 'Najbližšie z tohto týždňa. Všetky Zem minú a voľným okom ich nevidno.',
    distance: (times) =>
      times === '1' ? 'Rovnako ďaleko ako Mesiac' : `${times}-násobok vzdialenosti Mesiaca`,
    size: (from, to) => `Priemer od ${from} do ${to} m`,
    speed: (speed) => `${speed} km za sekundu`,
    all: 'Všetky asteroidy nablízku',
    page: {
      title: 'Asteroidy blízko Zeme',
      intro:
        'Všetko, o čom sa vie a čo sa priblíži na menej než 20-násobok vzdialenosti Mesiaca. Žiadny nie je nebezpečný a takmer všetky sú na voľné oko príliš slabé.',
      when: 'Kedy',
      coming: 'Ešte len priletia',
      past: 'Už preleteli',
      sort: 'Poradie',
      sorts: {
        date: 'Podľa dátumu',
        closest: 'Najbližšie',
        largest: 'Najväčšie',
        fastest: 'Najrýchlejšie',
      },
      size: 'Veľkosť',
      anySize: 'Akákoľvek',
      atLeast: (metres) => `Od ${metres} m`,
      within: 'Vzdialenosť',
      anyDistance: 'Do 20 vzdialeností Mesiaca',
      closerThan: (moons) =>
        moons === 1 ? 'Bližšie než Mesiac' : `Do ${moons} vzdialeností Mesiaca`,
      count: (count) =>
        count === 1
          ? '1 asteroid'
          : count > 1 && count < 5
            ? `${count} asteroidy`
            : `${count} asteroidov`,
      chart: 'Ako blízko sa dostanú',
      chartNote:
        'Každý bod je asteroid. Väčšie sú nakreslené väčšie, ale nie v mierke. Ťuknutím ho porovnáš.',
      moon: 'Mesiac',
      moons: (count) => `${count}×`,
      list: 'Jeden po druhom',
      more: 'Zobraziť ďalšie',
      none: 'Nevyhovuje žiadny asteroid. Vyber menšiu veľkosť alebo väčšiu vzdialenosť.',
      loading: 'Zisťujem asteroidy…',
      failed: 'NASA práve neodpovedá. Skús to neskôr.',
      again: 'Skúsiť znova',
      compared: {
        bus: 'Vedľa 12 m dlhého autobusu',
        pitch: 'Vedľa futbalového ihriska dlhého 105 m',
        tower: 'Vedľa Eiffelovej veže vysokej 330 m',
      },
      estimate:
        'Veľkosť je odhad podľa jasnosti: jasná časť je najmenšia možná, bledá najväčšia možná.',
      facts: { date: 'Najbližšie', distance: 'Vzdialenosť', size: 'Veľkosť', speed: 'Rýchlosť' },
      details: 'Jeho dráha na stránke NASA',
      why: 'Väčšinu malých asteroidov objavia iba pár dní pred preletom, preto je zoznam minulých dlhší. Dátum nového sa ešte môže posunúť.',
    },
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
    title: 'Vesper: čo dnes v noci vidno na oblohe',
    heading: 'Odkiaľ sa budeš dívať?',
    intro: 'Vesper ti povie, kedy tvojou oblohou preletí vesmírna stanica a ďalšie družice.',
    label: 'Mesto alebo obec',
    found,
    notFound: 'Také miesto sme nenašli. Skontroluj názov alebo skús väčšie mesto.',
    searchFailed: 'Vyhľadávanie neodpovedá. Skús to o chvíľu.',
    recent: 'Nedávne miesta',
    cities: 'Alebo začni niektorým mestom',
    citiesHint: 'Tmavá časť mapy ukazuje, kde je práve noc.',
    cityNames: {
      reykjavik: 'Reykjavík',
      bratislava: 'Bratislava',
      newYork: 'New York',
      santiago: 'Santiago',
      nairobi: 'Nairobi',
      capeTown: 'Kapské Mesto',
      delhi: 'Naí Dillí',
      tokyo: 'Tokio',
      sydney: 'Sydney',
    },
    remove: (name) => `Odstrániť ${name}`,
    locate: 'Použiť moju polohu',
    locating: 'Hľadám ťa…',
    locationFailed: 'Tvoja poloha nie je dostupná. Vyhľadaj radšej mesto.',
  },
};

function after(minutes: number): string {
  return minutes === 1 ? 'O minútu' : `Po ${minutes} minútach`;
}

/** Slovak has three forms: 1 miesto, 2 to 4 miesta, 5 or more miest. */
function found(count: number): string {
  if (count === 1) return 'Našlo sa 1 miesto';
  return count >= 2 && count <= 4 ? `Našli sa ${count} miesta` : `Našlo sa ${count} miest`;
}
