# Backlog

*Updated 2026-12-27*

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
| F-01 | Satellite data job | 🔴 P1 | ⬜ To do | Scheduled Worker fetches CelesTrak's `visual` group as CSV into KV; `/api/satellites` serves it with its age. See [API.md](API.md#celestrak). |
| F-02 | First deployment, settle RISK-1 | 🔴 P1 | ⬜ To do | Needs the owner's OK. Watch for a few days whether CelesTrak answers the Worker ([RISK-1](ARCHITECTURE.md#risks)). |
| F-03 | GitHub repository and CI | 🔴 P1 | 🚧 In progress | 2026-12-27: repository created by the owner. Left: check, typecheck, test and build; deployment from `main` afterwards. |
| F-04 | Night at a place | 🔴 P1 | ⬜ To do | Sunset, sunrise and the start of darkness, with the special cases in [SPEC.md](SPEC.md#what-tonight-means). |
| F-05 | Pass calculation | 🔴 P1 | ⬜ To do | Pure functions, [rules](ARCHITECTURE.md#when-a-satellite-is-visible). Checked against JPL Horizons. |
| F-06 | Calculate in a Web Worker | 🔴 P1 | ⬜ To do | Measure the whole `visual` group on a slow phone profile first and record the result. |
| F-07 | Choose a place | 🔴 P1 | ⬜ To do | Search by name, or the device's location after a click. Kept in the URL and remembered. |
| F-08 | List of tonight's passes | 🔴 P1 | ⬜ To do | Time, direction in words, height, duration. Loading, empty and error states. |
| F-09 | Security headers and content security policy | 🟠 P2 | ⬜ To do | `public/_headers`. |

## Phase 2: First version

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| V-01 | Choose the visual direction | 🔴 P1 | 🚧 In progress | 2026-12-27: [Dusk](DESIGN.md#direction-dusk) built as the main page with an invented evening (`src/app/samples`). Left: the owner's opinion. |
| V-02 | Clouds | 🔴 P1 | ⬜ To do | Hourly cloud cover from Open-Meteo, joined to each pass. |
| V-03 | Sky chart | 🔴 P1 | 🚧 In progress | 2026-12-27: panorama with path, times and a text equivalent, on sample data. Left: real passes. |
| V-04 | Verdict | 🔴 P1 | ⬜ To do | One sentence from written rules, unit tested. |
| V-05 | Brightness | 🟠 P2 | ⬜ To do | Estimate from distance and sunlit part. Needs a source of standard magnitudes with a clear licence ([RISK-2](ARCHITECTURE.md#risks)). |
| V-06 | Night vision | 🟠 P2 | ✅ Done | 2026-12-27. All colours turn red, remembered in the browser. |
| V-07 | Languages | 🔴 P1 | ⬜ To do | English and Slovak (DEC-10). Compare Angular's own localisation with a runtime library first. |
| V-08 | End-to-end tests and Lighthouse in CI | 🟠 P2 | ⬜ To do | Playwright with axe, saved answers instead of live data. |

## Phase 3: The rest of the sky

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| S-01 | Moon | 🔴 P1 | ⬜ To do | Phase, rise and set, and how much its light disturbs. |
| S-02 | Planets | 🔴 P1 | ⬜ To do | The five visible ones: when, where and next to what. |
| S-03 | Timeline of the night | 🔴 P1 | ⬜ To do | Twilight, darkness, clouds, passes, Moon and planets on one axis. |
| S-04 | Asteroids | 🟠 P2 | ⬜ To do | Close approaches this week, in Moon distances. Clearly marked as not visible to the eye. |
| S-05 | Stars on the sky chart | 🔵 P3 | ⬜ To do | The brightest ones, for orientation. |

## Phase 4: Planning and launch

| ID | Task | Priority | Status | Notes |
| --- | --- | --- | --- | --- |
| L-01 | The coming nights | 🔴 P1 | ⬜ To do | Best passes of the next days. Limited by how fast orbit data ages. |
| L-02 | Calendar export | 🟠 P2 | ⬜ To do | An `.ics` file per event. |
| L-03 | Install and offline use | 🟠 P2 | ⬜ To do | Opens in a field without signal, with the last data and its age. |
| L-04 | README with screenshots, case study | 🔴 P1 | ⬜ To do | The case study is in the portfolio repository. |
| L-05 | Monitoring | 🟠 P2 | ⬜ To do | Must notice satellite data that stopped updating, not only a page that is down. |

## Ideas

Not decided.

| ID | Idea | Notes |
| --- | --- | --- |
| I-01 | Notification before a pass | Web push needs stored subscriptions and a schedule per place. Calendar export covers most of it. |
| I-02 | Photos of tonight's planets | NASA's image library, no key needed. |
| I-03 | Meteor showers | A yearly table and the Moon's light. |
| I-04 | Point the phone at the sky | Device orientation; needs permission on iOS and drifts. |
