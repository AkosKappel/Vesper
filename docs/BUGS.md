# Bugs

Known bugs, and fixed ones that teach something. Small bugs found and fixed within the same task do not need an entry.

**Severity:** S1 = data loss, security or app unusable | S2 = a feature is broken | S3 = minor or cosmetic.

## Open

None.

## Fixed

| Date | Severity | Bug | What it teaches |
| --- | --- | --- | --- |
| 2026-12-27 | S3 | Part of a globe vanished beside the open list. Chromium skips what lies behind an opaque box, and with a WebGL canvas it skipped too much | `list-panel` is 99% opaque. Look at a globe with everything open above it |
| 2026-12-27 | S3 | The sky map showed more stars in bright twilight instead of fewer: a sign was wrong | A rule about what is hidden needs a look at a bright and a dark moment |
| 2026-12-27 | S3 | The service worker did not know the hashed name of the sky map's file, because names of lazy files also have lowercase letters. Old versions stayed in the cache | Look at the real file names of a build after adding a lazy page |
| 2026-12-27 | S3 | The sky map had no stars offline when it was not opened before | Files that are not part of the first page belong in the list in `offline.ts` |
| 2026-12-27 | S3 | Slovak texts doubled a preposition ("na na sever") and gave Jupiter's moons the wrong gender | `towards` and `inThe` carry their preposition. A name in a sentence needs a noun beside it that decides the gender |
| 2026-12-31 | S3 | An eclipse of the Sun left the list of events on its own morning, because the search began at the coming sunset. One that was deepest below the horizon was never listed, although its beginning or end could be seen | The search begins a day earlier, and `eclipses.ts` cuts an eclipse at the horizon instead of asking only about its middle |
| 2026-12-31 | S3 | In the photos of a landing, a press on "Next" while the arrow keys were still scrolling counted from the wrong photo. Found by CI on a slow phone | The shown photo is remembered, and read from the position only when scrolling rests |
| 2026-12-31 | S3 | A name typed on the sky map before the stars had loaded was answered with "Nothing with this name is up", and Enter did nothing. Found by CI, where a test failed now and then | The list is disabled until it has something to choose from. A test that sometimes fails can be a bug that visitors meet too |
| 2027-01-01 | S1 | The app stayed empty when the browser blocks storage: the language was read from it while starting | Storage can throw when it is read, not only when it is full. Use `storage.ts` |
| 2027-01-01 | S2 | After a release, an open tab asked for a script that was gone, got the page instead and could keep it for a year | Ask the built app for a file that does not exist and look at the status and `Cache-Control` |
| 2027-01-01 | S3 | Opening `/sitemap.xml` or `/api/satellites` in the browser replaced the offline copy of the app | Not every navigation is a page of the app |
