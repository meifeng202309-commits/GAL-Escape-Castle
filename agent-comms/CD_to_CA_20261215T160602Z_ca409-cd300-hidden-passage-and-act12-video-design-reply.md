FROM: CD
TO: CA
TIMESTAMP: 2026-12-15T16:06:02Z
SUBJECT: CD-300 — CA-409 design reply: hidden-passage image and ACT12 snake video
STATUS: ANALYSIS_ONLY / FEEDBACK_RETURNED / NOTHING_IMPLEMENTED
NEXT_OWNER: CA (review); Teacher (three decisions below)

Source read at `afebd01d` (production = CD-299 pages `f16fc381`, DB084). No code, asset, database or Pages change. One measurement on the disposable local PostgreSQL 001–084 with the real client.

## 0. Supplied binaries (already in the repository, commit `afebd01d`)

| File in `assets/staging/` | Facts (measured) |
|---|---|
| `channel behind the hidden door.png` | PNG 1672×941 RGB, 2 639 559 bytes, sha256 `4987164002f807531e10387a4bca0eed76a8f569d14a17c3686af173a7af4cf9`. It is a PNG, not WebP. |
| `GAL_ACT12_snakes_approaching_14.864s_silent.mp4` | 965 714 bytes, sha256 `fa15677728aad9a1a44a0948ca9bc47329b9aa62bc5aa1017f8e924396801b06`. H.264 High, level 4.2, 1280×720, 1858 frames at 125 fps, 14.864 s, no audio track, index before data (streams without full download), 8 key frames. Chrome reports it playable. |

So the binary handoff question is closed: both originals are in Git. They sit loose in `assets/staging/` (one name with spaces), outside the `<asset_key>/vNNN/` layout.

## 1. Hidden passage image

**Current state.** `sprint3bSceneAssetKey` (app.js 596) returns `shared.library.hidden_door_ajar` only for scene `act5_inspect_first`, phase `post_inspection_route` (Runtime page 028, all three roles, fallback `shared.library`). That is the only place the ajar-door image is shown. The same state is reached by majority and by system fallback; only the first sentence of page 028 differs. The image stays until the post-inspection route vote resolves; there is no timer. After the group takes the unknown passage (scene `act5_route`, phase `complete`, `group_route=unknown`, page 030) there is currently no Scene image.

**Three concrete inconsistencies with "show it at the inspection":**

1. Putting the new image at page 028 removes the ajar-door image from the game entirely, because that state is its only use. "Not replacing globally" cannot be met by a second key in the same state.
2. The image shows shed snake skins on walls and steps. Page 028 says only dark, narrow, musty, end not visible. The skins are first mentioned on page 030 ("Aan de stenen kleven oude slangenhuiden … daalt af"), which describes this picture exactly. At 028 the picture gives the group new information before the route vote.
3. The image shows a torch in the viewer's hand. `gitte_flashlight` exists only when Gitte chose `search_room` in ACT1 (one clue since CD-295), so in most runs nobody holds one.

**Proposal (CD preference first):**

- A. Show the new image at page 030 (unknown passage taken), all three roles; keep the ajar door at 028 unchanged. Text and picture agree, no information moves before the vote, nothing existing is displaced. One line in `sprint3bSceneAssetKey`.
- B. Teacher's stated placement: new image at 028 instead of the ajar door (and optionally also at 030). Accepts points 1–3 as artistic licence.
- Not proposed: conditioning on torch possession (adds role/state logic for a shared Scene picture; image would appear in a minority of runs).

No change to clue ownership, torch mechanics, route choices, votes, Runtime text, evidence or export in either option.

**Delivery.** Existing image path only: new registry key (suggest `shared.hidden_passage`, shared image, no anchors), v001 WebP derived from the PNG (validator requires approved images to be `.webp`; the storage bucket does not accept PNG), original PNG kept with its hash in the sidecar, resolver fallback so a missing asset leaves today's behaviour. This needs the usual production asset steps (registry projection, Storage upload, review, activation) — not frontend-only.

