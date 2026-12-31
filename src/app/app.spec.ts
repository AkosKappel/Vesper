import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Language } from './language/language';
import { routes } from './app.routes';
import { Clock } from './clock';
import { Calculator } from './sky/calculator';
import { testPass } from './testing';

const BRATISLAVA = '/?name=Bratislava&lat=48.15&lon=17.11&tz=Europe%2FBratislava';
const NOW = new Date('2026-12-27T16:00:00Z');
const LATER = testPass({ at: '2026-12-27T18:19:00Z', top: 30 });

const ASTEROID = {
  name: '2026 YP2',
  time: '2026-12-29T12:22:00Z',
  distance: 414_491,
  speed: 9.5,
  smallest: 10,
  largest: 23,
};

const STORM = [{ time_tag: '2026-12-27T18:00:00', kp: 8.33 }];

describe('app', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    Element.prototype.scrollIntoView = () => undefined;
    const over = testPass({ at: '2026-12-27T15:45:00Z' });
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Clock, useValue: { now: signal(NOW), second: signal(NOW) } },
        {
          provide: Calculator,
          useValue: {
            run: async (name: string) => (name === 'passes' ? [over, testPass(), LATER] : []),
          },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function open(url: string) {
    const harness = await RouterTestingHarness.create(url);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    const button = (text: string) =>
      [...page.querySelectorAll('button')].find((item) => item.textContent?.includes(text));
    const settle = async () => {
      // The answers, the calculation and the page follow each other.
      for (let round = 0; round < 3; round++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
        http.match('/api/asteroids').forEach((request) => request.flush([ASTEROID]));
        http.match(({ url }) => url.includes('noaa')).forEach((request) => request.flush(STORM));
      }
      await harness.fixture.whenStable();
    };
    return { page, button, settle };
  }

  const answerClouds = (percent: number) =>
    http
      .expectOne(({ url }) => url.includes('open-meteo'))
      .flush({
        hourly: {
          time: [16, 17, 18, 19].map((hour) => Date.UTC(2026, 11, 27, hour) / 1000),
          cloud_cover: [percent, percent, percent, percent],
          apparent_temperature: [-1, -2.6, -3, -4],
        },
      });
  const answerSatellites = () =>
    http.expectOne('/api/satellites').flush({ updated: NOW.toISOString(), satellites: [] });

  it('asks for a place on the first visit and returns to it on the next', async () => {
    const { page } = await open('/');
    expect(page.querySelector('label')?.textContent).toBe('Town or city');

    await TestBed.inject(Router).navigateByUrl(BRATISLAVA);
    await TestBed.inject(Router).navigateByUrl('/');
    expect(TestBed.inject(Router).url).toContain('name=Bratislava');

    await TestBed.inject(Router).navigateByUrl('/?lat=999&lon=17&tz=UTC');
    expect(TestBed.inject(Router).url).toBe('/place');
  });

  it('answers with the best pass that is still to come', async () => {
    const { page, settle } = await open(BRATISLAVA);
    answerSatellites();
    answerClouds(10);
    await settle();

    expect(page.querySelector('h1')?.textContent).toBe('Step outside at 17:42.');
    expect(page.querySelectorAll('app-pass-list li')).toHaveLength(2);
    expect(page.querySelector('app-pass-countdown')?.textContent).toContain('42:00');
    expect(page.textContent).toContain('It will feel like -3\u00a0°C outside.');
    expect(page.querySelector('app-asteroids')?.textContent).toContain('1.1 times as far');
    expect(page.textContent).toContain('Possible from 19:00 to 22:00, low in the north.');
  });

  it('explains the pass that is chosen', async () => {
    const { page, button, settle } = await open(BRATISLAVA);
    answerSatellites();
    answerClouds(10);
    await settle();

    button('19:19')?.click();
    await settle();

    expect(button('19:19')?.getAttribute('aria-pressed')).toBe('true');
    expect(page.textContent).toContain('Look west at 19:19.');
  });

  it('still lists passes when the forecast fails', async () => {
    const { page, settle } = await open(BRATISLAVA);
    answerSatellites();
    http
      .expectOne(({ url }) => url.includes('open-meteo'))
      .flush('', { status: 500, statusText: 'Error' });
    await settle();

    expect(page.querySelector('h1')?.textContent).toBe('Step outside at 17:42.');
    expect(page.textContent).toContain('Clouds unknown');
  });

  it('offers another try when the satellites fail', async () => {
    const { page, button, settle } = await open(BRATISLAVA);
    answerClouds(10);
    http.expectOne('/api/satellites').flush('', { status: 503, statusText: 'Unavailable' });
    await settle();
    expect(page.querySelector('h1')?.textContent).toBe('No answer from the sky.');

    button('Try again')?.click();
    await new Promise((resolve) => setTimeout(resolve));
    answerSatellites();
    await settle();

    expect(page.querySelector('h1')?.textContent).toBe('Step outside at 17:42.');
  });

  it('changes the language everywhere and remembers it', async () => {
    const { page, settle } = await open(BRATISLAVA);
    answerSatellites();
    answerClouds(10);
    await settle();

    TestBed.inject(Language).choose('sk');
    await settle();

    expect(page.querySelector('h1')?.textContent).toBe('Vyjdi von o 17:42.');
    expect(document.documentElement.lang).toBe('sk');
    expect(document.title).toBe('Dnes v noci | Vesper');
    expect(localStorage.getItem('language')).toBe('sk');
  });

  it('opens the pass of a shared link, although newer orbits moved it a little', async () => {
    const minute = LATER.start.time.getTime() / 60_000 + 2;
    const { button, settle } = await open(`${BRATISLAVA}&pass=25544-${minute}`);
    answerSatellites();
    answerClouds(10);
    await settle();

    expect(button('19:19')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('asks about the last pass and remembers that it was seen', async () => {
    const { page, button, settle } = await open(BRATISLAVA);
    answerSatellites();
    answerClouds(10);
    await settle();
    const sightings = () => page.querySelector('app-sightings')?.textContent;
    expect(sightings()).toContain('Space station, 16:45. Did you see it?');

    button('I saw it')?.click();
    await settle();

    expect(sightings()).not.toContain('Did you see it?');
    expect(sightings()).toContain('Sunday 27 December, 16:45, Bratislava');
  });
});
