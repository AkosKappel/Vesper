# Features

What each feature does and when it counts as working. Work items are in [BACKLOG.md](BACKLOG.md).

**Status:** Planned | In progress | Shipped. Shipped means deployed.

| Feature | Phase | Status | Backlog |
| --- | --- | --- | --- |
| [Place](#place) | 1 | In progress | F-07 |
| [Passes](#passes) | 1 | In progress | F-01, F-04 to F-06, F-08, V-05 |
| [Clouds](#clouds) | 2 | In progress | V-02 |
| [Sky chart](#sky-chart) | 2 | In progress | V-03, S-05 |
| [Verdict](#verdict) | 2 | In progress | V-04 |
| [Night vision](#night-vision) | 2 | In progress | V-06 |
| [Moon and planets](#moon-and-planets) | 3 | Planned | S-01, S-02 |
| [Timeline](#timeline) | 3 | Planned | S-03 |
| [Asteroids](#asteroids) | 3 | Planned | S-04 |
| [Coming nights and calendar](#coming-nights-and-calendar) | 4 | Planned | L-01, L-02 |

## Place

Search by name, or use the device's location after a click. The place is in the URL, so a night can be shared, and it is remembered for the next visit.

- The location is asked for only after a click. Refusing it leads back to the search.
- Coordinates are rounded to two decimals (about a kilometre) before they enter the URL or leave the browser.
- An invalid place in the URL leads to the search, not to an error.

## Passes

Satellites that can be seen from the place tonight, in order of time. The space stations come first; the many fainter satellites are folded away below them. Finished passes disappear.

- Each shows when it appears, where, how high it climbs, where it disappears and for how long it is visible.
- A satellite that fades in the middle of the sky says so: it entered the Earth's shadow. One that lights up there says so too.
- Only passes that reach at least 10 degrees above the horizon count.
- The age of the orbit data is shown. Data older than three days carries a warning.
- A night without passes says so and is not an error.

## Clouds

The forecast for the hour of each pass, in words: clear, some clouds, probably hidden.

- Without a forecast the passes are still listed, with a note that the clouds are unknown.

## Sky chart

The horizon as you see it when facing the pass, with compass points below and height upwards. It shows the path of the chosen pass and the times when it appears, is highest and is gone.

- A pass that ends in the Earth's shadow has an open end point.
- A text describes the same path for those who cannot see it.

## Verdict

The headline: whether to go outside and when, for example "Step outside at 18:42. The space station passes high in the south. The sky should be clear."

- The rules are written by hand and unit tested, so every verdict can be explained.
- It never promises more than the data: uncertain clouds lead to a cautious sentence.

## Night vision

Everything in dim red, so the eyes stay used to the dark. One tap turns it on, and it is remembered.

- No white or blue light remains, images and form controls included.

## Moon and planets

The Moon's phase, rise and set, and how much its light disturbs. The five planets visible to the eye: when, where and how high.

## Timeline

The night from sunset to sunrise on one axis: twilight, darkness, clouds, passes, Moon and planets.

- On a phone it runs from top to bottom.
- It can be read as a list by a screen reader.

## Asteroids

Close approaches of the week, with distance in Moon distances and an estimated size. Clearly marked as not visible to the eye, and without drama.

## Coming nights and calendar

The best passes of the next days, and an `.ics` file for any of them.

- Predictions become less exact with every day, and the page says so.
