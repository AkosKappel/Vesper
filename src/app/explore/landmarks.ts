import type { LanguageCode } from '../language/language';
import type { Coordinates } from '../sky/night';

export const WORLDS = ['Moon', 'Mars', 'Earth'] as const;
export type World = (typeof WORLDS)[number];

export const KINDS = [
  'plain',
  'crater',
  'height',
  'valley',
  'landing',
  'launch',
  'observatory',
  'darkness',
] as const;
export type Kind = (typeof KINDS)[number];

export interface Landmark extends Coordinates {
  id: string;
  kind: Kind;
  /** Kilometres across. */
  size?: number;
  /** Name and one or two sentences. */
  words: Record<LanguageCode, [name: string, about: string]>;
}

const landmark = (
  id: string,
  kind: Kind,
  [latitude, longitude, size]: [number, number, number?],
  en: [string, string],
  sk: [string, string],
): Landmark => ({ id, kind, latitude, longitude, size, words: { en, sk } });

/**
 * The most important first, because names that would cover them are left out. Positions and sizes
 * of natural places are from the Gazetteer of Planetary Nomenclature (USGS, IAU).
 */
export const LANDMARKS: Record<World, Landmark[]> = {
  Moon: [
    landmark(
      'tranquillity',
      'plain',
      [8.3, 30.8, 876],
      [
        'Sea of Tranquility',
        'A plain of dark lava. The first people on the Moon landed at its edge.',
      ],
      ['More pokoja', 'Rovina z tmavej lávy. Na jej okraji pristáli prví ľudia na Mesiaci.'],
    ),
    landmark(
      'tycho',
      'crater',
      [-43.3, -11.2, 85],
      [
        'Tycho',
        'A young crater, only about 100 million years old. At full moon its bright rays reach across half the disc.',
      ],
      [
        'Tycho',
        'Mladý kráter, má iba asi 100 miliónov rokov. Pri splne jeho svetlé lúče siahajú cez polovicu kotúča.',
      ],
    ),
    landmark(
      'copernicus',
      'crater',
      [9.6, -20.1, 96],
      [
        'Copernicus',
        'Walls like terraces and mountains in the middle. A fine sight in any telescope.',
      ],
      ['Koperník', 'Steny ako terasy a hory uprostred. Pekný pohľad v každom ďalekohľade.'],
    ),
    landmark(
      'apollo-11',
      'landing',
      [0.67, 23.47],
      [
        'Apollo 11',
        'Neil Armstrong and Buzz Aldrin took the first steps on the Moon here in 1969.',
      ],
      ['Apollo 11', 'V roku 1969 tu Neil Armstrong a Buzz Aldrin urobili prvé kroky na Mesiaci.'],
    ),
    landmark(
      'imbrium',
      'plain',
      [34.7, -14.9, 1146],
      [
        'Sea of Rains',
        'A giant impact made this basin almost four billion years ago. Lava filled it later.',
      ],
      [
        'More dažďov',
        'Panvu vytvoril obrovský náraz pred takmer štyrmi miliardami rokov. Neskôr ju zaliala láva.',
      ],
    ),
    landmark(
      'crisium',
      'plain',
      [16.2, 59.1, 556],
      [
        'Sea of Crises',
        'A dark oval near the edge, easy to find without a telescope. The first dark spot to appear after new moon.',
      ],
      [
        'More kríz',
        'Tmavý ovál pri okraji, ľahko sa hľadá aj bez ďalekohľadu. Po nove sa z tmavých škvŕn objaví ako prvý.',
      ],
    ),
    landmark(
      'serenity',
      'plain',
      [27.3, 18.4, 674],
      ['Sea of Serenity', 'A round plain with the Apennine mountains on one side.'],
      ['More jasu', 'Okrúhla rovina, ktorú z jednej strany lemujú Apeniny.'],
    ),
    landmark(
      'procellarum',
      'plain',
      [20.7, -56.7, 2592],
      ['Ocean of Storms', 'The largest dark plain on the Moon.'],
      ['Oceán búrok', 'Najväčšia tmavá rovina na Mesiaci.'],
    ),
    landmark(
      'plato',
      'crater',
      [51.6, -9.4, 101],
      ['Plato', 'A crater filled with lava. Its flat floor is darker than everything around it.'],
      ['Platón', 'Kráter zaliaty lávou. Jeho rovné dno je tmavšie než celé okolie.'],
    ),
    landmark(
      'aristarchus',
      'crater',
      [23.7, -47.5, 40],
      [
        'Aristarchus',
        'The brightest large crater. It can be seen even in the dim light from the Earth.',
      ],
      ['Aristarchos', 'Najjasnejší veľký kráter. Vidno ho aj v slabom svetle odrazenom od Zeme.'],
    ),
    landmark(
      'clavius',
      'crater',
      [-58.6, -14.7, 231],
      ['Clavius', 'One of the largest craters on this side, with an arc of smaller ones inside.'],
      ['Clavius', 'Jeden z najväčších kráterov na tejto strane, vnútri má oblúk menších.'],
    ),
    landmark(
      'apennines',
      'height',
      [19.9, 0, 600],
      [
        'Apennines',
        'Mountains up to about 5 km high, pushed up by the impact that made the Sea of Rains.',
      ],
      ['Apeniny', 'Hory vysoké až okolo 5 km. Vytlačil ich náraz, z ktorého vzniklo More dažďov.'],
    ),
    landmark(
      'iridum',
      'plain',
      [45, -31.7, 249],
      [
        'Bay of Rainbows',
        'When the Sun rises here, about ten days after new moon, only the mountains around it shine: a golden handle in the dark.',
      ],
      [
        'Záliv dúhy',
        'Keď tu asi desať dní po nove vychádza Slnko, svietia iba okolité hory: zlatá rúčka v tme.',
      ],
    ),
    landmark(
      'kepler',
      'crater',
      [8.1, -38, 29],
      ['Kepler', 'A small crater with a large bright star of rays around it.'],
      ['Kepler', 'Malý kráter s veľkou jasnou hviezdou lúčov okolo seba.'],
    ),
    landmark(
      'theophilus',
      'crater',
      [-11.5, 26.3, 99],
      ['Theophilus', 'A deep crater that broke into an older one beside it.'],
      ['Teofilos', 'Hlboký kráter, ktorý prerazil stenu staršieho suseda.'],
    ),
    landmark(
      'ptolemaeus',
      'crater',
      [-9.2, -1.8, 154],
      ['Ptolemaeus', 'A wide, worn crater almost in the middle of the disc.'],
      ['Ptolemaios', 'Široký, ošúchaný kráter takmer v strede kotúča.'],
    ),
    landmark(
      'langrenus',
      'crater',
      [-8.9, 61, 132],
      ['Langrenus', 'A large crater near the edge, at its best a few days after new moon.'],
      ['Langrenus', 'Veľký kráter pri okraji, najkrajší je pár dní po nove.'],
    ),
    landmark(
      'grimaldi',
      'crater',
      [-5.4, -68.4, 235],
      ['Grimaldi', 'One of the darkest spots on the Moon, close to the edge.'],
      ['Grimaldi', 'Jedno z najtmavších miest na Mesiaci, blízko okraja.'],
    ),
    landmark(
      'humorum',
      'plain',
      [-24.5, -38.6, 420],
      ['Sea of Moisture', 'A small round sea, about as wide as Slovakia is long.'],
      ['More vlahy', 'Malé okrúhle more, široké asi ako je Slovensko dlhé.'],
    ),
    landmark(
      'nubium',
      'plain',
      [-20.6, -17.3, 714],
      ['Sea of Clouds', 'A wide plain with old craters drowned in lava.'],
      ['More oblakov', 'Široká rovina so starými krátermi utopenými v láve.'],
    ),
    landmark(
      'nectaris',
      'plain',
      [-15.2, 34.6, 339],
      ['Sea of Nectar', 'A small round sea south of the Sea of Tranquility.'],
      ['More nektáru', 'Malé okrúhle more južne od Mora pokoja.'],
    ),
    landmark(
      'fecunditatis',
      'plain',
      [-7.8, 53.7, 840],
      [
        'Sea of Fertility',
        'In 1970 a robot, Luna 16, brought soil home from here for the first time.',
      ],
      ['More hojnosti', 'V roku 1970 odtiaľto robot Luna 16 prvýkrát priniesol na Zem horninu.'],
    ),
    landmark(
      'frigoris',
      'plain',
      [57.6, 0, 1446],
      ['Sea of Cold', 'A long, narrow band near the north.'],
      ['More chladu', 'Dlhý úzky pás neďaleko severu.'],
    ),
    landmark(
      'straight-wall',
      'valley',
      [-21.7, -7.7, 116],
      ['Straight Wall', 'A step in the ground, so straight that it looks drawn with a ruler.'],
      ['Priama stena', 'Zlom taký rovný, akoby ho niekto nakreslil podľa pravítka.'],
    ),
    landmark(
      'apollo-12',
      'landing',
      [-3.01, -23.42],
      [
        'Apollo 12',
        'In 1969 the crew walked to Surveyor 3, a robot that had landed two years before.',
      ],
      [
        'Apollo 12',
        'V roku 1969 prišla posádka pešo k sonde Surveyor 3, ktorá tu pristála o dva roky skôr.',
      ],
    ),
    landmark(
      'apollo-14',
      'landing',
      [-3.65, -17.47],
      ['Apollo 14', 'Alan Shepard hit two golf balls here in 1971.'],
      ['Apollo 14', 'Alan Shepard tu v roku 1971 odpálil dve golfové loptičky.'],
    ),
    landmark(
      'apollo-15',
      'landing',
      [26.13, 3.63],
      ['Apollo 15', 'The first car on the Moon drove here in 1971, at the foot of the Apennines.'],
      ['Apollo 15', 'V roku 1971 tu pod Apeninami jazdilo prvé auto na Mesiaci.'],
    ),
    landmark(
      'apollo-16',
      'landing',
      [-8.97, 15.5],
      ['Apollo 16', 'The only crew to land in the bright highlands, in 1972.'],
      ['Apollo 16', 'Jediná posádka, ktorá pristála vo svetlých vysočinách, v roku 1972.'],
    ),
    landmark(
      'apollo-17',
      'landing',
      [20.19, 30.77],
      [
        'Apollo 17',
        'The last landing of the Apollo programme, in 1972. The crew stayed for three days.',
      ],
      ['Apollo 17', 'Posledné pristátie programu Apollo, v roku 1972. Posádka tu ostala tri dni.'],
    ),
    landmark(
      'chandrayaan-3',
      'landing',
      [-69.37, 32.32],
      ['Chandrayaan-3', 'An Indian probe, in 2023 the first to land this close to the south pole.'],
      ['Čandraján-3', 'Indická sonda, v roku 2023 ako prvá pristála tak blízko južného pólu.'],
    ),
    landmark(
      'change-4',
      'landing',
      [-45.44, 177.6],
      ["Chang'e 4", 'The first landing on the far side, by a Chinese probe in 2019.'],
      ['Čchang-e 4', 'Prvé pristátie na odvrátenej strane, čínska sonda v roku 2019.'],
    ),
    landmark(
      'orientale',
      'plain',
      [-19.9, -94.7, 294],
      [
        'Eastern Sea',
        'The middle of a target of three mountain rings. From the Earth only its edge can be seen.',
      ],
      ['Východné more', 'Stred terča z troch horských prstencov. Zo Zeme vidno iba jeho okraj.'],
    ),
    landmark(
      'moscoviense',
      'plain',
      [27.3, 148.1, 276],
      ['Sea of Moscow', 'One of the few dark plains on the far side, first photographed in 1959.'],
      [
        'Moskovské more',
        'Jedna z mála tmavých rovín na odvrátenej strane, prvýkrát odfotená v roku 1959.',
      ],
    ),
    landmark(
      'tsiolkovskiy',
      'crater',
      [-20.4, 129, 184],
      ['Tsiolkovskiy', 'A dark lake of lava with a bright mountain in it, on the far side.'],
      ['Ciolkovskij', 'Tmavé lávové jazero so svetlou horou uprostred, na odvrátenej strane.'],
    ),
    landmark(
      'shackleton',
      'crater',
      [-89.7, 129.8, 21],
      [
        'Shackleton',
        'Right at the south pole. The Sun never reaches its floor, where there may be ice.',
      ],
      ['Shackleton', 'Priamo na južnom póle. Na jeho dno nikdy nesvieti Slnko a možno je tam ľad.'],
    ),
  ],

  Mars: [
    landmark(
      'olympus',
      'height',
      [18.7, -133.8, 610],
      [
        'Olympus Mons',
        'The tallest volcano known, about 22 km high. Its slopes would cover Poland.',
      ],
      ['Olympus Mons', 'Najvyššia známa sopka, má asi 22 km. Jej svahy by zakryli Poľsko.'],
    ),
    landmark(
      'marineris',
      'valley',
      [-14, -58.6, 3761],
      [
        'Valles Marineris',
        'A system of canyons as long as the United States are wide, and up to 7 km deep.',
      ],
      ['Valles Marineris', 'Sústava kaňonov dlhá ako Spojené štáty naprieč a hlboká až 7 km.'],
    ),
    landmark(
      'perseverance',
      'landing',
      [18.44, 77.45],
      [
        'Perseverance',
        'A rover that landed in 2021 in Jezero crater, where a river once ran into a lake. The small helicopter Ingenuity flew here.',
      ],
      [
        'Perseverance',
        'Vozidlo, ktoré v roku 2021 pristálo v kráteri Jezero, kde kedysi rieka ústila do jazera. Lietal tu aj malý vrtuľník Ingenuity.',
      ],
    ),
    landmark(
      'curiosity',
      'landing',
      [-4.59, 137.44],
      [
        'Curiosity',
        'A rover the size of a car. It landed in 2012 in Gale crater and climbs the mountain inside.',
      ],
      [
        'Curiosity',
        'Vozidlo veľké ako auto. V roku 2012 pristálo v kráteri Gale a stúpa na horu v ňom.',
      ],
    ),
    landmark(
      'hellas',
      'plain',
      [-42.4, 70.5, 2299],
      [
        'Hellas',
        'A basin about 7 km deep, made by an impact. From the Earth it can look like a bright cap.',
      ],
      ['Hellas', 'Asi 7 km hlboká panva po náraze. Zo Zeme môže vyzerať ako svetlá čiapočka.'],
    ),
    landmark(
      'syrtis',
      'plain',
      [9.2, 67.1, 1215],
      [
        'Syrtis Major',
        'The dark patch that telescopes show best. Christiaan Huygens drew it in 1659.',
      ],
      [
        'Syrtis Major',
        'Tmavá škvrna, ktorú ďalekohľady ukážu najlepšie. Christiaan Huygens ju nakreslil v roku 1659.',
      ],
    ),
    landmark(
      'north-pole',
      'plain',
      [87.3, 55],
      ['North polar cap', 'Water ice up to 3 km thick. In winter frozen carbon dioxide covers it.'],
      [
        'Severná polárna čiapočka',
        'Až 3 km hrubý vodný ľad. V zime ho pokryje zamrznutý oxid uhličitý.',
      ],
    ),
    landmark(
      'south-pole',
      'plain',
      [-83.3, 157.7],
      [
        'South polar cap',
        'Water ice under a layer of frozen carbon dioxide that never melts completely.',
      ],
      [
        'Južná polárna čiapočka',
        'Vodný ľad pod vrstvou zamrznutého oxidu uhličitého, ktorá nikdy celkom nezmizne.',
      ],
    ),
    landmark(
      'arsia',
      'height',
      [-8.3, -120.1, 470],
      [
        'Arsia Mons',
        'The southernmost of three volcanoes in a row. A long cloud of ice often grows from it.',
      ],
      ['Arsia Mons', 'Najjužnejšia z troch sopiek v rade. Často z nej vyrastá dlhý oblak z ľadu.'],
    ),
    landmark(
      'pavonis',
      'height',
      [1.5, -113, 367],
      ['Pavonis Mons', 'The middle one of the three volcanoes, almost on the equator.'],
      ['Pavonis Mons', 'Stredná z trojice sopiek, takmer na rovníku.'],
    ),
    landmark(
      'ascraeus',
      'height',
      [11.9, -104.1, 456],
      ['Ascraeus Mons', 'About 18 km high, the second tallest volcano on Mars.'],
      ['Ascraeus Mons', 'Vysoká asi 18 km, druhá najvyššia sopka na Marse.'],
    ),
    landmark(
      'elysium',
      'height',
      [25, 147.2, 401],
      ['Elysium Mons', 'A lonely volcano far from the others.'],
      ['Elysium Mons', 'Osamelá sopka ďaleko od ostatných.'],
    ),
    landmark(
      'noctis',
      'valley',
      [-6.4, -101.2, 1190],
      [
        'Noctis Labyrinthus',
        'The labyrinth of the night: a maze of deep valleys, often with morning fog.',
      ],
      ['Noctis Labyrinthus', 'Labyrint noci: bludisko hlbokých údolí, v ktorých býva ranná hmla.'],
    ),
    landmark(
      'kasei',
      'valley',
      [25.1, -62.9, 1580],
      ['Kasei Valles', 'Huge floods once cut this valley. Kasei is Japanese for Mars.'],
      ['Kasei Valles', 'Údolie vyryli dávne obrovské záplavy. Kasei znamená po japonsky Mars.'],
    ),
    landmark(
      'argyre',
      'plain',
      [-49.8, -43.3, 893],
      ['Argyre', 'An impact basin with a ring of mountains, often white with frost.'],
      ['Argyre', 'Panva po náraze s prstencom hôr, často biela od inovate.'],
    ),
    landmark(
      'cydonia',
      'height',
      [34.6, -12.3, 765],
      ['Cydonia', 'A picture from 1976 seemed to show a face here. It is a hill with shadows.'],
      ['Cydonia', 'Na snímke z roku 1976 tu bolo akoby vidno tvár. Je to kopec a jeho tiene.'],
    ),
    landmark(
      'schiaparelli',
      'crater',
      [-2.7, 16.8, 459],
      [
        'Schiaparelli',
        'Named after the astronomer who drew lines on Mars that others took for canals.',
      ],
      [
        'Schiaparelli',
        'Nesie meno astronóma, ktorý na Marse nakreslil čiary. Iní ich pokladali za kanály.',
      ],
    ),
    landmark(
      'viking-1',
      'landing',
      [22.27, -47.95],
      ['Viking 1', 'The first long mission on the ground of Mars. It worked from 1976 to 1982.'],
      ['Viking 1', 'Prvá dlhá misia na povrchu Marsu. Pracovala od roku 1976 do roku 1982.'],
    ),
    landmark(
      'pathfinder',
      'landing',
      [19.1, -33.22],
      [
        'Pathfinder',
        'In 1997 it brought Sojourner, the first rover on Mars, no larger than a microwave oven.',
      ],
      [
        'Pathfinder',
        'V roku 1997 priviezol Sojourner, prvé vozidlo na Marse, nie väčšie ako mikrovlnka.',
      ],
    ),
    landmark(
      'opportunity',
      'landing',
      [-1.95, -5.53],
      ['Opportunity', 'Planned for 90 days, this rover drove 45 km in 14 years.'],
      ['Opportunity', 'Vozidlo malo vydržať 90 dní. Za 14 rokov prešlo 45 km.'],
    ),
    landmark(
      'spirit',
      'landing',
      [-14.57, 175.47],
      ['Spirit', "Opportunity's twin. It got stuck in sand in 2009."],
      ['Spirit', 'Dvojča vozidla Opportunity. V roku 2009 uviazlo v piesku.'],
    ),
    landmark(
      'phoenix',
      'landing',
      [68.22, -125.75],
      ['Phoenix', 'In 2008 it dug up ice near the north pole and saw it snow.'],
      ['Phoenix', 'V roku 2008 vyhrabal ľad neďaleko severného pólu a videl snežiť.'],
    ),
    landmark(
      'insight',
      'landing',
      [4.5, 135.62],
      ['InSight', 'It listened to more than a thousand marsquakes from 2018 to 2022.'],
      ['InSight', 'V rokoch 2018 až 2022 zachytil viac než tisíc otrasov Marsu.'],
    ),
    landmark(
      'zhurong',
      'landing',
      [25.07, 109.93],
      ['Zhurong', "China's first rover on Mars, landed in 2021."],
      ['Ču-žung', 'Prvé čínske vozidlo na Marse, pristálo v roku 2021.'],
    ),
  ],

  Earth: [
    landmark(
      'canaveral',
      'launch',
      [28.57, -80.65],
      ['Cape Canaveral', 'People left for the Moon from here. Rockets start almost every week.'],
      ['Mys Canaveral', 'Odtiaľto odišli ľudia na Mesiac. Rakety štartujú takmer každý týždeň.'],
    ),
    landmark(
      'baikonur',
      'launch',
      [45.92, 63.34],
      ['Baikonur', 'Sputnik in 1957 and Yuri Gagarin in 1961 started here.'],
      ['Bajkonur', 'Štartoval tu Sputnik v roku 1957 aj Jurij Gagarin v roku 1961.'],
    ),
    landmark(
      'kourou',
      'launch',
      [5.24, -52.77],
      [
        "Europe's Spaceport",
        'In French Guiana, near the equator, where the turning Earth helps rockets most.',
      ],
      [
        'Európsky kozmodróm',
        'Vo Francúzskej Guyane pri rovníku, kde otáčanie Zeme pomáha raketám najviac.',
      ],
    ),
    landmark(
      'paranal',
      'observatory',
      [-24.63, -70.4],
      [
        'Paranal',
        'The Very Large Telescope in the Chilean desert, one of the driest places on Earth.',
      ],
      [
        'Paranal',
        'Veľmi veľký ďalekohľad (VLT) v čilskej púšti, na jednom z najsuchších miest Zeme.',
      ],
    ),
    landmark(
      'mauna-kea',
      'observatory',
      [19.82, -155.47],
      ['Mauna Kea', 'Telescopes at 4,200 m on Hawaii, above most of the clouds.'],
      ['Mauna Kea', 'Ďalekohľady vo výške 4 200 m na Havaji, nad väčšinou oblakov.'],
    ),
    landmark(
      'la-palma',
      'observatory',
      [28.76, -17.89],
      [
        'La Palma',
        'An island that dims its street lights by law to keep the sky dark for its telescopes.',
      ],
      [
        'La Palma',
        'Ostrov, ktorý zo zákona tlmí pouličné svetlá, aby mali jeho ďalekohľady tmavú oblohu.',
      ],
    ),
    landmark(
      'skalnate-pleso',
      'observatory',
      [49.19, 20.23],
      [
        'Skalnaté pleso',
        'A Slovak observatory in the High Tatras, known for the comets discovered there.',
      ],
      ['Skalnaté pleso', 'Slovenské observatórium vo Vysokých Tatrách, známe objavmi komét.'],
    ),
    landmark(
      'poloniny',
      'darkness',
      [49.05, 22.4],
      [
        'Poloniny',
        'A dark sky park in the east of Slovakia, one of the darkest corners of central Europe.',
      ],
      [
        'Poloniny',
        'Park tmavej oblohy na východe Slovenska, jeden z najtmavších kútov strednej Európy.',
      ],
    ),
    landmark(
      'namibrand',
      'darkness',
      [-25.04, 16.02],
      ['NamibRand', 'A desert reserve in Namibia where the Milky Way lights the night.'],
      ['NamibRand', 'Púštna rezervácia v Namíbii, kde noc osvetľuje Mliečna cesta.'],
    ),
    landmark(
      'mackenzie',
      'darkness',
      [-43.99, 170.46],
      ['Mackenzie', 'A dark sky reserve in New Zealand with a view of the southern sky.'],
      ['Mackenzie', 'Rezervácia tmavej oblohy na Novom Zélande s výhľadom na južnú oblohu.'],
    ),
    landmark(
      'tromso',
      'darkness',
      [69.65, 18.96],
      [
        'Tromsø',
        'Right below the ring of the northern lights. The Sun stays down for two months in winter.',
      ],
      ['Tromsø', 'Priamo pod pásom polárnej žiary. V zime tu Slnko dva mesiace nevyjde.'],
    ),
    landmark(
      'barringer',
      'crater',
      [35.03, -111.02, 1.2],
      ['Meteor Crater', 'About 50,000 years ago a piece of iron some 50 m across fell in Arizona.'],
      [
        'Barringerov kráter',
        'Asi pred 50 000 rokmi dopadol v Arizone kus železa veľký okolo 50 m.',
      ],
    ),
    landmark(
      'chicxulub',
      'crater',
      [21.4, -89.5, 180],
      [
        'Chicxulub',
        'The impact that ended the age of the dinosaurs 66 million years ago. The crater lies buried.',
      ],
      [
        'Chicxulub',
        'Náraz, ktorý pred 66 miliónmi rokov ukončil vek dinosaurov. Kráter leží pod zemou.',
      ],
    ),
    landmark(
      'ries',
      'crater',
      [48.89, 10.55, 24],
      ['Nördlinger Ries', 'A crater in Germany, 15 million years old, with a whole town inside.'],
      ['Nördlinger Ries', 'Kráter v Nemecku starý 15 miliónov rokov. Vnútri leží celé mesto.'],
    ),
  ],
};
