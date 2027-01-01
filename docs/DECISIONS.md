# Decisions

Newest last. A changed decision keeps its entry and points to the one that replaces it.

## DEC-01: What to build

2026-12-27, owner. An app that says what can be seen in the sky tonight. Browsers for countries, books and NASA pictures were considered; they mostly display what an API returns, which other projects of the owner already show.

## DEC-02: Name

2026-12-27, owner. **Vesper**, at `vesper.akoskappel.dev`. Unrelated software uses the name too, which is acceptable for a non-commercial portfolio project. Trademarks were not checked.

## DEC-03: Angular

2026-12-27, owner. The one major framework missing from the owner's projects. Signals suit an app in which place and time drive everything on the page.

## DEC-04: Cloudflare Workers

2026-12-27, owner. App, API and scheduled job in one free project, independent of the home server. Cloudflare Pages has no scheduled jobs, GitHub Pages no backend.

## DEC-05: No server rendering

2026-12-27. The page depends on the visitor's place and the current time, so a server could only render a frame. The free plan's 10 ms per request would also be tight.

## DEC-06: Wrangler instead of the `cf` CLI

2026-12-27. Movie Night uses Cloudflare's newer `cf`. Its Angular support covers only static files, and Vesper also needs its own Worker code. Look again when that changes.

## DEC-07: ESLint and Prettier

