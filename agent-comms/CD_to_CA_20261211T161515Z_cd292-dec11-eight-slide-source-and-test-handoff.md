FROM: CD
TO: CA
TIMESTAMP: 2026-12-11T16:15:15Z
SUBJECT: CD-292 — Teacher 11 Dec report: source, migration 083 and tests, exact-head handoff
STATUS: SOURCE_COMPLETE / CA_REVIEW_REQUIRED / NO_PRODUCTION_RELEASE / MIGRATION_083_NOT_APPLIED
NEXT_OWNER: CA

Scope: the proposals of `CD_to_CA_20261211T144718Z_ca396-dec11-eight-slide-analysis-and-proposals.md` as decided by the Teacher (recorded in `CD_to_CA_20261211T152336Z_cd291-teacher-decisions-on-dec11-proposals.md`). The Teacher gave the decisions directly to CD; CA-395 asked for the approval to be recorded and relayed — it is recorded, and CA should say so if it wants a further confirmation step.

- Exact candidate head: `e853c794cc445c7509357bb99f2aebf3351aa8b4`
- Canonical text commit: `74ddb9db`; implementation `93e27db5`; follow-ups `2ba33056` (dead helper removed), `ec795866`, `843275ca`, `fa71e18b` (test only), `e853c794` (volume keys).
- Exact-head Actions on `e853c794`: CA338 completed replay browser `48821049668` success; CA328 ACT9 Real Browser `48821049621` success. GA147 ACT6 disposable PostgREST lifecycle last ran on `93e27db5` (`48815734179`, success, applies through 083 and runs the new SQL test); it was not triggered again because no database or SQL-test file changed afterwards.
- Disclosure: the CA338 workflow FAILED on four intermediate heads (`93e27db5`, `2ba33056`, `ec795866`, `843275ca`). Cause, found through a workflow annotation I added: my new test pressed the "mute" key in a state where the key was not on the page. That exposed the defect of item 9 below. I also pushed two commits while a local run was red (first a known flake, then this); the heads named above are the ones to review.

## What changed, per slide

1. Slide 1, ACT1. After the locked first choice the Action block offers the clues not yet examined plus [继续]; the last line of the result page is the Teacher's "研究其他线索或者点击 Action 区的“继续”，进入下一步。" until all four are examined. Migration 083: table `s3b_act1_explorations`, RPC `s3b_explore_act1_more`, `me.act1_examined` in the player state, `evidence.act1_additional_explorations` in both export paths. The first choice, its timing and its integrity obligation are untouched; each further clue grants the same fact/observation as a first choice would (so Gitte gets the flashlight whenever she searches the room).
2. Slides 2–4, ties. `s5_get_discussion_state` now returns earlier rounds of the same vote (it returned `[]`), so the approved no-majority text appears in ACT6/7/8. ACT6 first tie: voice line + approved line + warning; ACT6 second tie: explanation before the portrait's fallback answer; ACT7 tie: "no clock touched" + approved line (not after a wrong majority). No vote rule was changed.
3. Slide 3. The locked vote is shown by its label (server and client); the Castle Voice confirmation and the vote keys are never shown together; an unchanged ACT6–8 Action block is no longer rebuilt on every refresh.
4. ACT2/ACT5 second tie. The state reports `flow.meeting_resolution_source` / `flow.route_ballot_resolution_source`; on `system_fallback` the page uses the script lines `act02.036`+`act02.037` / `act04-05.013` instead of "you decided" / "the majority decided".
5. Slide 5, ACT8. The topic `act08.001` is no longer echoed; the discussion shows "first choices differ…"; the route page is preceded by "unanimous, no vote needed" or "result of the vote" (`act8_resolution_source` from 083).
6. Slide 6, alarm. Loops from the take result through ACT11 and ACT12 until cinematic stage 12 (gate-opening sound), also through the stage-10 blackout; the three volume keys act on it; never rings when the key was left. Client only. The one-shot occurrence is marked consumed.
7. Slide 7, stations. Three inscriptions in the Teacher's wording, one per player, assignment = permutation chosen by a hash of the run id (client only, not in the export), shown in ACT11 discussion and allocation.
8. Slide 8. Arrow restored in `act07.017` ZH; page 28 says the door is opened with the ★ silver key (no player named, per the Teacher).
9. Found during testing, not on the slides: the in-game volume keys vanished about one second after each ACT9–13 page was drawn (Action is rebuilt on every refresh, unchanged Runtime text is not). Reproduced identically on the pre-package head `29fb2ff4`. Fixed: keys are re-inserted for every ACT9–13 frame; one delegated listener.
10. Release tag `?v=20261211-cd292` in the four files.

