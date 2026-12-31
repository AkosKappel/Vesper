import { LANDMARKS } from './landmarks';
import { MISSIONS } from './missions';

describe('MISSIONS', () => {
  const landings = [...LANDMARKS.Moon, ...LANDMARKS.Mars].filter(({ kind }) => kind === 'landing');

  it.each(Object.entries(MISSIONS))('%s belongs to a landing and is complete', (id, mission) => {
    expect(landings.map((place) => place.id)).toContain(id);
    expect(mission.landed.getTime()).not.toBeNaN();
    expect(mission.photos.length).toBeGreaterThan(0);
    for (const { caption, credit } of mission.photos) {
      expect(credit).toMatch(/^NASA/);
      for (const words of [caption.en, caption.sk]) expect(words).toMatch(/\.$/);
    }
  });
});
