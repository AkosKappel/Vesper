import { TestBed } from '@angular/core/testing';
import { Language } from './language/language';
import { Place, recentPlaces, rememberPlace } from './place/place';

const PLACE: Place = { name: 'Košice', latitude: 48.71, longitude: 21.26, timeZone: 'UTC' };

describe('without storage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('starts and changes the language when storage is blocked', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });

    const language = TestBed.inject(Language);
    language.choose('sk');
    expect(language.code()).toBe('sk');
    expect(recentPlaces()).toEqual([]);
  });

  it('opens a place when storage is full', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });

    expect(() => rememberPlace(PLACE)).not.toThrow();
  });
});