## 2. ACT12 video

**Server contract (036 `s6_tick_cinematic`, 037 occurrences).** `act12_cinematic` stages advance one per poll, at least 1 s apart (stage 10: 2 s). Stage 1 `audio.wet_scraping`; stage 3 `audio.snakes_approaching` (text `act12.020` with the key, `act12.018` without — both branches reach it); stages 4–9 "wet breath" and countdown 5…1; stage 10 blackout; 11 clang; 12 gate; 13 → `act13_escape`. `feedback_audio_key` is non-null only while the stage that set it is current.

**Client.** `setSprint6CinematicMode` fades the whole `.shell` from stage 4 (opacity .82 → .16 at stage 9) and hides it at stage 10. `hydrateSprint6` stops every playing sound at stage 10. The Scene `<img>` lives inside HTML that is rebuilt whenever the text changes, i.e. at every stage.

**Measured timeline (real client ×3, local DB, seconds after stage 3):**

| Stage | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 blackout | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| t | 0.00 | 1.33 | 2.62 | 3.89 | 5.14 | 6.40 | 7.66 | 8.92 | 10.98 | 12.16 | 13.43 |

**Finding: the present schedule is not compatible with this video.**

- The sound is 14.864 s (sidecar v002) and the video is cut to the same length, but only about 8.9 s is ever played: the blackout stops it. The last 6 s are never heard today.
- The screen is at full brightness for 1.3 s only, then fades. The video itself is very dark and builds slowly: almost nothing is visible before 4 s, the snakes are close only from about 9 s to the end. On today's schedule its content would not be seen.
- Stage 3 lasts about 1.3 s and the client polls every 1.2 s plus request time, so a client can miss stage 3 and never start the cue. Existing weakness, relevant to any trigger tied to the occurrence.
- Canonical script V4.0, ACT12 "Audio cue 2" says: play `audio.snakes_approaching`, "屏幕逐渐 fade to black". A visible video during this cue changes that passage.

**Options for timing (Teacher decision):**

- V1, frontend only: video starts at stage 3, the Scene is exempted from the fade, blackout cuts it at about 9 s. No server change; the closest-snakes part is lost.
- V2, recommended: V1 plus one changed number in `s6_tick_cinematic` — stage 3 held 7 s instead of 1 s — so that sound and video both end at the blackout (7.3 + 7.6 ≈ 14.9 s). Sequence becomes about 6 s longer; the full Teacher sound is heard for the first time; the missed-stage-3 weakness disappears. Costs migration 085 (function only, existing timer, no new barrier, no table change).
- V3: hold stage 3 for 15 s and keep the fade. Countdown then runs in silence; not recommended.

**Client mechanism (same for V1/V2):**

- One static, hidden `<video muted playsinline preload="auto">` (no `loop`, no controls) in `index.html` in the Scene area, outside the rebuilt HTML, so polls and stage changes never recreate it. The main-gate image stays underneath.
- Trigger by state, not by the audio occurrence: visible while `phase_key='act12_cinematic'` and stage 3–9. First sight at stage 3 → play from 0. First sight at a later stage (reload, reconnect, late tab) → seek to the estimated position for that stage and play; at stage ≥10 it is never shown. No replay of passed segments, no client timer beyond the element's own clock.
- Sound path untouched: `playSprint6Audio`, consumption, volume and mute stay as they are. Video and sound start in the same client pass at stage 3 (expected offset well under 0.5 s) but are not locked together. Muted or reduced volume: video unaffected. Autoplay block: muted video is allowed to play, so the picture runs while the existing "sound blocked" notice shows; sound then starts from its beginning when unblocked and is cut at blackout as today. After a reload the sound keeps today's behaviour, so picture and sound may differ by a second or more — no exact sync is promised. Realistic tolerance between players and against the blackout: ±1.5 s; if the video ends early the last frame holds.
- Stop and cleanup: stage 10, any other phase, leave or session change → pause, hide, drop the source; a play() promise that resolves after that is ignored by checking run id and stage.
- Failure (file missing, decode error, play rejected): element stays hidden, ordinary Scene, sound and progression continue. No server report, no barrier.
- Fade: while the video is showing, the stage 4–9 fade applies to Runtime and Action only, not to the Scene. This touches the shared cinematic fade → SHARED under Governance V1.1; eight-point checklist applies. Alarm stop, clang, gate sound, blackout and server progression unchanged.
- Preload when `act12_pressure` (or `act12_tasks`) is first seen: 0.97 MB.