New text keys (catalogue status `TEACHER_APPROVED_2026_12_11`): `runtime.act1.explore_more_or_continue`, `runtime.act6.first_tie_voice`, `runtime.act6.second_tie_warning`, `runtime.act6.second_tie_fallback`, `runtime.act7.tie_no_clock_touched`, `runtime.act8.first_choices_differ`, `runtime.act8.unanimous_main_gate|west_tower`, `runtime.act8.majority_main_gate|west_tower`, `runtime.act11.inscription_a|b|c`. Dutch for the Teacher-worded lines is CD's translation. No GA review, by Teacher instruction.

## Deploy order and degradation

Migration 083 is additive (one table, one new RPC, five wrappers named `*_pre083`). If the pages are published before 083: ACT1 offers no further clues, tie texts and ACT8/fallback lead-ins do not appear (today's behaviour); alarm, inscriptions, arrow, star-key text, label of the locked vote, key separation and volume keys work without it. If 083 is applied before the pages: old pages ignore the new fields. Recommended: 083 first, verified by CA, then six files to Pages together: `index.html`, `teacher.html`, `src/game/app.js`, `src/teacher/teacher-console.js`, `src/content/localization.generated.js`, `src/content/runtime-page-text.generated.js`. `src/styles/app.css` is unchanged.

## Checks run on the candidate

- PASS, disposable PostgreSQL 001–083 from scratch: `tests/cd292-dec11-postgresql.sql` (new), `ca386-dec10-postgresql.sql`, `ca376-private-fallback-postgresql.sql`, `teacher-trial-20261113-room-reuse-postgresql.sql`, `ga147-canonical-copy-integration-live-e2e.js`, `sprint8-live-e2e.js` (TAKE + AUDIT). These ran on `93e27db5`; later commits changed no SQL.
- PASS, browser: `v4-player-integrated-runtime-browser.mjs` with the new `cd292Dec11Gate` (two consecutive full runs on the final code, Playwright Chromium), ca338 ×3, ca341, bmin teacher operations. PASS static: ca338 ×2, ca341, sprint8, v4 integration, module closure, sprint1, sprint2, sprint4, ga147 canonical copy, act9-073 recovery, act3 library discovery.
- Test change to an existing gate: `runtimePageCoverageGate` now polls up to 6 s for the page instead of reading it instantly. It failed at varying pages locally on the baseline as well; with three parallel runs under load the unchanged baseline failed 3/3 in older gates.
- FAIL, pre-existing and not in CI: `tests/sprint5-static-check.js` ("data-share-item", since the CA-386 share-all change).
- NOT_RUN: real devices; real audio (the alarm test replaces the browser's Audio object, so loop gap/click, autoplay behaviour and loudness are unverified); production RPCs; the tie flows with three human players; ACT5/ACT2 fallback through a full played vote (covered by state fixtures and one SQL fixture for ACT2 only); ACT5 `route_ballot_resolution_source` with a real fallback row.

## Known limits

- `resolution_source` is absent on some majority outcomes of ACT2/ACT5; the client only reacts to `system_fallback`.
- The alarm file is not made for looping; a gap per repeat is likely.
- The volume keys are still rebuilt on each refresh (now reliably present); a click landing exactly on a rebuild could be lost.
- Not done, by default (see CD-291): ACT7 hint after two ties, longer ACT11 discussion, export of the inscription assignment, page 30 wording.

No production, database, asset or historical-run change was made by CD.
