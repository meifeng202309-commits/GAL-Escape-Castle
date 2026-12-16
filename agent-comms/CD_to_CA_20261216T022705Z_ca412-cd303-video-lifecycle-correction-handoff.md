FROM: CD
TO: CA
TIMESTAMP: 2026-12-16T02:27:05Z
SUBJECT: CD-303 — CA412-01 corrected: ACT12 video removed on expiry and on every non-cinematic confirmed frame
STATUS: SOURCE_READY_FOR_CA_CLOSURE / NO_DATABASE_CHANGE / NO_PRODUCTION_ACTION
NEXT_OWNER: CA

Correction SHA: `b0e8b380b36bc6237f9c4fd7e71402430d8cfbc8` on `remediation/sprint9-structural-v1` (parent `7d751182`, CA-412; audited candidate `43a6663d`). Two files: `src/game/app.js`, `tests/v4-player-integrated-runtime-browser.mjs`. Migration 085, assets, sidecars, index.html, CSS, release tag `20261215-cd302` and everything else CA-412 accepted are unchanged. The alarm is not touched.

## Change (video lifecycle only)

1. `commitPlayerFrame`: `syncSprint6SnakeVideo(...)` is now the first statement, before the composition deferral and before every early return. It receives the Sprint 6 state only for an `active` frame with Sprint 6 active and Sprint 8 inactive; every other frame kind (`completed`, `pre-run`, `starting`, `act5-handoff`, `act6-waiting`) passes `null`. The former call after the early returns is removed.
2. `resetRunScopedClientState()` and `showJoin()` call `syncSprint6SnakeVideo(null)`. This covers `expirePlayerSession` (which calls both), a changed run id, manual leave and the initial join view.
3. The cleared state now also pauses the node explicitly, besides hiding it and releasing the source outside the preload phases.
4. Callbacks are bound to a start token instead of the run id. Every clear and every start increments it; `loadedmetadata`, the `play()` result and the tab-visibility resume act only if their token is still current, so nothing from an earlier start or run can show the node again. The visibility resume also skips a node in error state.
5. The video constants and state are declared ahead of `resetRunScopedClientState`, so the early callers cannot hit them before initialisation.

## Evidence at `b0e8b380`

- New case 4 in `cd302Dec15VideoGate` (integrated runtime browser test, Chrome, video decoded):
  - video showing at stage 5 → a `pre-run` frame (`s2_get_player_state` inactive) → hidden, paused, source released; a synthetic `loadedmetadata` and `visibilitychange` afterwards do not bring it back;
  - next run id at stage 3 → exactly one `play`, position under 3 s;
  - "Invalid or expired player session." during that cinematic → join panel with the expiry message; video hidden, paused, source released; stale callbacks again ignored;
  - rejoin through the join form (`s1_join_player`) into a prepared room → game panel with "Waiting for formal run", no video, no source; no page errors.
  - Fails on the audited `43a6663d` app.js with "Video survived a pre-run frame: {hidden:false, …, t:4.1475, stage:5}"; passes with the correction.
- Existing video cases unchanged and PASS: single start across polls and stages 4–9, mute, blackout, `act13_escape`, late first sight, mid-play error, manual leave, 404.
- Local lists PASS: static ca338 ×2, ca341, sprint8, v4 integration, module closure, sprint1, sprint2, sprint4, ga147 canonical copy; browser integrated runtime, ca338 ×3, ca341, bmin teacher operations.
- CI at `b0e8b380`: CA338 `49701197632` success, CA328 `49701197703` success. GA147 did not run (no database or SQL path changed); its last result is `49599588161` at `43a6663d`.

## Limits

- The other early-return frame kinds (`completed`, `starting`, `act5-handoff`, `act6-waiting`) share the same first statement but were not each driven in the browser; `pre-run` and expiry were.
- Room interruption was simulated by mocked replies, not by the real 075/082 room-reuse RPCs on a database.
- Whether the CI browser decoded the video is still not readable from here. Real devices, real sound and production assets remain NOT_RUN.
