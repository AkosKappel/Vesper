# Features

What each feature does and when it counts as working. Work items are in [BACKLOG.md](BACKLOG.md).

**Status:** Planned | In progress | Shipped. Shipped means deployed.

| Feature | Phase | Status | Backlog |
| --- | --- | --- | --- |
| [Place](#place) | 1 | Shipped | F-07 |
| [Passes](#passes) | 1 | Shipped | F-01, F-04 to F-06, F-08, V-05 |
| [Clouds](#clouds) | 2 | Shipped | V-02 |
| [Sky chart](#sky-chart) | 2 | Shipped | V-03, S-05 |
| [Verdict](#verdict) | 2 | Shipped | V-04 |
| [Moon and planets](#moon-and-planets) | 3 | Shipped | S-01, S-02 |
| [Timeline](#timeline) | 3 | Shipped | S-03 |
| [Asteroids](#asteroids) | 3 | Shipped | S-04 |
| [Coming nights and calendar](#coming-nights-and-calendar) | 4 | Shipped | L-01, L-02 |
| [Special events](#special-events) | 4 | Shipped | L-07 |
| [Live mode](#live-mode) | 4 | Shipped | L-08 |
| [Offline use](#offline-use) | 4 | Shipped | L-03 |
| [Northern lights](#northern-lights) | 4 | Shipped | L-09 |
| [Starlink trains](#starlink-trains) | 4 | Shipped | L-10 |
| [Space station now](#space-station-now) | 4 | Shipped | L-13 |
| [Share, find and remember a pass](#share-find-and-remember-a-pass) | 4 | Shipped | L-16 to L-18 |

## Place

Search by name, or use the device's location after a click. The place is in the URL, so a night can be shared, and it is remembered for the next visit.

- The last six places are listed on the search page and can be removed.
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

- The Moon, planets and about thirty bright stars stand behind the path, as they are when the satellite is highest. Only the brightest are named, where there is room.
- A pass that ends in the Earth's shadow has an open end point.
- A text describes the same path for those who cannot see it.

## Verdict

The headline: whether to go outside and when, for example "Step outside at 18:42. The space station passes high in the south. The sky should be clear."

- The rules are written by hand and unit tested, so every verdict can be explained.
- It never promises more than the data: uncertain clouds lead to a cautious sentence.

## Moon and planets

The Moon's phase, rise and set, and how much its light disturbs. The five planets visible to the eye: when, where and how high.

## Timeline

The night from sunset to sunrise on one axis: twilight, darkness, clouds, passes, Moon and planets.

- On a phone each row has its words above its bar.
- The words say everything the bars show, so a screen reader misses nothing.

## Asteroids

The five closest of the next 7 days, with distance in Moon distances and an estimated size. Clearly marked as not visible to the eye, and without drama.

## Coming nights and calendar

The best space station pass of each of the next five nights with its clouds, and an `.ics` file for any of them, with a reminder ten minutes before.

- Predictions become less exact with every day, and the page says so.
- The best of these nights is marked, by height and clouds. None is marked when all are covered.

## Special events

Eclipses up to a year ahead, meteor showers and close pairs of the Moon and planets within 60 days. Only what can be seen from the place.

- The number of meteors is the one for a perfect sky, and the text says so.
- A solar eclipse carries a warning about eye protection.
- The dates of the meteor showers come from the 2027 calendar of the International Meteor Organization. They repeat each year within about a day.

## Live mode

A countdown to the chosen pass. While it lasts, a dot moves along the path and a sentence says where to look at that second.

## Offline use

The app can be installed and opens without a connection. The night is then calculated from the last saved orbits and forecast, and the footer says so.

## Northern lights

A sentence below the headline and a row in the timeline, only when they are possible in the dark at the place. In the southern hemisphere they are called southern lights.

- Without a forecast nothing is said.

## Starlink trains

A freshly launched chain of Starlink satellites counts as one bright pass, with the number of satellites. It is recommended before planets, but after a space station.

- A launch that has already spread out does not count.

## Space station now

A world map with the space station, its next trip around the Earth, the night side and the place, and how far away it is.

## Share, find and remember a pass

- **Share:** the device's share menu, or the link is copied. The link opens that pass.
- **Find:** on a phone, an arrow leads to the satellite or to where it will appear.
- **Remember:** after a bright pass the page asks whether it was seen, and keeps a list in the browser.
- One or two sentences explain what the best known satellites are.
