import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import answer from '../../../public/stars.json';
import { StarCatalogue, starResource } from '../data/stars';
import { EN } from '../language/en';
import { SK } from '../language/sk';
import { isUp, sceneAt, whereText } from './sky-scene';

const BRATISLAVA = { latitude: 48.148, longitude: 17.107 };
const NIGHT = new Date('2026-12-27T21:30:00Z');

describe('sceneAt', () => {
  let catalogue: StarCatalogue;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const resource = TestBed.runInInjectionContext(starResource);
    TestBed.tick();
    TestBed.inject(HttpTestingController).expectOne('/stars.json').flush(answer);
    await new Promise((resolve) => setTimeout(resolve));
    catalogue = resource.value()!;
  });

  it('knows the winter sky of Bratislava', () => {
    const { objects } = sceneAt(NIGHT, BRATISLAVA, catalogue, EN, 'en');
    const find = (id: string) => objects.find((object) => object.id === id)!;

    expect(whereText(find('Ori'), '22:30', EN)).toBe('At 22:30 high in the south.');
    expect(whereText(find('Polaris'), '22:30', EN)).toBe('At 22:30 halfway up in the north.');
    expect(whereText(find('Cru'), '22:30', EN)).toBe('Below the horizon at 22:30.');
    expect(find('Rigel').detail).toBe(
      'Star in the constellation Orion. One of the brightest stars.',
    );
    expect(isUp(find('Jupiter'))).toBe(true);
    expect(isUp(find('Venus'))).toBe(false);
  });

  it('names constellations in Slovak', () => {
    const { objects } = sceneAt(NIGHT, BRATISLAVA, catalogue, SK, 'sk');

    expect(objects.find(({ id }) => id === 'UMa')).toMatchObject({
      name: 'Veľká medvedica',
      detail: 'Súhvezdie, latinsky Ursa Major.',
    });
  });

  it('is complete', () => {
    expect(catalogue.constellations).toHaveLength(88);
    expect(catalogue.constellations.every(({ slovak, lines }) => slovak && lines.length)).toBe(
      true,
    );
  });
});