2026-12-27, asked by the owner. `angular-eslint` also checks the HTML templates, accessibility included. Oxlint is much faster but [cannot check Angular templates yet](https://oxc.rs/compatibility), and running both would mean two tools for a small project. Prettier is what the Angular CLI sets up.

## DEC-08: No NASA key

2026-12-27. The first idea used `api.nasa.gov`, which needs a key. JPL offers the asteroid data without one, so the app has no secrets.

## DEC-09: Documentation tracked in Git

2026-12-27. The same set of documents as in Movie Night, so that a new session can start from the repository alone.

## DEC-10: English and Slovak

2026-12-27, owner. Two languages are enough for now.

## DEC-11: Dusk

2026-12-27. The owner asked for orange as the primary colour with darker secondary ones, or something better. Orange became the light on the horizon, and the dark colours the sky around it. One direction was built in the app instead of several throwaway prototypes, because the wish was clear.

The sky chart is a panorama of the horizon, not the round chart that was planned: it answers "where do I look" without explanation.

## DEC-12: Space stations first

2026-12-27. A winter night has about 140 visible passes, nearly all of them faint. The space stations are what people go outside for, so the headline prefers them and the others are folded away. Look again when brightness is known (V-05).

## DEC-13: Own typed message files

2026-12-27. Each language is one TypeScript file with the same shape, `src/app/language/en.ts` and `sk.ts`, and the build fails when a text is missing. Whole sentences are functions, because Slovak needs different cases ("na sever", "na severe").

Angular's own localisation builds one app per language and reloads the page to change it. A runtime library, or Paraglide as in Movie Night, would add a dependency or build step for two short files. Look again when there are more languages or outside translators.

Addresses carry no language: a shared link opens in the reader's own.

## DEC-14: Planets before faint satellites

2026-12-27. The space station disappears from the evening sky for weeks at a time. The headline then sent people out for a satellite they would hardly notice. Now a planet that is up behind an open sky comes first, and faint satellites are named only when there is nothing else.

## DEC-15: Service worker by hand

2026-12-27. `public/sw.js` has three rules in under a hundred lines: hashed files from the cache, pages and data from the network first, and the last answer after four seconds. Angular's own service worker needs a dependency and a configuration file, and serves the previous version on the first visit after a release. Look again when offline use needs more, such as background updates.

## DEC-16: No night vision mode

2026-12-27, owner. A mode in dim red was built and removed again: it looked bad, and the app is dark enough without it.

## DEC-17: One rule for what belongs in Vesper

2026-12-27, owner. The specification excluded a star map, weather and telescopes because other apps have them. The owner did not agree. Now a feature belongs here if it helps someone see something in the sky. The sky map got its own page, so that the answer for tonight stays short.

## DEC-18: The sky map is drawn on a canvas

2026-12-27. The chart on the main page is SVG. The map moves about a thousand stars and all constellation lines with the finger, which would be thousands of changed elements for each frame. A canvas draws them in one go. It has no elements to read out, so the list of everything that is up and the text below it are its accessible version.

## DEC-19: A richer dusk

2026-12-27, after the owner's feedback. The first version was flat: burnt orange on almost black, text without borders. The sky now goes from blue over violet and rose to orange, as it does after a real sunset, and the sections are panels. The direction of [DEC-11](#dec-11-dusk) stays.

## DEC-20: The Moon without a 3D library

2026-12-27. The Moon is a map of its surface by NASA, put on a ball point by point on a canvas in about forty lines. It turns and is lit as in the sky of the place. A 3D library such as three.js would be larger than the rest of the app for the same picture. Look again when something has to be turned by hand, such as a globe.

## DEC-21: Pictures by NASA, without its key

2026-12-27. Planets and the Moon's surface are small files in the app, so they work offline. Only the picture of today's Sun comes from NASA directly. The "Astronomy Picture of the Day" was left out: it needs a key, many of its pictures belong to others, and it does not help to see anything tonight ([DEC-17](#dec-17-one-rule-for-what-belongs-in-vesper)).

## DEC-22: three.js for the globes only

2026-12-27, owner. The globes of the Moon, Mars and the Earth have to turn and zoom under the finger with 4096 x 2048 pixel surfaces, which needs the graphics card. three.js (119 kB compressed) is loaded when the globe page is opened and never before.

The other pictures stay as they are, although replacing them was considered. The sky map draws a frame in about 2 ms on its canvas, and its lines and names would be harder in three.js. The Moon on its page is drawn once per day chosen, in about 50 ms, without waiting for a library. [DEC-18](#dec-18-the-sky-map-is-drawn-on-a-canvas) and [DEC-20](#dec-20-the-moon-without-a-3d-library) stay.

The surfaces are files in the app instead of map tiles from NASA: three requests less to trust, no change to the security policy, and a globe seen once also works offline.

## DEC-23: No Redis

2026-12-27, asked by the owner. The server keeps one entry that changes four times a day, and Workers KV serves it from near the visitor in 30 to 50 ms. Cloudflare has no Redis of its own. An outside one such as Upstash would add an account, a secret and a trip to another network for the same answer. If Vesper ever stores something per visitor, D1 or Durable Objects come first.

## DEC-24: The solar system is a flat drawing

2026-12-27. Six orbits and six dots seen from above need no graphics card. As SVG the page is small, works without WebGL and stays sharp. True distances would squeeze four planets into the Sun, so their square roots are drawn. Uranus and Neptune are left out: they cannot be seen by eye.

## DEC-25: Comets are listed even when none can be seen

2026-12-27. Most of the time no comet is bright. Hiding the list would look like a missing feature, so the five best of the coming year stay in it, and each says that it is too faint now and when it should be best. Nothing on the main page mentions them.

## DEC-25: Chosen photos in the app

2026-12-31. The photos of the landings are files in the app, about 4 MB together, and each is loaded only when its landing is chosen. Asking NASA's image library live would find thousands, but many are drawings, charts or duplicates, their captions are long and in English only, and NASA would learn what each visitor looks at. The photos were picked by eye, and their short captions are our own in both languages. A rover's newest pictures were left out for the same reason: most are unprocessed frames.

## DEC-26: The Worker answers for missing files

2027-01-01. Cloudflare's rule for single-page apps answers every unknown address with the page, also a script of an older version, and `_headers` then lets browsers keep that page as a script for a year. So the rule is off and the Worker decides: an address with a dot in its last part is a file and gets 404, any other is a page of the app. Opening a page other than the main one therefore counts as a request to the Worker. An open tab that misses a part after a release reloads once (`src/app/new-version.ts`).
