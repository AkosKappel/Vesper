import { positionOf } from './bodies';
import { horizonCircle, projection, skyAt, toDirection, toVector, View } from './dome';
import { lightsAt } from './lights';

const BRATISLAVA = { latitude: 48.148, longitude: 17.107 };
const TIME = new Date('2026-12-28T02:20:00Z');
const SIZE = { width: 800, height: 600 };
const SOUTH: View = { azimuth: 180, altitude: 30, field: 100 };

describe('skyAt', () => {
  it('agrees with the positions of the sky chart', () => {
    const sirius = lightsAt(TIME, BRATISLAVA).find(({ name }) => name === 'Sirius')!;
    const { azimuth, altitude } = toDirection(skyAt(TIME, BRATISLAVA)(101.287, -16.716));

    // The chart leaves out how the Earth's axis has turned since 2000.
    expect(Math.abs(azimuth - sirius.azimuth)).toBeLessThan(0.6);
    expect(Math.abs(altitude - sirius.altitude)).toBeLessThan(0.6);
  });

  it('works on the southern hemisphere', () => {
    const cross = toDirection(skyAt(TIME, { latitude: -33.87, longitude: 151.21 })(186.65, -63.1));

    expect(cross.altitude).toBeGreaterThan(5);
    expect(cross.azimuth).toBeGreaterThan(130);
    expect(cross.azimuth).toBeLessThan(230);
  });
});

describe('projection', () => {
  const project = projection(SOUTH, SIZE);

  it('puts the direction of view in the middle, west to the right and up above', () => {
    const middle = project(toVector(SOUTH))!;
    expect([middle.x, middle.y].map(Math.round)).toEqual([400, 300]);

    expect(project(toVector({ azimuth: 200, altitude: 30 }))!.x).toBeGreaterThan(400);
    expect(project(toVector({ azimuth: 180, altitude: 50 }))!.y).toBeLessThan(300);
    expect(project(toVector({ azimuth: 0, altitude: -30 }))).toBeNull();
  });

  it('shows the whole field from edge to edge', () => {
    const level = projection({ azimuth: 0, altitude: 0, field: 100 }, SIZE);

    expect(level(toVector({ azimuth: 50, altitude: 0 }))!.x).toBeCloseTo(800);
  });

  it('draws the horizon where its points are', () => {
    const { x, y, radius } = horizonCircle(SOUTH, SIZE);

    for (const azimuth of [120, 180, 250]) {
      const point = project(toVector({ azimuth, altitude: 0 }))!;
      expect(Math.hypot(point.x - x, point.y - y)).toBeCloseTo(radius);
    }
    const moon = project(toVector(positionOf('Moon', TIME, BRATISLAVA)))!;
    expect(Math.hypot(moon.x - x, moon.y - y)).toBeLessThan(radius);
  });
});
