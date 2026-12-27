import { auroraDuring } from './aurora';

const at = (hour: number) => new Date(Date.UTC(2026, 11, 27, hour));
const DARK = { start: at(16), end: at(30) };
const BRATISLAVA = { latitude: 48.15, longitude: 17.11 };
const TROMSO = { latitude: 69.65, longitude: 18.96 };
const forecast = (...kp: number[]) =>
  kp.map((value, index) => ({ start: at(15 + index * 3), end: at(18 + index * 3), kp: value }));

describe('auroraDuring', () => {
  it('is overhead in northern Norway on a calm night', () => {
    expect(auroraDuring(DARK, TROMSO, forecast(1, 1))).toEqual({
      start: at(16),
      end: at(21),
      overhead: true,
      southern: false,
    });
  });

  it('needs a strong storm in Slovakia and tells its hours', () => {
    expect(auroraDuring(DARK, BRATISLAVA, forecast(5, 6, 6))).toBeNull();
    expect(auroraDuring(DARK, BRATISLAVA, forecast(5, 8, 4))).toEqual({
      start: at(18),
      end: at(21),
      overhead: false,
      southern: false,
    });
  });

  it('knows the southern lights and ignores storms by day', () => {
    const hobart = { latitude: -42.88, longitude: 147.33 };

    expect(auroraDuring(DARK, hobart, forecast(7))?.southern).toBe(true);
    expect(auroraDuring({ start: at(20), end: at(22) }, hobart, forecast(8))).toBeNull();
  });
});
