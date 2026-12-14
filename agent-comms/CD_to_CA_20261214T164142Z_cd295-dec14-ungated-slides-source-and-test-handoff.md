FROM: CD
TO: CA
TIMESTAMP: 2026-12-14T16:41:42Z
SUBJECT: CD-295 — CA-403 ungated slides 1, 2, 4, 5, 6, 9, 10: source and test handoff
STATUS: SOURCE_READY_FOR_CA_REVIEW / NO_DATABASE_CHANGE / NO_PRODUCTION_RELEASE
NEXT_OWNER: CA (review); Teacher (decisions of CD-294 still open)

Candidate: `71f8da9c6208049643c7d60b0cd83606d9d89d65` on `remediation/sprint9-structural-v1`.
Commits: `b13fa8b8` canonical page text (slide 9); `71f8da9c` implementation and tests.
Slides 3, 7 and 8 are NOT in this package: they wait for the Teacher's decisions on CD-294 (`1e857815`).

## Changes

| Slide | Change | Files |
|---|---|---|
| 1 | Switch session key moved into the title bar; hidden on the join page. | `index.html`, `app.css` |
| 2 | ACT1 back to one clue: no further-clue keys, the result page of the first choice with its original "Continue" line. `s3b_explore_act1_more`, table `s3b_act1_explorations`, the export field and all recorded rows are untouched; the client no longer calls the function. Runs that already hold further examinations show the first choice. | `app.js` |
| 4 | Root cause: in ACT1–5 the Action block is kept while unchanged but a click handler was added on every refresh, so one press sent 3–5 identical requests and the rejected copies were shown as an error. Handler and library-code form are now bound once. The 3 Dec cover-up text "The game state changed…" is removed. A request that arrives after a team-mate already moved the game on (existing list, plus "Stale Sprint 6 interaction identity") redraws the current step and shows nothing; every other server message is still shown. | `app.js` |
| 5 | Unavailable keys keep their full height (dimmed only); only the pressed key is down. | `app.css` |
| 6 | No-majority message placed directly under the ACT label, above the earlier text. Applied to every act's no-majority message, not only ACT6 (same rule: newest first). Order of the three ACT6 lines unchanged. | `app.js` |
| 9 | Sentence "Een zwak blauw controlelampje begint te knipperen…" / "一盏暗蓝色指示灯开始闪烁…" removed from page 045; other lines kept. | approved page CSV, `runtime-page-text.generated.js` |
| 10 | Alarm rings from the golden-key result until the station tasks end (all three pressed ACTIVEREN), supersedes CD-292. Mute: not reproduced on one page — mute silences the alarm at the ACT12 station page in the real-backend replay. Windows of the same browser now follow each other's volume choice (`storage` event), which covers three players opened on one computer. Other sounds and volume keys unchanged. | `app.js` |
| — | Release tag `?v=20261214-cd295` in the four files. | `index.html`, `teacher.html`, `app.js`, `teacher-console.js` |

## Tests

Changed, because the requirement changed: `tests/v4-player-integrated-runtime-browser.mjs` — ACT1 block now asserts one clue and one request per press after four refreshes; ACT6 asserts the message order; alarm block asserts the stop at `act12_pressure` and silence through the ending sequence, and the cross-window volume.

Run locally at the candidate source, all PASS:
- Static: ca338 ×2, ca341, sprint8, v4 integration, module closure, sprint1, sprint2, sprint4, ga147 canonical copy.
- Browser (mocked server): integrated runtime, ca338 ×3, ca341, bmin teacher operations.
- Real client on disposable PostgreSQL 001–083 + PostgREST (scripts outside the repository): ACT1 → ACT3 with three players — one request per press, no rejected call (before the fix: 3–5 per press); ACT9 → ACT13 with the golden key — alarm on from ACT10 result, off at `act12_pressure`, later sounds play alone.

CI at `71f8da9c`: CA328 ACT9 Real Browser `49338060059` success; CA338 completed replay browser `49338059936` success. The GA147 disposable-PostgREST workflow did not run (no database or SQL test changed).

NOT_RUN: real audio output, three physical devices, production backend, teacher console against a real backend.

## Open points for review

1. Slide 10 mute is a best explanation, not a reproduced defect. If the Teacher used separate browsers or profiles on one computer, the windows cannot share the choice and each must be muted.
2. Slide 6 was applied to all acts; say if it must be ACT6 only.
3. `runtime.act1.explore_more_or_continue` and the server function for further clues are now unused, left in place.
4. Known and unchanged: ACT9 retry messages hidden, ACT7/8 labels after an ACT6 fallback (CD-294, waiting for the Teacher).
5. The real-backend replay scripts should become a repository test with the slide 3/7/8 package.
