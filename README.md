# Vesper

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Author: **Ákos Kappel**

See what is worth looking up for tonight. Pick a place and Vesper shows when the space station crosses your sky, which planets are up, where to look, and whether the clouds will let you see them. In English and Slovak, and without a connection too.

- **Tonight:** a clear answer, the path of each pass, planets, weather by the hour and the best of the coming nights
- **Sky map:** stars, planets and comets, for tonight or any day since 1900, such as a birthday
- **Moon and Sun:** what to look at on the Moon, golden hour, and the sunspots of today
- **Eclipses:** how the coming ones will look from your place, minute by minute
- **Globes:** the Moon, Mars and the Earth to turn, with city lights, polar lights, the shadow that makes satellites fade, and photos of the landings
- **Crossings:** when and where the space station flies in front of the Moon or the Sun
- **What was that light?** Say what you saw and when, and learn whether it was the space station, a planet or a plane
- **Asteroids:** how close, how large and how fast they pass these weeks
- **Solar system:** where the planets are and when each is at its best

![The path of the space station over the horizon, with the Moon, Venus and bright stars](docs/images/tonight.png)

![The Earth at night with city lights, polar lights and the path of the space station](docs/images/globe.png)

**Live:** [vesper.akoskappel.dev](https://vesper.akoskappel.dev)

## Stack

Angular with signals and no zone.js, TypeScript and Tailwind CSS. A small Cloudflare Worker serves the app and its API. The orbits are calculated in the browser, in a Web Worker. three.js draws the globes and is loaded only for them.

## Run it

Needs Node.js 24 and pnpm.

```bash
pnpm install
pnpm dev
```

| Command | Does |
| --- | --- |
| `pnpm dev` | Angular development server; passes `/api` on to `pnpm dev:api` |
| `pnpm dev:api` | The Worker on port 8787; needs `pnpm build` once |
| `pnpm preview` | Builds the app and serves it with the Worker, as in production |
| `pnpm check` | Prettier and ESLint; `pnpm check:fix` repairs what it can |
| `pnpm typecheck` | Cloudflare types and TypeScript |
| `pnpm test` | Unit tests of the app and the Worker |
| `pnpm test:e2e` | Journeys in a browser with accessibility checks; needs `pnpm build` first |

## Documentation

Everything about the project is in [docs](docs/README.md): specification, roadmap, architecture and decisions.

## Data

- Satellite orbits: [CelesTrak](https://celestrak.org)
- Weather and place names: [Open-Meteo](https://open-meteo.com)
- Asteroids and comets: [NASA JPL](https://ssd-api.jpl.nasa.gov)
- Polar lights, sunspots and flares: [NOAA](https://www.swpc.noaa.gov)
- The Moon, Mars, the Earth, planets and today's Sun: [NASA](https://www.nasa.gov) and [USGS](https://planetarynames.wr.usgs.gov)
- World map: [Natural Earth](https://www.naturalearthdata.com)
- Stars and constellations: [d3-celestial](https://github.com/ofrohn/d3-celestial) ([licence](public/sky-data-license.txt))

## License

[MIT](LICENSE)
