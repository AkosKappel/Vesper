import { findNights } from './nights';

describe('findNights', () => {
  it('starts with tomorrow and leaves out nights without darkness', () => {
    const request = { satellites: [], tonight: new Date('2026-12-27T18:00:00Z'), count: 3 };
    const starts = (latitude: number, tonight = request.tonight) =>
      findNights({ ...request, tonight, place: { latitude, longitude: 17 } }).map(({ night }) =>
        night.start.toISOString().slice(0, 10),
      );

    expect(starts(48)).toEqual(['2026-12-28', '2026-12-29', '2026-12-30']);
    expect(starts(70, new Date('2026-06-20T18:00:00Z'))).toEqual([]);
    // Polar night: each one lasts from noon to noon, and noon moves by some seconds.
    expect(starts(70, new Date('2026-12-27T10:52:50Z'))).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
    ]);
  });
});
