# API

## Outside data

Checked 2026-12-27 with live requests. No source needs a key.

| Source | For | Called from | Kept for |
| --- | --- | --- | --- |
| [CelesTrak](#celestrak) | Satellite orbits | Scheduled job | 6 hours |
| [Open-Meteo](#open-meteo) | Clouds, place search | Browser | The visit |
| [NOAA](#noaa) | Northern lights | Browser | The visit |
| [NASA JPL](#nasa-jpl) | Asteroids | Worker | 1 day |
| [NASA SDO](#nasa-pictures) | Picture of today's Sun | Browser | The hour |

### CelesTrak

`https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=csv`

The `visual` group holds the brightest satellites, about 150, among them the space stations ISS and CSS and the Hubble telescope.

`GROUP=last-30-days` holds the satellites of new launches, about 180. Only fresh Starlink trains are kept from it, one entry for each with the number of satellites in `TRAIN`. The rest works without it.

Rules from the [usage policy](https://celestrak.org/usage-policy.php):

- At most one download per update; the data changes every 2 hours. We fetch every 6 hours.
- CSV instead of JSON, which is about three times larger.
- After an error, stop instead of trying again: 50 failed requests within 2 hours lead to a block that only a person can lift. The job makes one attempt per group and run, asks for the second group only when the first has answered, and keeps the old data when it fails.
- Satellite numbers can have six digits, so the old TLE format is not used.

While developing, work with a saved file, not with the live address.

### Open-Meteo

| Address | For |
| --- | --- |
| `https://api.open-meteo.com/v1/forecast` with `hourly=…` (list in `src/app/data/weather.ts`), `timeformat=unixtime` | Clouds in three layers, felt temperature, wind, rain, visibility |
| `https://geocoding-api.open-meteo.com/v1/search` | Place search, with the time zone of each place |

[Terms](https://open-meteo.com/en/terms): free for non-commercial use, below 10,000 requests a day, 5,000 an hour and 600 a minute. It must be credited.

### NOAA

`https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json`

The Kp index in spans of three hours for the past week and the next three days, times in UTC without saying so. How far the lights reach follows NOAA's [table of latitudes](https://www.swpc.noaa.gov/content/tips-viewing-aurora). In the public domain.

`https://services.swpc.noaa.gov/json/ovation_aurora_latest.json`

Strength of the polar lights from 0 to 100 for every degree, about an hour ahead (900 kB, 90 kB compressed). Asked for only when the globe of the Earth is open. Values up to 4 are left out as noise.

### NASA JPL

`https://ssd-api.jpl.nasa.gov/cad.api` with `dist-max`, `date-min`, `date-max` ([documentation](https://ssd-api.jpl.nasa.gov/doc/cad.html))

Close approaches of asteroids. Values arrive as text in arrays, with the column names in `fields`. It sends no CORS header, so the Worker asks for it, and Cloudflare keeps the answer for a day. The diameter is estimated from the brightness `h`, for a light (25%) and a dark (5%) surface.

### NASA pictures

`https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_HMIIC.jpg`: the Sun of the last hours, about 50 kB. It sends no CORS header, so it can only be shown. The figure disappears when it does not load.

Stored in the app, all free to use with credit:

| File | Source |
| --- | --- |
| `public/moon.webp` | [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720), NASA's Scientific Visualization Studio |
| `public/planets/mercury.webp` | PIA15162, NASA/Johns Hopkins APL/Carnegie Institution |
| `public/planets/venus.webp` | PIA23791, NASA/JPL-Caltech |
| `public/planets/mars.webp` | PIA00407, NASA/JPL/USGS |
| `public/planets/jupiter.webp` | PIA22946, NASA/JPL-Caltech/SwRI/MSSS |
| `public/planets/saturn.webp` | PIA11141, NASA/JPL/Space Science Institute |

Surfaces of the globes in `public/globes`, 4096 x 2048 pixels, longitude 0 in the middle:

| File | Source |
| --- | --- |
| `moon.webp` | [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720), NASA's Scientific Visualization Studio |
| `mars.webp` | Viking colour mosaic (MDIM 2.1, USGS) from [NASA Trek](https://trek.nasa.gov/mars/), 128 tiles joined, less blue |
| `lights.webp` | Black Marble from NASA GIBS, only its lights: the red part above 19% |
| `earth.webp` | Blue Marble from [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/) |

### USGS

Names, positions and sizes of places on the Moon and Mars are from the [Gazetteer of Planetary Nomenclature](https://planetarynames.wr.usgs.gov) (in the public domain), downloaded once on 2026-12-27. The texts are our own, in `src/app/explore/landmarks.ts`.

### Calendars

Google, Outlook, Microsoft 365 and Yahoo take an entry from a link (`src/app/calendar/calendar-links.ts`). Nothing is sent until the visitor chooses one. Their links are not an official interface and can change.

### JPL Horizons

`https://ssd.jpl.nasa.gov/api/horizons.api`, only for creating expected values in tests. The space station is `COMMAND='-125544'`; quantity 4 is direction and height at the place.

## Our endpoints

| Address | Status | Answer |
| --- | --- | --- |
| `GET /api/satellites` | Works | `{ "updated", "satellites" }`: time of the download and the orbits for `satellite.js`. Cached for 30 minutes. 503 before the first download |
| `GET /api/asteroids` | Works | The five closest approaches of the next 7 days: name, time, distance in km, limits of the estimated diameter in m. 502 when JPL does not answer |
| `GET /api/health` | Works | `{ "ok", "updated" }`. 503 when the satellites are missing or older than a day, for monitoring |
| `HEAD` on any of them | Works | The same without content, for monitors |
| Anything else under `/api/` | Works | 404 with `{ "error": "Not found" }` |
