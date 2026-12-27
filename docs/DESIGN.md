# Design

## Direction: Dusk

Chosen 2026-12-27 ([DEC-11](DECISIONS.md#dec-11-dusk)). The page is the view from where you stand: the sky on top, the last orange light on the horizon, dark ground below. The answer is written in the sky, the details lie on the ground.

- **The panorama** is the signature. It shows the horizon as you see it when you face the pass: compass points along the edge, height upwards. It needs no instructions, unlike the round star charts astronomers use.
- **The afterglow is real:** it is strong for a pass in early twilight and faint late at night.
- **The headline is an instruction** with a time: "Step outside at 17:42." On a bad night it is just as direct.
- **Sections are panels** on the ground, each with an icon and one title ([DEC-19](DECISIONS.md#dec-19-a-richer-dusk)). Only what floats above the page (menus, the lists) has a shadow.

## Colours

Tokens in `src/styles.css`.

| Token | Dusk | For |
| --- | --- | --- |
| `night`, `dusk` | Deep blue, violet | Sky from top to bottom |
| `glow`, `horizon` | Rose, bright orange | Afterglow, daylight and planets in bars. No text on `horizon`, only `paper` on `glow` |
| `ember` | Orange | Primary colour: buttons, times, icons of titles, focus ring |
| `moon`, `aurora` | Pale gold, green | The Moon and the polar lights in pictures and bars |
| `ground`, `surface`, `raised` | Dark indigo, two steps lighter | Below the horizon, panels, buttons and what is chosen |
| `paper`, `mist` | Warm white, pale blue violet | Text, secondary text |

`paper` has a contrast of at least 5.3:1 on all dark colours, `mist` and `ember` at least 5.3:1 on all but `glow`. Measured 2026-12-27. Measure again after changing a colour: axe does not check text over gradients.

## Logo and icons

- The logo (`public/favicon.svg`) is the evening star above the horizon with the path of a satellite. The PNG icons are made from it.
- `app-icon` (`src/app/layout/icon.ts`) holds all icons, drawn for Vesper on a grid of 24 with one line width. They are decorative: words stand beside them, or the button has a label.

## Shared parts

| Part | For |
| --- | --- |
| `app-header`, `app-footer` | On every page. Below 64rem the five pages are a bar at the bottom, within reach of the thumb |
| `panel`, `title`, `summary` | A section, its heading with an icon, a part that folds out |
| `button-main`, `button-quiet`, `round-button` | The one main action, all others, icon only |
| `menu` | A choice below a button, with the browser's `popover` |
| `chip` | A short suggestion to tap |
| `moon-mark`, `globe-mark` | A place on the drawn Moon and on a globe: pale for nature, orange for what people built, a ring for the chosen one |
| `app-combobox` | A long list, searched by typing. Forgives accents and small typing errors |

## Type

Bricolage Grotesque for everything, served by the app itself. It has a warm character in large sizes and the letters Slovak needs. The headline is very large and tight, the rest small and plain.

## Requirements

- **The answer comes first.** The verdict is the largest thing on the page and is understood within seconds.
- **Dark by nature.** There is one dark theme, no light one. White areas would blind at night.
- **Colour** never carries meaning alone.
- **One hand, outside, in the cold:** large targets, the main action within reach of the thumb.
- **Directions in words** and on the chart, with degrees as a detail.
- **Calm.** A sky at dusk, not a cockpit: no neon, no glowing panels, no invented instruments.

It should not look like a satellite tracker (a globe covered in dots) or a space dashboard. The globes show a few places worth knowing, never every satellite.

## The name

Vesper is Latin for evening, and an old name for Venus as the evening star. The twilight after sunset is a natural source for colours and for motion through the night.

## Motion

- It explains the sky: a satellite moves along its path, the night passes from dusk to dawn.
- Pages fade into each other, sections rise while they are scrolled in, stars twinkle and planets do not.
- It goes inside `prefers-reduced-motion: no-preference`, and the content is complete without it.

## Copy

- Short and friendly, without exclamation marks or superlatives.
- Everyday words: "space station" before "ISS", "how high" before "elevation".
- Heights get a comparison: 10 degrees is a fist at arm's length.
- Slovak has three plural forms (1, 2 to 4, 5 or more). A text with a count is a function, with a test in `language.spec.ts`.
