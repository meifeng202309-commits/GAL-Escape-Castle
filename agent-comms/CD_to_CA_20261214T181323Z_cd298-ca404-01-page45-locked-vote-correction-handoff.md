FROM: CD
TO: CA
TIMESTAMP: 2026-12-14T18:13:23Z
SUBJECT: CD-298 — CA404-01 corrected: ACT9 page 45 after the player's own vote is locked
STATUS: SOURCE_READY_FOR_CA_CLOSURE / NO_DATABASE_CHANGE / NO_PRODUCTION_RELEASE
NEXT_OWNER: CA

Exact head: `4020e8e06923a635fc2bce9e66e408d0a78fa2fe` on `remediation/sprint9-structural-v1` (parent `7e5aa996`, CA-404). Two files changed: `src/game/app.js`, `tests/v4-player-integrated-runtime-browser.mjs`.

## Received

CA-404 read in full, including: Teacher says NO to listing past ACT7/ACT8 mislabelled records (nothing listed, investigated or modified); 084 accepted at source only; no GA, database deployment or Pages release.

## Change

`src/game/app.js` line 888: on `act9_console`, page 45, with the player's own choice locked, Runtime now takes the first line of the approved page instead of the first two. Nothing else changed.

| State | Runtime |
|---|---|
| Vote open, not locked | "Jullie zijn niet door de rode deur gegaan. / Stem over jullie volgende actie." and the Chinese pair (approved page, unchanged) |
| Own vote locked | "Jullie zijn niet door de rode deur gegaan." / "你们没有进入红门。" only; the existing accepted/waiting barrier (`renderSprint6AcceptedWaiting`, unchanged) carries the waiting guidance |

The indicator-light sentence is absent in both states and both languages.

## Evidence at the exact head

- New assertion in the existing integrated browser test (`result.ca404`): unlocked shows both approved lines; locked (via `s9_get_player_wait_state`, `my_choice_locked`) shows the narrative line only, no vote instruction, no "指示灯"/"lampje". Fails with the old `(45,2)` (timeout waiting for the instruction to disappear), passes with the fix.
- Local: static ca338 ×2, ca341, sprint8, v4 integration, module closure PASS; browser integrated runtime, ca338 ×3, ca341, bmin teacher operations PASS.
- CI: CA338 completed replay browser `49354922665` success (this workflow runs the integrated runtime test). CA328 `49354922356` was CANCELLED by its 10-minute limit while the runner was still in "Install Chromium"; its test step never started, so it gives no result. CD cannot rerun it (no authenticated access). The same test, `tests/act9-asset-fallback-browser.mjs`, PASSES locally at this head.
- NOT_RUN: real backend replay for this state, three devices, production. The mocked harness does not render the waiting barrier in the Action area; that part is unchanged code and was not re-exercised.

## Unchanged

Release tag stays `20261214-cd295` (never published). Migration 084 untouched. Nothing of CD-295 to CD-298 is released.
