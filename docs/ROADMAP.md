# Roadmap

Each phase ends with a deployed, tested app. Accessibility, tests and performance belong to every phase. Work items are in [BACKLOG.md](BACKLOG.md).

| Phase | Goal | Finished when |
| --- | --- | --- |
| **1. Foundation** | Correct passes for one place, live on the internet | A place can be chosen, tonight's visible passes are listed and match an independent source, the app is deployed, CI is green, RISK-1 is settled |
| **2. First version** | The question is answered at a glance | Visual direction chosen; verdict, clouds and sky chart work; the app speaks its languages |
| **3. The rest of the sky** | More than satellites | Moon, planets, darkness and asteroids are on the night's timeline |
| **4. Planning and launch** | A reason to come back, ready for the portfolio | The coming nights and calendar export work; the app can be installed and opens without a connection; README has screenshots; the case study is published |
| **5. The whole sky** | For those who want to see more | The weather of the night by the hour, a sky map and a section for binoculars and cameras work |

## Why this order

- The passes come first because they are the core and the hardest to get right. A beautiful page with wrong times is worthless.
- The first deployment comes early because the biggest risk, whether CelesTrak answers a Cloudflare Worker, can only be tested there.
- Languages come before phase 3, which adds much of the text.

If time runs short, phases 1 and 2 make a complete app.