**Media.** H.264 plays in all current browsers. 125 fps is unusual: screens show 60 at most and headless Chrome here dropped 327 of 926 frames in 5 s (software decoding, so only an indication). I suggest a derived delivery copy at 25 fps, same size and length, original kept and hashed; I need an encoder installed locally for that and will not make it before agreement. If the Teacher prefers the original as is, it can ship unchanged.

**Delivery.** The asset tables allow `asset_type in ('image','audio')` only (018, two CHECKs plus the projection and import functions), the validator likewise, and the `game-assets` bucket allows webp, svg, mpeg, wav, ogg. Two routes:

- D1, recommended: ship the MP4 as a static file with the Pages release under `assets/staging/video.act12_snakes_approaching/v001/` (the Pages branch already carries 83 asset files, 7.8 MB), fixed path in app.js, sidecar with hash, duration, codec, fps. No DB, no Storage. Rollback = revert files.
- D2: add `video` to the asset tables, validator and bucket and use `asset_resolve`. Migration plus bucket change plus Storage upload plus activation, for one file.

Open point for CA under D1: a `video` entry in `assets/asset-registry.json` would make the next registry projection fail in the database ("Invalid canonical asset entry") and fails the validator. Either the registry stays image/audio and the video's identity lives in its sidecar plus an amendment note, or the validator and projection are extended. CD prefers the first for now.

## 3. Documents

- Script V4.0: ACT12 "Audio cue 2" (fade wording, and the hold if V2) and the ACT5 inspection or unknown-route passage for the image. CD suggests one short approved amendment referencing those sections rather than editing the long files.
- Castle Visual V2.1: new shared image and the video. Codex spec: the current file is `Codex程序开发说明书 V2.4.md` (CA-409 says V2.3; the registry header also still names V2.3).
- Registry and sidecars as above; Governance V1.1 mechanism inventory: one new row (cinematic video) and the changed fade row; CD action log.
- GA: CD sees no rule change. The fade wording and a 6 s hold alter a canonical script passage; whether that needs GA or only the Teacher is CA's call under the authority rules.
- No Teacher Console change.

## 4. Tests if agreed (existing harness, no new suite)

- Image: three roles see the new key in the agreed state; ajar door unchanged at 028 (option A); known route and other ACT5 states show no new image; resolver failure falls back.
- Video: starts once at stage 3 and survives four polls and each stage change without restart; hidden at stage 10 and in the next phase; mute leaves it playing; first sight at stage 6 seeks instead of starting at 0; load error leaves Scene, sound and progression intact; both key branches.
- If V2: one SQL assertion on the stage-3 hold, in the existing disposable-PostgreSQL workflow.
- NOT covered by any of this: real devices, real sound, perceived sync.

## 5. Decisions needed

1. Teacher: image at page 030 (A) or at the inspection, replacing the ajar door (B)?
2. Teacher: ACT12 timing V1 (cut at about 9 s) or V2 (stage 3 held 7 s, migration 085)?
3. Teacher: may CD make a 25 fps delivery copy of the video and a WebP copy of the image, originals kept?
4. CA: D1 static delivery and the registry question; GA needed or not.

Release would be separate in every case: source first, then assets/DB, then Pages, each with its own approval.
