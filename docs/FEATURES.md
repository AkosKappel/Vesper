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
| [Asteroids](#asteroids) | 3, 7 | Shipped | S-04, G-11 |
| [Coming nights and calendar](#coming-nights-and-calendar) | 4 | Shipped | L-01, L-02 |
| [Special events](#special-events) | 4 | Shipped | L-07 |
| [Live mode](#live-mode) | 4 | Shipped | L-08 |
| [Offline use](#offline-use) | 4 | Shipped | L-03 |
| [Northern lights](#northern-lights) | 4 | Shipped | L-09 |
| [Starlink trains](#starlink-trains) | 4 | Shipped | L-10 |
| [Space station now](#space-station-now) | 4 | Shipped | L-13 |
| [Share, find and remember a pass](#share-find-and-remember-a-pass) | 4 | Shipped | L-16 to L-18 |
| [Weather by the hour](#weather-by-the-hour) | 5 | Shipped | W-01 |
| [Sky map](#sky-map) | 5 | Shipped | W-02, G-03, G-05 |
| [Binoculars and camera](#binoculars-and-camera) | 5 | Shipped | W-03 |
| [Moon and Sun](#moon-and-sun) | 6 | Shipped | R-05, G-06 |
| [About](#about) | 6 | Shipped | R-03 |
| [Globes](#globes) | 7 | Shipped | G-01, G-02, G-04, G-08, G-10 |
| [Solar system](#solar-system) | 7 | Shipped | G-07 |
| [Eclipses](#eclipses) | 7 | Shipped | G-09 |
| [Crossings](#crossings) | 7 | Shipped | G-12 |
| [What was that light?](#what-was-that-light) | 7 | In progress | G-13 |

## Place

Search by name, or use the device's location after a click. The place is in the URL, so a night can be shared, and it is remembered for the next visit.

- A world map with the night side offers nine cities to start from.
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

Its own page at `/asteroids` holds all of the last 30 and the coming 60 days that come within 20 distances of the Moon.

- They can be ordered by date, distance, size and speed, and filtered by size and distance.
- A chart shows when and how close they come. The same is in the list, for those who cannot see it.
- The chosen one is drawn to scale beside a bus, a football pitch or the Eiffel Tower, with the smallest and the largest size it can have.
- Only the day is given: for an asteroid found recently the time can be hours off, sometimes days.

## Coming nights and calendar

The best space station pass of each of the next five nights with its clouds, and any of them can go into Google, Outlook, Microsoft 365 or Yahoo Calendar, or into any other as an `.ics` file with a reminder ten minutes before.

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

## Weather by the hour

What the night is like outside, in a few sentences: the clearest hours, thin clouds, rain, fog, cold and wind. A table with every hour is folded away below.

- The clearest hours are the longest stretch that is about as clear as the best hour. When every hour is covered, the text says so.
- Only the night counts, and only what is left of it.

## Sky map

The whole sky of the place on its own page: stars, constellations, Moon, planets and targets for binoculars.

- Drag, pinch, wheel, buttons or keys move it. A slider goes through the night, and "Now" follows the clock.
- The list is searched by typing, and forgives missing accents and small errors.
- A tap or the list tells what a light is and where it stands. The list holds only what is up and is the way in for those who cannot see the map.
- On a phone, the map can follow where the camera points.
- Stars down to magnitude 4.6, about what the eye sees outside a town. Twilight hides the faint ones.
- **Another day:** the sky of any day from 1900 to 2100, such as a birthday, with its own link to share.
- **Comets:** the five that will be brightest within a year, also below the horizon, because few are up. Each says whether it can be seen now by eye or with binoculars, when it should be best, and shows its way for the next 60 days. The brightness of comets is hard to predict, and the words stay careful.
- A link can name what to show and when (`show`, `at`).

## Binoculars and camera

For those who want more than the naked eye: the hours without Sun and Moon, the bright centre of the Milky Way, Jupiter's moons in their order, and up to four targets with their best time.

- The headline never recommends these.
- Jupiter's moons are drawn along one line. In truth they stand up to two radii of Jupiter above or below it.

## Moon and Sun

Its own page at `/moon`. The Moon is drawn as it hangs in the sky of the place, with the right side lit and the right tilt, for tonight or any of the next 30 days.

- About thirty places on it can be tapped. Each says what it is and how the Sun stands there. Craters and mountains in low light are recommended, because they stand out then.
- Phase in words, lit part, rise, highest point, set, distance and the next four phases.
- The Sun: length of the day and its change, sunrise and sunset, golden and blue hour, the next solstice or equinox, and today's picture by NASA.
- Polar day and polar night are said in words.
- Groups of sunspots are numbered on the picture and listed with their size next to the Earth. The strongest flare of the week stands below.
- After a flare of class M5 or stronger, a panel on the main page says for three days that polar lights may follow.
- The picture of the Sun carries a warning not to look at the Sun itself.

## About

What Vesper does, how it works, whose data it uses, what happens with the visitor's place, how exact it is and who made it.

## Globes

The Moon, Mars and the Earth to turn, at `/explore`, with seas, craters, volcanoes, landings, observatories and dark skies.

- Drag, pinch, wheel, buttons or keys move the globe. The searchable list leads to every place and is the way in for those who cannot see it.
- It can be lit as the Sun does right now. The Earth starts that way, with the lights of towns and the polar lights on its night side, the space station with its next flight, and the visitor's place.
- A menu switches places, city lights, polar lights, the flight path and the shadow on and off. The browser remembers it, and the text explains only what is shown.
- Up to twelve of tonight's passes can be chosen, also from the main page. The globe then turns to that time and shows the shadow of the Earth: the path is orange in sunlight and blue in the shadow, which is why a satellite lights up or fades.
- Names that would cover each other are left out until there is room.
- A link can name the world and the place (`world`, `show`).
- **Photos:** landings by NASA show their date, crew and length of stay or last signal, and up to three photos. They open on the whole screen and are turned by finger, arrow keys or buttons, each with its caption and credit. Landings of other countries have none, because no photos with a clear licence were looked for yet.
- Without WebGL the page says so, and the list still tells about every place.

## Solar system

The planets on their ways around the Sun, seen from above, at `/explore/planets`.

- A slider or the play button goes through the next two years, about the time Mars needs to come close again.
- A chosen planet is joined to the Earth by a line. The text says whether it stands in the evening or morning sky, how far away it is, how old its light is and when it can be seen best.
- Distances are drawn as square roots, and the page says that they are not true.

## Eclipses

How the eclipses of the next five years look from the place, minute by minute, at `/eclipses`. Reached from the special events and from the Moon and Sun page.

- The Sun is drawn as through eclipse glasses, the Moon with the shadow of the Earth on it, both turned as they hang in the sky of the place.
- A slider or the play button goes through the eclipse. A sentence says how much is covered and where to look. It opens at the deepest moment, or at the present one while the eclipse goes on.
- Only what is above the horizon counts: an eclipse can begin with the moonrise or end with the sunset, and the page says so.
- Every eclipse of the Sun carries a warning about eye protection. Only a total one names the minutes in which it is not needed.
- How red the Moon becomes cannot be predicted, and the page says so.
- A link can name the day of the eclipse (`day`).

## Crossings

When the space station flies in front of the Moon or the Sun, at `/crossings`. Linked from the Moon page and from the map of the space station.

- Only a strip a few kilometres wide sees a crossing. The page finds the closest spot in its middle, up to 150 km away, and says whether the place itself sees it too.
- Two weeks ahead. An orbit four days older moved the spots by about 1 km one day ahead and by 7 to 23 km after nine to thirteen days, so later ones are marked as uncertain.
- Crossings lower than 10 degrees, and those of a Moon less than 10% lit, are left out.
- A crossing of the Sun always comes with a warning about the solar filter.
- Every spot counts as if it lay at sea level. In high mountains the strip is up to two kilometres away from it.

## What was that light?

For someone who saw a light and wonders what it was, at `/light`. Linked from the main page.

- Asks what it did, when, where it stood, how high, and where it flew. Only the first two are needed. A phone can be pointed at the place instead of choosing it.
- **It flew:** compared with all passes around that time. A clock that is five minutes wrong or a direction that is 30 degrees off still fits, several such errors together do not. A train gets ten minutes, because it is long.
- **It stood still:** compared with the planets and the brightest stars. The Moon is left out, because everybody knows it.
- **It blinked or shot past:** answered without a calculation, as a plane or a shooting star.
- "Most likely" is said only about space stations, trains, planets and stars that fit well. Faint satellites are only "perhaps", and so is every planet or star without a direction. Up to three others that fit are listed.
- Without a match the page says what it may have been, and that thousands of fainter satellites are not followed.
- Goes back two days. The orbits are those of today, and fresh Starlink trains climb and spread within days.
- Twilight counts: space stations from a Sun 3 degrees below the horizon, other satellites from 6.
