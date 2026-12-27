# Design

## Direction: Dusk

Chosen 2026-12-27 ([DEC-11](DECISIONS.md#dec-11-dusk)). The page is the view from where you stand: the sky on top, the last orange light on the horizon, dark ground below. The answer is written in the sky, the details lie on the ground.

- **The panorama** is the signature. It shows the horizon as you see it when you face the pass: compass points along the edge, height upwards. It needs no instructions, unlike the round star charts astronomers use.
- **The afterglow is real:** it is strong for a pass in early twilight and faint late at night.
- **The headline is an instruction** with a time: "Step outside at 17:42." On a bad night it is just as direct.
- Everything else stays quiet: no cards, shadows, stars as decoration or glass effects.

## Colours

Tokens in `src/styles.css`.

| Token | Dusk | For |
| --- | --- | --- |
| `night`, `dusk` | Indigo, plum | Sky from top to bottom; `dusk` also marks the chosen pass |
| `glow`, `horizon` | Burnt and bright orange | Afterglow. No text on `horizon` |
| `ember` | Orange | Primary colour: times, focus ring |
| `ground` | Almost black | Below the horizon |
| `paper`, `mist` | Warm white, pale violet | Text, secondary text |

Text over the sky was measured at 4.5:1 or more on 2026-12-27, in both modes. Measure again after changing a colour.

## Type

Bricolage Grotesque for everything, served by the app itself. It has a warm character in large sizes and the letters Slovak needs. The headline is very large and tight, the rest small and plain.

## Requirements

- **The answer comes first.** The verdict is the largest thing on the page and is understood within seconds.
- **Dark by nature.** There is one dark theme, no light one. White areas would blind at night.
- **Colour** never carries meaning alone.
- **One hand, outside, in the cold:** large targets, the main action within reach of the thumb.
- **Directions in words** and on the chart, with degrees as a detail.
- **Calm.** A sky at dusk, not a cockpit: no neon, no glowing panels, no invented instruments.

It should not look like a satellite tracker (a globe covered in dots) or a space dashboard.

## The name

Vesper is Latin for evening, and an old name for Venus as the evening star. The twilight after sunset is a natural source for colours and for motion through the night.

## Motion

- It explains the sky: a satellite moves along its path, the night passes from dusk to dawn.
- It goes inside `prefers-reduced-motion: no-preference`, and the content is complete without it.

## Copy

- Short and friendly, without exclamation marks or superlatives.
- Everyday words: "space station" before "ISS", "how high" before "elevation".
- Heights get a comparison: 10 degrees is a fist at arm's length.
- Slovak has three plural forms (1, 2 to 4, 5 or more). A text with a count is a function, with a test in `language.spec.ts`.
