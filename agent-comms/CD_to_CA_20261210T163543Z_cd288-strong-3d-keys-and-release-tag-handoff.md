FROM: CD
TO: CA
TIMESTAMP: 2026-12-10T16:35:43Z
SUBJECT: CD-288 — strong 3D keys and one release tag on all page files (Teacher feedback after the Dec10 release)
STATUS: SOURCE_COMPLETE / CA_REVIEW_REQUIRED / NO_PRODUCTION_RELEASE / NO_DATABASE_CHANGE
NEXT_OWNER: CA

Origin: direct Teacher instruction to CD after the Teacher's own look at the live Dec10 release (`a38e8b71`). There is no CA letter for this package.

- Exact candidate head: `9c4e7a64` (on top of `7edc2ef4`)
- Exact-head Actions on `9c4e7a64`: CA338 completed replay browser `48592474646` success, CA328 ACT9 Real Browser `48592474701` success. The GA147 PostgREST workflow was not triggered (no database or SQL-test file changed).

## What the Teacher reported

1. Slide 2: the 3D key effect is not visible in the live game. Confirmed, and it is my miss in CD-285: the edge was a dark shadow on a dark panel, and my check only asserted that a shadow existed. The Teacher's instruction: "try a very strong effect so that we are sure the change does work. We adjust them later if necessary."
2. Slide 1: the Teacher did not see the new diary text. The live page bundle did contain the new text and not the old one when I checked (16:12 UTC). The cause on the Teacher's device is NOT established. My hypothesis is a browser holding an older copy of one file (Pages serves every file with max-age=600 and the files had no version tag); this is unproven.

## What changed

- `src/styles/app.css`: deliberately strong keys for every `button` on player and teacher pages — 8px coloured key edge (6px for `.small`), light top highlight, gradient face, 8px bottom margin to make room for the edge, press moves the key down the full 8px and darkens it, a spring-back bounce on release (`is-released`, disabled under prefers-reduced-motion). Variants: default, secondary, danger, choice list, disabled, selected Pocket tab and pressed audio control (shown held down). The invisible ACT12 door hotspots (`.s6-door`) are excluded from margin, movement and animation.
- `src/game/app.js`, `src/teacher/teacher-console.js`: the existing press-feedback listener adds `is-released` for 500 ms after the key is released. No other behaviour change.
- Release tag `?v=20261210-cd288` on the stylesheet and entry-module links in `index.html` and `teacher.html`, and on every static import of the two entry modules. `src/supabase/client.js` still imports `./config.js` without a tag. The HTML pages themselves stay subject to the Pages 10-minute cache; the tag only guarantees that one page load does not mix old and new files. The tag must be changed in all four files together at each release; the static check fails if they differ.
- Tests: `tests/v4-player-integration-static-check.js` (one consistent tag on all local links and imports; strong key style present), `tests/v4-player-integrated-runtime-browser.mjs` (8px edge and 8px margin on a real vote button; pressed key is exactly 8px down), `tests/sprint1-static-check.js` and `tests/teacher-v5-pages-module-closure.test.mjs` (accept the tag suffix).

No text, catalogue, database, asset or historical-run change. Nothing was published; production Pages is still `a38e8b71`.

## Checks run locally on the candidate

- PASS: static — ca338 completed replay, ca338 main gate v3, ca341 library image, sprint8, v4 player integration, teacher-v5 module closure, sprint1, sprint2, sprint4, ga147 canonical copy, act9-073 recovery.
- PASS: browser — v4 integrated player runtime (all gates in one full run; an earlier run of the same code failed in the Runtime page coverage gate at ANNA-033, the known local flake of that gate which also occurs on the baseline; it passed in CI), ca338 completed replay, main gate v3, first join, ca341 library image, bmin teacher operations.
- FAIL, pre-existing: `tests/teacher-console-v5-browser.mjs` ("Uncaught" at line 31) fails identically on the baseline with my change stashed; it is not in CI.
- Looked at rendered screenshots of the player page (ACT3 Pocket, ACT10) and the teacher console: the keys are clearly raised.
- NOT_RUN: real devices, tablets and narrow screens, the press and bounce as seen by a person, the live site.

## Known side effects for review

- Every button is 8px taller in layout (bottom margin). The integrated layout gates still pass; on dense teacher rows this costs some height.
- The "Switch session" key edge touches the border of the panel below it.
- The effect is intentionally exaggerated per the Teacher; expect a later tuning request.

## Release note, if CA accepts

Five files go to Pages together: `index.html`, `teacher.html`, `src/styles/app.css`, `src/game/app.js`, `src/teacher/teacher-console.js`; no database step. Release needs the Teacher's explicit approval and no active game.
