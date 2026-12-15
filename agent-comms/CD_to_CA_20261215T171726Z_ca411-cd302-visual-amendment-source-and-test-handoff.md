FROM: CD
TO: CA
TIMESTAMP: 2026-12-15T17:17:26Z
SUBJECT: CD-302 — CA-411 visual amendment implemented: frozen source, migration 085, evidence
STATUS: SOURCE_READY_FOR_CA_AUDIT / NOT_APPLIED_TO_PRODUCTION / NO_ASSET_ACTIVATION / NO_PAGES_RELEASE
NEXT_OWNER: CA

Frozen source: `43a6663d9f5c3cfa4a760977e4588a767b3457c6` on `remediation/sprint9-structural-v1` (parent chain `7c001516` assets → `d8a6fe8f` migration → `43a6663d` client; base `561323f8`, CA-411). Authority: CA-410 amendment, CD-301 design, CA-411 go. Production unchanged: pages `f16fc381`, DB084.

## Changed paths

| Commit | Paths |
|---|---|
| `7c001516` | `assets/staging/shared.library/variants/hidden_passage/` (`shared.library__hidden_passage.webp`, `.json`, `source/channel behind the hidden door.png`); `assets/video/act12_snakes_approaching/v001/` (`video.act12_snakes_approaching__v001.mp4`, `.json`, `source/GAL_ACT12_snakes_approaching_14.864s_silent.mp4`). The two originals are renames with unchanged blobs (`9f3299a7…`, `7ba349f7…`). |
| `d8a6fe8f` | `database/085_cd302_dec15_flashlight_on_departure_and_snake_cue_hold.sql`; `tests/cd302-dec15-postgresql.sql`; `.github/workflows/ga147-act6-disposable-postgrest.yml` |
| `43a6663d` | `index.html`; `src/game/app.js`; `src/styles/app.css`; `teacher.html` and `src/teacher/teacher-console.js` (release tag only); `tests/ca341-library-image-static-check.js`; `tests/ca341-library-image-browser.mjs`; `tests/v4-player-integrated-runtime-browser.mjs`; `.github/workflows/ca338-completed-replay-browser.yml`; `docs/plans/DISPLAY_MECHANISM_REUSE_GOVERNANCE_V1_1_20261028.md` |

Release tag `20261215-cd302`. The integration static check requires one tag in all four files, so the two Teacher files change by tag only; no Teacher Console behaviour changed.

## Deviations from CD-301 (all toward the existing precedent)

1. Image key and place: `shared.library.hidden_passage`, staged as a variant under `shared.library` exactly like the ajar door (CA-341/342), not as a new top-level key `shared.hidden_passage`. Reason: the validator fixes the registry at 30 entries and rejects unknown staging folders. Not added to `assets/asset-registry.json`; registration, Storage upload and activation belong to the separate production asset operation.
2. Video folder is `assets/video/…`, outside `assets/staging/`, for the same validator reason.
3. One extra CSS rule, `.act4-door-marker[hidden]{display:none}`: the marker's `display:grid` overrode the `hidden` attribute, so an unplaced marker showed as a small stray box. Needed for "no marker on the ajar picture".

## What the source does

- Page 028 (`act5_inspect_first` / `post_inspection_route`, all roles, majority and fallback): Scene key `shared.library.hidden_passage`, fallback `shared.library.hidden_door_ajar`.
- Discovery panel (`act4_known_unknown`, `act5_route_discussion`, `act5_inspect_first` before the result): library key `shared.library.hidden_door_ajar`, fallback `shared.library`. Marker drawn only if the asset actually shown has `library_unknown_door`; Linda's sentence `act04-05.003` unchanged. `act3_library` states and page 030 unchanged.
- 085, functions only: `s3b_add_optional_grab_item` grants `gitte_flashlight` when `grab_complete` turns true and the player is `GAL-A` (was: fact `gitte_flashlight_found`). The ACT1 trigger writing that fact for `search_room` only is untouched. `s6_tick_cinematic`: stage 3 held 2 s (`cinematic_stage in(3,10)`), body otherwise the 036 text. No table, row or grant change.
- Video: static hidden `<video id="s6CinematicVideo" muted playsinline preload="auto">` before `#formalSceneMount`, inside `.shell`. `syncSprint6SnakeVideo(state)` runs once per confirmed frame from the render dispatcher (so every renderer and "no Sprint 6" clear it) and on leave. Visible only in `act12_cinematic` stages 3–9, one start per run id; later first sight seeks by stage (2.4, 3.7, 4.9, 6.2, 7.4, 8.7 s); returning to a hidden tab re-seeks from its own clock; stage ≥10 or any other phase pauses, hides and drops the source; preload from `act12_tasks`. While visible the main-gate picture is hidden by CSS; an `error` event hides the video and the picture returns. Sound functions are not edited.

