# Vesper

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Author: **Ákos Kappel**

See what is worth looking up for tonight. Pick a place and Vesper shows when the space station crosses your sky, which planets are up, where to look, and whether the clouds will let you see them. A map of the whole sky helps to find the rest. In English and Slovak, and without a connection too.

![The path of the space station over the horizon, with the Moon, Venus and bright stars](docs/images/tonight.png)

**Live:** [vesper.akoskappel.dev](https://vesper.akoskappel.dev)

## Stack

Angular with signals and no zone.js, TypeScript and Tailwind CSS. A small Cloudflare Worker serves the app and its API. The orbits are calculated in the browser.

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
- Asteroids: [NASA JPL](https://ssd-api.jpl.nasa.gov)
- Northern lights: [NOAA](https://www.swpc.noaa.gov)
- World map: [Natural Earth](https://www.naturalearthdata.com)
- Stars and constellations: [d3-celestial](https://github.com/ofrohn/d3-celestial) ([licence](public/sky-data-license.txt))

## License

[MIT](LICENSE)
