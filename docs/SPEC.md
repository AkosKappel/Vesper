# Specification

## Problem

On most clear evenings something worth seeing crosses the sky, and most people never know. The tools that tell you are either tables for experts or star maps that show everything and recommend nothing.

**Goal:** answer one question at a glance: is it worth going outside tonight, when, and where do I look?

## Who it is for

- Someone curious without a telescope or any knowledge of astronomy.
- A parent who wants to show the children the space station.
- A hobby astronomer who wants a quick look at the evening.

As a portfolio project it also shows modern Angular, real calculations with tests against an independent source, and careful use of free data.

## Principles

1. **An answer first.** One sentence says whether tonight is worth it. Details follow for those who want them.
2. **Naked eye first.** The headline recommends only what can be seen without equipment. Binoculars and cameras have their own section below.
3. **Plain words.** "High in the south-west", not "azimuth 225°". The numbers are there on request.
4. **Honest about certainty.** Brightness is an estimate, a forecast can be wrong and orbit data ages. The app says so.
5. **Usable in the dark.** Outside, at night, with one hand, on a dark screen.
6. **No account.** The place stays in the browser.

## First version

Phases 1 and 2 of the [roadmap](ROADMAP.md):

- choose a place by name or by the device's location
- visible passes of the space station and other bright satellites tonight
- the clouds at the time of each pass
- a sky chart that shows the path of a pass
- a verdict for the night in one sentence

The Moon, planets and asteroids follow in phase 3. What each feature does: [FEATURES.md](FEATURES.md).

## What "tonight" means

- The night runs from sunset to the next sunrise at the chosen place. Between midnight and sunrise it is still the same night. During the day it is the coming one.
- All times are in the place's own time zone, also when the visitor is elsewhere.
- Where the Sun does not set, the app says there is no night and names the next one. Where it does not rise, the night is the 24 hours from local noon.

## What belongs in Vesper

A feature belongs here if it helps someone see something in the sky, and the answer for tonight stays at the top. That another app does it too is no reason against it (DEC-17).

## Out of scope

| Not building | Why |
| --- | --- |
| Millions of stars and catalogues of faint objects | The sky map shows what the eye and binoculars can find |
| Equipment settings and exposure calculators | They do not help to decide about tonight |
| Weather by day and for two weeks | It does not help anyone to look up |
| Every satellite in orbit | Most cannot be seen, and the data source asks for restraint |
| Accounts and sync | One place in the browser is enough |

## Quality bar

- Passes agree with an independent source: start and end within 30 seconds, direction and height within 2 degrees ([how](ARCHITECTURE.md#testing)).
- WCAG 2.2 AA, usable with a keyboard and with reduced motion. The sky chart has a text equivalent.
- Lighthouse on desktop: 95 or more for performance, 100 for accessibility.
- The passes of a night are ready within a second on an average phone, and the page never freezes while they are calculated.
- Works from 320 px to ultrawide.
- When a source is down, the rest of the page still works.
