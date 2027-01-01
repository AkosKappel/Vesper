# Architecture

As of 2026-12-27. Correct this document in the same commit as the code.

## Overview

```mermaid
flowchart LR
  subgraph browser["Browser"]
    app["Angular app"] <-->|place, night| calc["Web Worker<br>orbits, Sun, visibility"]
  end
  app -->|/api| worker["Cloudflare Worker"]
  worker --> kv[("KV")]
  cron["Scheduled job"] --> kv
  cron --> celestrak["CelesTrak"]
  worker -->|cached for a day| jpl["NASA JPL"]
  app -->|weather, place search| meteo["Open-Meteo"]
  app -->|polar lights, Sun| noaa["NOAA"]
```

One Cloudflare Worker serves the app as static files and answers `/api/*`. For an address without a file it answers with the app, whose router shows the page, or with 404 when the address names a file ([DEC-26](DECISIONS.md#dec-26-the-worker-answers-for-missing-files)). The browser does the calculations.

- **Orbits in the browser:** the free plan allows 10 ms of processing per request, far too little. It also keeps the place on the visitor's device.
- **CelesTrak through a scheduled job:** it allows one download per update, however many visitors there are.
- **Open-Meteo directly:** it allows other sites to call it, and the limits then count per visitor.
- **NOAA directly:** it allows other sites to call it.
- **JPL through the Worker:** it does not allow browsers to call it.

## Where state lives

| State | Place |
| --- | --- |
| Place with its time zone | URL |
| Recent places, sightings, language, hidden layers of the globe | `localStorage` |
| Satellite data, clouds, asteroids, comets, news of the Sun | `httpResource` in a service |
| Passes and the verdict | Derived from the above with `computed` and `resource`, never stored |
| Satellite orbits on the server | KV, one entry |

This covers everything, so there is no separate state library. `localStorage` is used only through `storage.ts`, because it can be blocked or full, and the app then works without it.

## Code layout

Folders appear when they are needed.

```text
src/app/
  tonight/   main page and its sections
  sky-map/   the sky map: what is where (sky-scene.ts), drawing it (draw-sky.ts), moving it
  sky/       calculations: night, passes, visibility, verdict, events. No Angular, no network.
             calculations.worker.ts runs the slow ones in the Web Worker
  moon/      the Moon and Sun page, and the drawn Moon
  eclipse/   the page and the drawing of the coming eclipses
  asteroids/ the page of all asteroids nearby
  crossings/ the space station in front of the Moon and Sun
  light/     finding out what a light in the sky was (the comparison is sky/identify.ts)
  explore/   globes: landmarks.ts (places and texts), globe.ts (all of three.js), the page,
             and the solar system (planets.ts)
  about/     what the app is and where its data comes from
  layout/    header, footer, icons and the searchable list
  language/  English and Slovak texts, and the switch between them
  phone-aim.ts where the camera of a phone points
  place/     choosing, checking and remembering a place
  data/      services that fetch and check outside data
  calendar/  links to web calendars, the .ics file and the menu for both
worker/      the Cloudflare Worker: API and scheduled job
public/sw.js the service worker for offline use
e2e/         journeys in a browser, with saved satellites
```

## When a satellite is visible

All three must hold at the same moment:

1. It is at least 10 degrees above the horizon.
2. It is in sunlight, outside the Earth's shadow.
3. The Sun is at least 6 degrees below the horizon at the place.

The night is walked through in steps of 30 seconds for each satellite. Below the horizon, the steps a satellite needs at least to climb back up are skipped. The moments when a condition changes are then narrowed down to a second. A pass is a stretch of at least 30 seconds in which all three hold, so a satellite that crosses the shadow can have two.

The angles are geometric: bending of light in the air is ignored, which is less than 0.1 degrees at 10 degrees.

`satellite.js` provides the orbit, the direction seen from the place and the shadow.

## Dependencies

Agreed, added when first needed:

| Package | For | Phase |
| --- | --- | --- |
| `satellite.js` | Satellite orbits, sunlight and shadow | 1 |
| `astronomy-engine` | Sunset, twilight, Moon, planets, stars and eclipses | 1 |
| `three` | The globes, loaded only on their page ([DEC-22](DECISIONS.md#dec-22-threejs-for-the-globes-only)) | 7 |
| `@fontsource-variable/bricolage-grotesque` | The typeface | In use |
| `@playwright/test`, `@axe-core/playwright` | Journeys in a browser, accessibility | 4, only for tests |

`satellite.js` also carries a WebAssembly version that Vesper does not use. It refers to Node modules, which `externalDependencies` in `angular.json` leaves alone. The build contains two extra files that no page loads.

The sky chart is plain SVG, the sky map a canvas ([DEC-18](DECISIONS.md#dec-18-the-sky-map-is-drawn-on-a-canvas)). It is loaded after the main page. There is no component or chart library.

## Risks

| ID | Risk | Plan |
| --- | --- | --- |
| RISK-1 | CelesTrak blocks by IP address, and Workers share their addresses with other customers | Two scheduled downloads in a row worked on 2026-12-28. Monitoring reports it when the data gets older than a day. If blocked, a scheduled GitHub Action or the home server fetches the file and writes it to KV |
| RISK-2 | CelesTrak has no brightness, and a list of standard magnitudes needs a clear licence | Without one, a small own table for the best known satellites; the others show no brightness |
| RISK-3 | The calculation is too slow on weak phones | Measured in F-06. If a real phone is too slow, coarser tracks for the fainter satellites, calculated when one is chosen |
| RISK-4 | The space station changes its orbit and predictions are off by minutes | Fresh data several times a day, its age shown, no exact times for distant days |

## Testing

- **Calculations:** unit tests with fixed times and saved orbit data. Expected values come from [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), which gives the direction of the space station and planets for any place, independently of our libraries. The limits are in [SPEC.md](SPEC.md#quality-bar).
- **Special cases:** midnight, a change to summer time, Longyearbyen in June and December, the southern hemisphere, the date line.
- **Worker:** unit tests with saved answers, failures and old data included.
- **Journeys:** Playwright with axe on the production build, on a desktop and a phone, with a fixed evening and saved answers. Lighthouse checks speed, accessibility and search engine basics in CI.

Tests never call the network.

## Security and privacy

- No accounts, cookies or secrets. None of the sources needs a key.
- The rounded coordinates go to Open-Meteo for the forecast and nowhere else. A calendar on the web gets them with the entry, when the visitor chooses it.
- NASA sees that a visitor opened the Moon and Sun page, because the picture of the Sun comes from there. NOAA sees that a visitor opened the app, not where.
- Sightings and recent places stay in the browser. The phone's orientation is read only after a tap and never leaves the page.
- The Worker calls fixed addresses only and never takes one from a request.