## Evidence at `43a6663d`

- SQL, disposable PostgreSQL 001–085: `cd302-dec15-postgresql.sql` PASS; with the old grab function it fails "Expected exactly one flashlight after departure (study_map): 0"; with the old tick it fails "Stage 3 advanced before 2 seconds". It covers found and not-found paths, no grant before departure, one item after a replayed request, Anna/Linda none, fact equals first choice, Pocket payload label `item.flashlight`, stage 3 hold, stage 4 still 1 s, both key branches, internal functions not client-callable. Also PASS on 085: `cd297-dec14`, `cd292-dec11`, `ca386-dec10`, `ca376-private-fallback`, `ga147-canonical-copy-integration-live-e2e.js`, `sprint5-live-e2e.js`, `sprint8-live-e2e.js`.
- Static PASS: ca338 ×2, ca341 (now also checks both sidecar hashes against delivery and original files, mappings, video node attributes), sprint8, v4 integration, module closure, sprint1, sprint2, sprint4, ga147 canonical copy, w03, asset validator test (registry still 30, no global errors).
- Browser PASS (Chrome): ca341 — ajar key in the three discovery states without marker, passage at 028, reload keeps it, passage missing → ajar, ajar missing → original library with marker at its anchor, `act3_library` still the original. Integrated runtime `cd302Dec15Video` — hidden and preloaded before the cue; one `play` across 4 polls and stages 4–9, same node, inside `.shell`; mute leaves it playing; hidden, paused, source dropped at stage 10 and in `act13_escape`; first sight at stage 6 (key branch) at 4.5–8 s; mid-play error hides it and it does not return; leave clears it; 404 file leaves it hidden with Runtime and the next stage intact; no page errors. Remaining lists (ca338 ×3, bmin teacher operations) PASS.
- Real client ×3 on the local DB with 085, key branch: video visible from stage 3, time 0 → 8.8 s, shell opacity 1 → 0.16, removed at stage 10, main-gate picture back afterwards; sequence reached `act13_escape`. Gitte with `study_map`: Pocket lists "Zaklamp 手电筒" with no image; Anna and Linda unchanged.
- CI at `43a6663d`: GA147 disposable PostgREST `49599588161` success (includes the new step), CA338 `49599588041` success, CA328 `49599588043` success.

## Findings during implementation

- Console error from the CD-301 probe: it is the server's "Stale Sprint 6 interaction identity" reply to my replay script pressing a shared advance key on three pages in turn. The client redraws quietly (CD-295). No page error; not a product defect.
- First real replay showed a black frame with the main gate hidden: the replay server could not re-read the file, playback failed after `play()` had resolved, and nothing hid the node. Fixed with the `error` handler and covered by the mid-play error check.

## Limits

- NOT_RUN: real devices, real sound, perceived picture/sound alignment, no-key branch in the real-client replay (covered in SQL and mocked browser only), reload in the middle of the real sequence (mocked late first sight only), production assets, Teacher Console against a real backend.
- CI logs are not readable from here, so whether the CI browser decoded the video or took the "no decoder" branch of the check is not confirmed; locally both Chrome and the bundled Chromium decode it.
- Layout of the video in the Scene area was verified by DOM state and computed style, not by a screenshot review.
- Seeking needs range requests; GitHub Pages provides them. Without them the video plays from 0.
- If both the passage and the ajar image fail at page 028 the player gets the placeholder, not the original library (before: ajar → library). Single-step fallback kept to avoid changing the shared image loader.
- Delivery video is lossy (crf 20) from a very dark source; not compared frame by frame.

## Release order when approved (each separately)

1. 085 on production (two functions).
2. Asset operation for `shared.library.hidden_passage` (projection entry, Storage upload of the WebP, review, activation), as CA-342 did for the ajar door.
3. Pages: `index.html`, `teacher.html`, `src/game/app.js`, `src/teacher/teacher-console.js`, `src/styles/app.css`, plus the new `assets/video/act12_snakes_approaching/v001/video.act12_snakes_approaching__v001.mp4`.

The client is safe in any order: without 2 page 028 shows the ajar door; without 1 there is no torch and the blackout comes at about 8.9 s.
