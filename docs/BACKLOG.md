# Backlog

*Updated 2026-12-31*

| Priority | Meaning | Status | Meaning |
| --- | --- | --- | --- |
| 🔴 P1 | Needed to finish the phase | ⬜ To do | Not started |
| 🟠 P2 | Should be in the phase | 🚧 In progress | Being worked on |
| 🔵 P3 | Nice to have | ⛔ Blocked | Waits for something, named in the notes |
| | | ✅ Done | Finished, with the date |

IDs are permanent. When an item is done, set the status and add the date with a short note: what was done, what was decided and why. The next step is always named in [STATUS.md](STATUS.md).

## Phase 1: Foundation

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| F-00 | Repository, app and documentation | 🔴 P1 | ✅ Done | 2026-12-27. Angular without zone.js, Tailwind CSS, ESLint, Prettier, Vitest, a Worker with one placeholder answer. |
| F-01 | Satellite data job | 🔴 P1 | ✅ Done | 2026-12-27. Every 6 hours, one attempt, old data stays after a failure. Run once locally against the live address: 156 satellites. |
| F-02 | First deployment, settle RISK-1 | 🔴 P1 | ✅ Done | 2026-12-27: deployed. The first data was copied from a local download. 2026-12-28: the scheduled job at 00:17 UTC downloaded both files from CelesTrak and stored them, close to the processor time [limit](OPERATIONS.md#free-plan-limits). The next one at 06:17 UTC worked too. From now on monitoring watches it ([RISK-1](ARCHITECTURE.md#risks)): `/api/health` fails when the data is older than a day. |
| F-03 | GitHub repository and CI | 🔴 P1 | ✅ Done | 2026-12-27. Checks, browser tests and Lighthouse, then deployment from `main`. |
| F-04 | Night at a place | 🔴 P1 | ✅ Done | 2026-12-27. Checked against Horizons for Bratislava; polar day, polar night and bright summer nights are tested. |
| F-05 | Pass calculation | 🔴 P1 | ✅ Done | 2026-12-27. Two passes of the space station agree with Horizons within 5 seconds at start and end, the moment of leaving the shadow included. |
| F-06 | Calculate in a Web Worker | 🔴 P1 | 🚧 In progress | 2026-12-27: built. A December night in Bratislava with 156 satellites takes about 0.4 seconds on the development machine, after skipping steps far below the horizon, with identical results at five places. Left: measure on a real phone; the goal is one second. |
| F-07 | Choose a place | 🔴 P1 | ✅ Done | 2026-12-27. Search by name, or the device's location after a click. The time zone is part of the URL. |
| F-08 | List of tonight's passes | 🔴 P1 | ✅ Done | 2026-12-27. Space stations first, the many fainter satellites folded away (DEC-12). |
| F-09 | Security headers and content security policy | 🟠 P2 | ✅ Done | 2026-12-27. `public/_headers`. Scripts and styles only from the app itself, so Angular's inlined critical CSS is off: it needs an inline script. |

## Phase 2: First version

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| V-01 | Choose the visual direction | 🔴 P1 | ✅ Done | 2026-12-27. [Dusk](DESIGN.md#direction-dusk), approved by the owner. |
| V-02 | Clouds | 🔴 P1 | ✅ Done | 2026-12-27. Forecast of the hour nearest to the highest point. Passes stay when it fails. |
| V-03 | Sky chart | 🔴 P1 | ✅ Done | 2026-12-27. Panorama with path, times and a text equivalent. Shows passes that begin or end in the shadow. |
| V-04 | Verdict | 🔴 P1 | ✅ Done | 2026-12-27. A space station is preferred to fainter satellites, then height against clouds. |
| V-05 | Brightness | 🟠 P2 | ⛔ Blocked | 2026-12-27: no source of standard magnitudes with a clear licence was found, and values for single satellites differ between websites. The page shows none instead of guessing ([RISK-2](ARCHITECTURE.md#risks)). Waits for a source. |
| V-06 | Night vision | 🟠 P2 | ⛔ Removed | 2026-12-27. Built, then removed: the owner did not like it (DEC-16). |
| V-07 | Languages | 🔴 P1 | ✅ Done | 2026-12-27. English and Slovak in typed message files (DEC-13). Follows the browser, can be changed on every page and is remembered. |
| V-08 | End-to-end tests and Lighthouse in CI | 🟠 P2 | ✅ Done | 2026-12-27. Seven journeys on a desktop and a phone size, axe on every page, Lighthouse with at least 95 for speed and 100 for the rest. Saved satellites instead of live data. |

## Phase 3: The rest of the sky

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| S-01 | Moon | 🔴 P1 | ✅ Done | 2026-12-27. Phase, lit part, rising and setting, and whether its light hides faint stars. Agrees with Horizons. |
| S-02 | Planets | 🔴 P1 | ✅ Done | 2026-12-27. When each planet is at least 10 degrees high in the dark, brightest first, and what stands next to it. Agrees with Horizons. Without a space station the headline names the brightest planet (DEC-14). |
| S-03 | Timeline of the night | 🔴 P1 | ✅ Done | 2026-12-27. One row per light, with a sentence and a bar. Horizontal on phones too: the bars stay comparable and the page shorter. |
| S-04 | Asteroids | 🟠 P2 | ✅ Done | 2026-12-27. The five closest of the next 7 days from `/api/asteroids`, which Cloudflare keeps for a day. The section disappears when JPL does not answer. |
| S-05 | Stars on the sky chart | 🔵 P3 | ✅ Done | 2026-12-27. About thirty bright stars, the Moon and planets behind the path, at the moment the satellite is highest. Only the brightest are named, where there is room. |

## Phase 4: Planning and launch

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| L-01 | The coming nights | 🔴 P1 | ✅ Done | 2026-12-27. The best space station pass of the next five nights with its clouds. Later nights would promise more than the orbit data can hold. |
| L-02 | Calendar export | 🟠 P2 | ✅ Done | 2026-12-27. An `.ics` file with a reminder ten minutes before, for tonight's chosen pass and the coming nights. |
| L-03 | Install and offline use | 🟠 P2 | ✅ Done | 2026-12-27. Manifest, icons and a hand-written service worker of three rules (DEC-15). Checked without a connection: the whole night is still calculated. Not yet installed on a real phone. |
| L-04 | README with screenshots, case study | 🔴 P1 | ✅ Done | 2026-12-27: README with a screenshot. 2026-12-28: the case study is published as a [project page](https://akoskappel.dev/projects/vesper) in the portfolio. |
| L-05 | Monitoring | 🟠 P2 | ✅ Done | 2026-12-27: `/api/health` answers 503 when the satellite data is missing or older than a day. The owner added a monitor in UptimeRobot. It asks with HEAD, which was refused with 405: fixed, deployed, and the monitor runs. |
| L-06 | Search engines and sharing | 🟠 P2 | ✅ Done | 2026-12-27. Description, share image, canonical address, sitemap and `robots.txt`. The share texts are English only, because crawlers do not run the app. |
| L-07 | Special events and meteor showers | 🟠 P2 | ✅ Done | 2026-12-27. From ideas I-03 and I-05. Eclipses a year ahead, meteor showers from the calendar of the International Meteor Organization, close pairs of the Moon and planets within 60 days. Checked against Horizons and the calendar. |
| L-08 | Live mode | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-09. Countdown to the chosen pass, then a dot on the path and where to look at that second. |
| L-09 | Northern lights | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-06. NOAA's forecast of the Kp index and the magnetic latitude of the place. Appears only when there is a chance: in Slovakia from about Kp 7.5, in northern Norway every dark night. |
| L-10 | Fresh Starlink trains | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-07. A second CelesTrak group in the same scheduled job. A launch counts while most of its satellites fly within 30 degrees of the orbit, which lasts a few days. None on 2026-12-27: the last launch had spread over 80 degrees. |
| L-11 | Best night of the week | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-11. The coming night with the best space station pass, by height and clouds, is marked. The Moon does not count: it cannot hide a space station. |
| L-12 | How cold it will be | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-13. The felt temperature at the start of the chosen pass, so nobody freezes. Cloud layers were left out: how much each one hides would be a guess. |
| L-13 | Where the space station is now | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-10. A world map with the station, its next trip around the Earth, the night side and the visitor's place. The land is from Natural Earth (public domain), the map plain SVG. |
| L-14 | Recent places | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-12. The last six places on the search page, each can be removed. Remembered by itself instead of with a save button. |
| L-15 | About the satellite | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-15. One or two sentences for the space stations, Hubble, Starlink trains and rocket stages. Nothing that changes, such as who is on board. |
| L-16 | Share a pass | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-16. The device's share menu, or the link is copied. The link opens the same pass, also when newer orbits have moved it by up to ten minutes. |
| L-17 | My sightings | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-17. After a bright pass the page asks whether it was seen and keeps a list, in the browser only. Only for the space stations and Starlink trains. |
| L-18 | Point the phone at the sky | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-04. An arrow leads to the satellite, or to where it will appear. Phones only. Tested with made-up sensor values; a real iPhone and Android phone still have to confirm it. |

## Phase 5: The whole sky

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| W-01 | The night's weather by the hour | 🔴 P1 | ✅ Done | 2026-12-27. A few sentences, and a table of clouds in three layers, felt temperature, wind and rain folded away below. |
| W-02 | Sky map | 🔴 P1 | ✅ Done | 2026-12-27. Own page at `/sky`: drag, zoom, time slider, constellations with Slovak names, a list to find things, names on tap, the phone's compass. Drawn on a canvas, because more than a thousand lights move with the finger (DEC-18). |
| W-03 | With binoculars or a camera | 🟠 P2 | ✅ Done | 2026-12-27. Jupiter's moons (agree with Horizons), the hours without the Moon, the centre of the Milky Way, and up to four easy targets that open on the sky map. |

## Phase 6: After the owner's feedback

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| R-01 | Logo, colours and icons | 🔴 P1 | ✅ Done | 2026-12-27. Evening star above the horizon; a richer dusk with panels (DEC-19); own icons. |
| R-02 | Header, navigation and footer | 🔴 P1 | ✅ Done | 2026-12-27. The same on every page, with a bar at the bottom on phones. |
| R-03 | About page | 🟠 P2 | ✅ Done | 2026-12-27. |
| R-04 | Place page, searchable list, calendars | 🟠 P2 | ✅ Done | 2026-12-27. World map with cities, own accessible combobox, links to four web calendars. |
| R-05 | Moon and Sun page | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-02 as well: NASA's pictures of the planets stand in the timeline and on the sky map. |
| R-06 | Motion and accessibility | 🟠 P2 | ✅ Done | 2026-12-27. Page transitions, sections that rise, twinkling stars; skip link, focus on the new page, high contrast modes, axe on every page. |

## Phase 7: Explorer

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| G-01 | Names on the Moon | 🔴 P1 | ✅ Done | 2026-12-27. From idea I-18. On the drawn Moon, with the height of the Sun at each place. |
| G-02 | Globes of the Moon, Mars and the Earth | 🔴 P1 | ✅ Done | 2026-12-27. From idea I-18. three.js, on its own page only (DEC-22). |
| G-03 | The sky of any day | 🔴 P1 | ✅ Done | 2026-12-27. From idea I-19. Day and time at the place, 1900 to 2100, with a link to share. |
| G-04 | City lights, polar lights and tonight's satellites on the globe | 🔴 P1 | ✅ Done | 2026-12-27. From ideas I-21, I-22 and I-25. A chosen pass sets the globe to its time and shows the shadow of the Earth. |
| G-05 | Comets on the sky map | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-23. The five that will be brightest within a year, with their way for 60 days. Checked against JPL Horizons. None is bright now, and the text says so. |
| G-06 | Sunspot groups and strong flares | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-24. Numbered circles on the picture of the Sun, and a panel on the main page for three days after a flare of M5 or stronger. |
| G-07 | The solar system from above | 🟠 P2 | ✅ Done | 2026-12-27. From idea I-20, at `/explore/planets`. SVG instead of three.js: DEC-24. |
| G-08 | Switches for what a globe shows | 🟠 P2 | ✅ Done | 2026-12-27. Asked for by the owner. Under the zoom buttons, as on ordinary maps. |
| G-09 | Eclipses minute by minute | 🟠 P2 | ✅ Done | 2026-12-31. Chosen by the owner. Own page at `/eclipses` for the next five years. Position and size of the discs, and which eclipses a place sees, checked against JPL Horizons, NASA's catalogue and the US Naval Observatory. |
| G-10 | Photos and facts of landings | 🟠 P2 | ✅ Done | 2026-12-31. Chosen by the owner. Fourteen landings by NASA on the Moon and Mars. The photos are files in the app ([DEC-25](DECISIONS.md#dec-25-chosen-photos-in-the-app)). |
| G-11 | Asteroid page | 🟠 P2 | ✅ Done | 2026-12-31. Chosen by the owner. Own page at `/asteroids`: a month back and two ahead, with order, filters, a chart of the distances and a comparison of size. |
| G-12 | Space station in front of the Moon and Sun | 🟠 P2 | ✅ Done | 2026-12-31. Chosen by the owner. Own page at `/crossings`. At four spots found by it, JPL Horizons sees the station less than 0.011 degrees from the middle of the disc, within 0.8 seconds. |
| G-13 | What was that light? | 🟠 P2 | ✅ Done | 2027-01-01. Chosen by the owner. Own page at `/light`: what someone remembers of a light is compared with the passes, planets and bright stars of that moment. |

## Ideas

Not decided. The owner picks what moves into a phase. Sources marked "checked" answered on 2026-12-27 without a key and allow calls from the browser.

| ID | Idea | Value | Effort | Notes |
| --- | --- | --- | --- | --- |
| **Reasons to look up** | | | | |
| I-08 | Rocket launches | Medium | Medium | Launch Library 2 (checked). Few requests per hour are allowed, so through the scheduled job |
| **During the pass** | | | | |
| I-01 | Notification before a pass | High | Large | Web push needs stored subscriptions and a schedule per place. Calendar export (L-02) covers most of it |
| **Planning** | | | | |
| I-26 | Subscribed calendar | High | Medium | One address for a calendar app that always holds the coming passes. The Worker would calculate them, which may not fit into 10 ms |
| I-14 | Dark places nearby | Medium | Large | Needs a light pollution map with a suitable licence |
| **Learning and sharing** | | | | |

The others moved into phase 4.
