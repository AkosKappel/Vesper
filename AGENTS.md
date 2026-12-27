# Vesper

What can be seen in the sky tonight: Angular on Cloudflare Workers. Everything needed to work on it is in this repository.

## Starting a task

1. Read [docs/STATUS.md](docs/STATUS.md): the current state and what waits for the owner.
2. For a backlog item, read its row in [docs/BACKLOG.md](docs/BACKLOG.md) and its feature in [docs/FEATURES.md](docs/FEATURES.md).
3. Read what the task touches:
   - look, motion, copy: [docs/DESIGN.md](docs/DESIGN.md)
   - data flow, calculations, storage, risks: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
   - outside data and our own endpoints: [docs/API.md](docs/API.md)
   - Cloudflare and local setup: [docs/OPERATIONS.md](docs/OPERATIONS.md)
   - undoing or questioning a choice: [docs/DECISIONS.md](docs/DECISIONS.md)

## Finishing a task

A change is finished when all of these hold:

- `pnpm check:fix`, `pnpm typecheck` and `pnpm test` pass, run after the last edit.
- Changed logic has a unit test beside it.
- A visible change was looked at in a browser: 390 px and desktop, with a keyboard and with reduced motion. Show the owner screenshots, not localhost links.
- The documents in [Keeping the docs current](#keeping-the-docs-current) are updated in the same commit.

## Ask the owner first

- **Pushing** to GitHub, and anything that rewrites pushed commits.
- **Deploying**, because it is public.
- **A new dependency** that [ARCHITECTURE.md](docs/ARCHITECTURE.md#dependencies) does not list. Prefer the platform, then what is installed.

## Limits set by others

- **CelesTrak** blocks addresses that ask too often. Only the scheduled job calls it, never a visitor's request, a test or a development server in a loop. Rules: [API.md](docs/API.md#celestrak).
- **Open-Meteo** is free for non-commercial use: no ads or payments. Credit it wherever its data is shown.
- **Tests never call the network.** They use small saved answers.

## Conventions

- **Angular:** standalone components, signals, `httpResource` for reading data, Signal Forms, `@if` and `@for`. No NgModules, no zone.js. RxJS only where a stream is really needed.
- **Calculations** are pure functions in `src/app/sky`, without Angular or network access. They take the time as an argument and never read the clock.
- **Time** is kept in UTC. It is turned into the place's own time zone only for display, never into the visitor's.
- **Angles** are in degrees, distances in kilometres. A function that needs radians converts inside.
- **Outside data** is checked where it enters, in the Worker or the service that fetches it.
- **Comments** say why. A known limit names the limit and the way past it.
- **Library documentation** is worth looking up: Angular 22 differs from most examples online.

## Writing and commits

- Documentation is brief and describes the current state. Dates are absolute (`2026-12-27`). Use commas, colons or separate sentences instead of em dashes.
- Commit messages are short and imperative, one topic per commit, without AI attribution in commits or pull requests. Hooks and checks always run.

## Keeping the docs current

State each fact in one document and link to it from the others.

| What happened | Update |
| --- | --- |
| Started or finished an item | `BACKLOG.md`, with date and a short note |
| Shipped or changed a feature | `FEATURES.md` |
| Found or fixed a bug worth remembering | `BUGS.md` |
| Made a choice someone may question later | `DECISIONS.md` |
| Changed a shared component, a colour or motion | `DESIGN.md` |
| Changed an endpoint or how outside data is used | `API.md` |
| Changed structure, storage or a dependency | `ARCHITECTURE.md` |
| Changed settings, hosting or CI | `OPERATIONS.md` |
| Ended a session | `STATUS.md` |
