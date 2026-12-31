import type { LanguageCode } from '../language/language';

export interface Photo {
  /** Its number at NASA, also the name of the file in `public/photos`. */
  id: string;
  width: number;
  height: number;
  credit: string;
  caption: Record<LanguageCode, string>;
}

export interface Mission {
  landed: Date;
  /** Hours on the ground, for crews. */
  hours?: number;
  /** Those who walked there. */
  crew?: string[];
  /** Month of the last signal, null while it works. */
  lastSignal?: Date | null;
  photos: Photo[];
}

const photo = (
  id: string,
  [width, height]: [number, number],
  credit: string,
  en: string,
  sk: string,
): Photo => ({ id, width, height, credit, caption: { en, sk } });

/** Landings with free photos by NASA, by the id of their place in `LANDMARKS`. */
export const MISSIONS: Record<string, Mission> = {
  'apollo-11': {
    landed: new Date('1969-07-20'),
    hours: 22,
    crew: ['Neil Armstrong', 'Buzz Aldrin'],
    photos: [
      photo(
        'as11-40-5903',
        [1600, 1562],
        'NASA',
        'Buzz Aldrin, photographed by Neil Armstrong, who is reflected in the visor.',
        'Buzz Aldrin na fotke Neila Armstronga, ktorý sa odráža v jeho priezore.',
      ),
      photo(
        'as11-40-5875',
        [1547, 1600],
        'NASA',
        'Buzz Aldrin beside the flag. A rod along the top holds it up, because there is no wind.',
        'Buzz Aldrin pri vlajke. Hore ju drží tyč, lebo na Mesiaci nefúka vietor.',
      ),
      photo(
        'as11-40-5878',
        [1593, 1600],
        'NASA',
        'A footprint in the dust. Without wind and rain it can stay for millions of years.',
        'Odtlačok topánky v prachu. Bez vetra a dažďa tu môže ostať milióny rokov.',
      ),
    ],
  },
  'apollo-12': {
    landed: new Date('1969-11-19'),
    hours: 32,
    crew: ['Pete Conrad', 'Alan Bean'],
    photos: [
      photo(
        'as12-48-7134',
        [1600, 1600],
        'NASA',
        'An astronaut at the robot Surveyor 3. The lunar module stands on the horizon.',
        'Astronaut pri robote Surveyor 3. Na obzore stojí lunárny modul.',
      ),
      photo(
        'as12-46-6729',
        [1493, 1600],
        'NASA',
        'Alan Bean steps down from the ladder of the lunar module.',
        'Alan Bean zostupuje po rebríku lunárneho modulu.',
      ),
    ],
  },
  'apollo-14': {
    landed: new Date('1971-02-05'),
    hours: 34,
    crew: ['Alan Shepard', 'Edgar Mitchell'],
    photos: [
      photo(
        'as14-66-9232',
        [1571, 1600],
        'NASA',
        'Alan Shepard with the flag, and the shadow of the photographer.',
        'Alan Shepard s vlajkou a tieň fotografa.',
      ),
      photo(
        'as14-66-9306',
        [1540, 1600],
        'NASA',
        'The lunar module with the Sun mirrored in it.',
        'Lunárny modul, v ktorom sa zrkadlí Slnko.',
      ),
    ],
  },
  'apollo-15': {
    landed: new Date('1971-07-30'),
    hours: 67,
    crew: ['David Scott', 'James Irwin'],
    photos: [
      photo(
        'as15-86-11603',
        [1600, 1600],
        'NASA',
        'James Irwin at the first car on the Moon. Mount Hadley rises behind it.',
        'James Irwin pri prvom aute na Mesiaci. Za ním sa dvíha hora Hadley.',
      ),
      photo(
        'as15-88-11866',
        [1600, 1600],
        'NASA',
        'James Irwin salutes. Behind him stand the lunar module and the car.',
        'James Irwin salutuje. Za ním stojí lunárny modul a auto.',
      ),
    ],
  },
  'apollo-16': {
    landed: new Date('1972-04-21'),
    hours: 71,
    crew: ['John Young', 'Charles Duke'],
    photos: [
      photo(
        'as16-113-18339',
        [1600, 1600],
        'NASA',
        'John Young salutes in the middle of a jump. On the Moon he weighs only a sixth.',
        'John Young salutuje vo výskoku. Na Mesiaci váži iba šestinu.',
      ),
    ],
  },
  'apollo-17': {
    landed: new Date('1972-12-11'),
    hours: 75,
    crew: ['Eugene Cernan', 'Harrison Schmitt'],
    photos: [
      photo(
        'as17-134-20384',
        [1600, 1600],
        'NASA',
        'Harrison Schmitt at the flag, with the Earth high above it.',
        'Harrison Schmitt pri vlajke, vysoko nad ňou svieti Zem.',
      ),
      photo(
        'as17-147-22526',
        [1600, 1600],
        'NASA',
        'Eugene Cernan tries out the car before it is loaded.',
        'Eugene Cernan skúša auto, kým ho naložia.',
      ),
      photo(
        'as17-140-21496',
        [1544, 1600],
        'NASA',
        'A split boulder. Harrison Schmitt at its left edge shows how large it is.',
        'Puknutý balvan. Aký je veľký, ukazuje Harrison Schmitt pri jeho ľavom okraji.',
      ),
    ],
  },
  perseverance: {
    landed: new Date('2021-02-18'),
    lastSignal: null,
    photos: [
      photo(
        'pia24542',
        [1600, 1177],
        'NASA/JPL-Caltech/MSSS',
        'The rover photographed itself with the helicopter Ingenuity, the small dot on the left.',
        'Vozidlo sa odfotilo aj s vrtuľníkom Ingenuity, malou bodkou vľavo.',
      ),
      photo(
        'pia23727',
        [1600, 698],
        'NASA/JPL-Caltech/ASU/MSSS',
        'The rim of Jezero crater, four days after the landing.',
        'Okraj krátera Jezero štyri dni po pristátí.',
      ),
      photo(
        'pia24593',
        [1600, 1186],
        'NASA/JPL-Caltech',
        'The first colour photo from the air of another planet, taken by Ingenuity from 5 m.',
        'Prvá farebná fotka zo vzduchu na inej planéte. Ingenuity ju urobil z výšky 5 m.',
      ),
    ],
  },
  curiosity: {
    landed: new Date('2012-08-06'),
    lastSignal: null,
    photos: [
      photo(
        'pia20602',
        [1192, 1600],
        'NASA/JPL-Caltech/MSSS',
        'The rover in 2016, put together from many photos. The arm that held the camera is left out.',
        'Vozidlo v roku 2016, zložené z mnohých fotiek. Rameno, ktoré držalo kameru, na nich nie je.',
      ),
      photo(
        'pia19142',
        [1600, 819],
        'NASA/JPL-Caltech/MSSS',
        'At the foot of Mount Sharp in 2015, where the rover drilled into the rock.',
        'Na úpätí hory Mount Sharp v roku 2015, kde vozidlo vŕtalo do skaly.',
      ),
    ],
  },
  'viking-1': {
    landed: new Date('1976-07-20'),
    lastSignal: new Date('1982-11-11'),
    photos: [
      photo(
        'pia00381',
        [1439, 512],
        'NASA/JPL',
        'The first photo from the ground of Mars, taken minutes after the landing. On the right is a foot of the probe.',
        'Prvá fotka z povrchu Marsu, len pár minút po pristátí. Vpravo je noha sondy.',
      ),
    ],
  },
  pathfinder: {
    landed: new Date('1997-07-04'),
    lastSignal: new Date('1997-09-27'),
    photos: [
      photo(
        'pia00629',
        [1279, 959],
        'NASA/JPL',
        'The view from the lander: the large rock got the name Yogi, the small one on the left Barnacle Bill.',
        'Pohľad zo sondy: veľký kameň dostal meno Yogi, malý vľavo Barnacle Bill.',
      ),
      photo(
        'pia00998',
        [768, 481],
        'NASA/JPL',
        'What the rover Sojourner saw. Its wheel is at the lower left, Yogi at the top.',
        'Čo videlo vozidlo Sojourner. Vľavo dole je jeho koleso, hore Yogi.',
      ),
    ],
  },
  opportunity: {
    landed: new Date('2004-01-25'),
    lastSignal: new Date('2018-06-10'),
    photos: [
      photo(
        'pia06739',
        [1024, 1024],
        'NASA/JPL',
        'The rover photographs its own shadow in Endurance crater.',
        'Vozidlo fotí vlastný tieň v kráteri Endurance.',
      ),
    ],
  },
  spirit: {
    landed: new Date('2004-01-04'),
    lastSignal: new Date('2010-03-22'),
    photos: [
      photo(
        'pia17760',
        [1600, 900],
        'NASA/JPL-Caltech/Cornell',
        'The view to the south from Husband Hill, which the rover climbed in 2005.',
        'Pohľad na juh z kopca Husband Hill, na ktorý vozidlo vyšlo v roku 2005.',
      ),
    ],
  },
  phoenix: {
    landed: new Date('2008-05-25'),
    lastSignal: new Date('2008-11-02'),
    photos: [
      photo(
        'pia10910',
        [512, 1024],
        'NASA/JPL-Caltech/University of Arizona/Texas A&M University',
        'A trench that the probe dug, with white ice in it.',
        'Ryha, ktorú sonda vyhĺbila, a v nej biely ľad.',
      ),
    ],
  },
  insight: {
    landed: new Date('2018-11-26'),
    lastSignal: new Date('2022-12-15'),
    photos: [
      photo(
        'pia22876',
        [1600, 912],
        'NASA/JPL-Caltech',
        'The probe ten days after the landing, with clean solar panels.',
        'Sonda desať dní po pristátí, s čistými solárnymi panelmi.',
      ),
      photo(
        'pia25287',
        [1600, 960],
        'NASA/JPL-Caltech',
        'Its last photo of itself, from April 2022. The dust took its power away.',
        'Posledná fotka samej seba z apríla 2022. Prach ju pripravil o energiu.',
      ),
    ],
  },
};
