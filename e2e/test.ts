import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, Page } from '@playwright/test';

export { expect };

/** The evening for which `satellites.json` was saved. */
export const EVENING = new Date('2026-12-27T17:00:00Z');
export const BRATISLAVA = '/?name=Bratislava&lat=48.15&lon=17.11&tz=Europe%2FBratislava';

const HOURS = Array.from(
  { length: 8 * 24 },
  (_, hour) => Date.UTC(2026, 11, 26) / 1000 + hour * 3600,
);

const PLACES = {
  results: [
    {
      id: 1,
      name: 'Bratislava',
      latitude: 48.148,
      longitude: 17.107,
      timezone: 'Europe/Bratislava',
      country: 'Slovakia',
    },
  ],
};

const ASTEROIDS = [
  {
    name: '2026 YP2',
    time: '2026-12-29T12:22:00Z',
    distance: 414_491,
    speed: 9.5,
    smallest: 10,
    largest: 23,
  },
];

const ALL_ASTEROIDS = [
  ...ASTEROIDS,
  {
    name: '2024 RR14',
    time: '2027-01-13T19:24:00Z',
    distance: 3_230_000,
    speed: 7.1,
    smallest: 150,
    largest: 340,
  },
  {
    name: '893859 (2016 VO1)',
    time: '2026-12-10T08:00:00Z',
    distance: 5_100_000,
    speed: 12.3,
    smallest: 60,
    largest: 130,
  },
];

const COMETS = [
  {
    name: 'C/2026 A2 (Bok)',
    eccentricity: 0.99766,
    perihelion: 1.93778,
    perihelionTime: 2461396.85,
    inclination: 82.306,
    node: 206.588,
    argument: 155.938,
    magnitude: 9.4,
    slope: 11.5,
  },
];

/** Saved answers instead of outside services, a fixed evening, and no errors in the console. */
export const test = base.extend<{ cloudCover: number }>({
  cloudCover: [0, { option: true }],
  page: async ({ page, context, cloudCover }, use) => {
    await context.route('https://api.open-meteo.com/**', (route) =>
      route.fulfill({
        json: { hourly: { time: HOURS, cloud_cover: HOURS.map(() => cloudCover) } },
      }),
    );
    await context.route('https://geocoding-api.open-meteo.com/**', (route) =>
      route.fulfill({ json: PLACES }),
    );
    await context.route('https://services.swpc.noaa.gov/**', (route) =>
      route.fulfill({ json: [{ time_tag: '2026-12-27T18:00:00', kp: 8 }] }),
    );
    await context.route('**/xray-flares-7-day.json', (route) =>
      route.fulfill({
        json: [{ max_time: '2026-12-26T14:05:00Z', max_class: 'X1.2', max_xrlong: 1.2e-4 }],
      }),
    );
    await context.route('**/solar_regions.json', (route) =>
      route.fulfill({
        json: [
          {
            observed_date: '2026-12-27',
            region: 4598,
            latitude: 17,
            longitude: 4,
            number_spots: 4,
            area: 90,
          },
        ],
      }),
    );
    await context.route('**/api/comets', (route) => route.fulfill({ json: COMETS }));
    await context.route('**/ovation_aurora_latest.json', (route) =>
      route.fulfill({ json: { coordinates: [[20, 68, 60]] } }),
    );
    await context.route('https://sdo.gsfc.nasa.gov/**', (route) =>
      route.fulfill({ path: 'public/icons/192.png' }),
    );
    await context.route('**/api/asteroids', (route) => route.fulfill({ json: ASTEROIDS }));
    await context.route('**/api/asteroids/all', (route) => route.fulfill({ json: ALL_ASTEROIDS }));
    await page.clock.install({ time: EVENING });

    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await use(page);
    expect(errors).toEqual([]);
  },
});

export async function expectAccessible(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);
}
