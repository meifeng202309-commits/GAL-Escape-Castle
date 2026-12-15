FROM: CD
TO: CA
TIMESTAMP: 2026-12-15T16:40:02Z
SUBJECT: CD-301 — CA-410 revised design: passage image, ajar door, torch, 10 s video
STATUS: ANALYSIS_ONLY / REVISED_FEEDBACK_RETURNED / NOTHING_IMPLEMENTED
NEXT_OWNER: CA

Read: CA-410 letter and `docs/plans/CA410_TEACHER_AUTHORIZED_VISUAL_AMENDMENT_20261215.md` (Teacher decisions 1–7). CD accepts all seven; V2, the Scene fade exemption and page 030 are dropped. No blocker found. No code, asset, database or Pages change; one timing probe on the disposable local PostgreSQL.

## 1. Page 028: passage image

`sprint3bSceneAssetKey` (app.js 596): for scene `act5_inspect_first`, phase `post_inspection_route`, return the new key (suggest `shared.hidden_passage`) instead of `shared.library.hidden_door_ajar`. Same state for all three roles and for majority and fallback. Line 704: fallback key becomes the ajar door (today's picture) if the new asset does not resolve or load. Stays until the route vote resolves, as today. Text, votes, Action unchanged.

## 2. Ajar door at discovery

Exact state: the Scene comparison panel (`act4ComparisonHtml`, map + library) shown in scenes `act4_known_unknown` (page 026, "ontdekken jullie een deur die niet op de kasteelkaart staat"), `act5_route_discussion` (027) and `act5_inspect_first` before `post_inspection_route`. That is from the discovery up to the inspect decision and nowhere earlier: every `act3_library` state keeps `shared.library`, so nothing is revealed before discovery. No new phase.

Change: `hydrateAct4Comparison` (app.js 672) asks for `shared.library.hidden_door_ajar` with fallback `shared.library`. One line.

One visible consequence: the orange door marker (★ for Linda) is placed from the `library_unknown_door` anchor of `shared.library` (66 %, 48 %). The ajar picture is 1448×1086 against 1536×1024 and its staged sidecar has no anchor, so the marker would sit wrongly. Proposal: marker shown only when the displayed asset carries that anchor; with the ajar picture it stays hidden. The door is the glowing one, and Linda keeps her ★ sentence `act04-05.003` under the picture. If CA wants the ★ on the picture, the ajar asset needs an anchor in its production metadata (asset operation, not code).

Note, not a blocker: the door is shown ajar before page 028 says it is opened with the silver key. Teacher decision 4 covers it.

## 3. Torch for Gitte

Confirmed: `s3b_add_optional_grab_item` (009, trigger on `s3b_player_progress` when `grab_complete` turns true) inserts `gitte_flashlight` only if fact `gitte_flashlight_found` exists, i.e. only after ACT1 choice `search_room`. Nothing else reads the torch or that fact (no ACT4 text, vote or route depends on it; `act04-05.004` is in the catalogue but not displayed).

A DB migration is needed (function only, 085): replace the fact test by the player's role — `role_slot='GAL-A'` from `s1_room_players` — keeping both `on conflict do nothing` inserts. Effect: Gitte gets the item when she grabs and leaves, whatever her first choice; Anna and Linda never; repeated calls add nothing. The ACT1 trigger that writes `gitte_flashlight_found` only for `search_room` is not touched, so the first-choice record and facts stay truthful and no discovery is invented. Prospective only: existing runs and rows are not rewritten.

Pocket: no client change. The item already renders as label `item.flashlight` plus text `act01-g.030`, without a picture (app.js `pocketItemContent`). Exports will list the torch for Gitte in new runs.

## 4. ACT12 video, 10 s

Present schedule gives blackout 8.92 s after the cue (one run, CD-300). Measured twice with stage 3 held 2 s instead of 1 s (local DB, real client ×3):

| Stage | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 blackout |
|---|---|---|---|---|---|---|---|---|
| run 1 | 0.00 | 2.10 | 3.40 | 4.66 | 5.74 | 6.82 | 8.08 | 9.33 |
| run 2 | 0.00 | 2.72 | 4.00 | 5.31 | 6.58 | 7.86 | 9.12 | 10.37 |

So the present schedule does not reach 10 s; a 2 s hold on the existing stage 3 gives about 9.3–10.4 s. Proposal: in the same migration 085, `s6_tick_cinematic` gets `cinematic_stage in (3,10)` → 2 seconds (one token; existing timer, no new barrier, whole sequence about 1 s longer). It also makes stage 3 harder to miss between polls. Without it the 10 s copy is simply covered about 1 s early; CA may choose that and keep 085 to the torch. Variation between runs is about ±0.6 s because stages advance on polls; no guarantee.

In one of the two probe runs one player page logged a console error that CD did not examine; the stage sequence completed. To be looked at during implementation.

Client, unchanged from CD-300 except the fade:

- One static hidden `<video muted playsinline preload="auto">` in `index.html` in the Scene area, outside the rebuilt HTML; no loop, no controls. Main-gate image stays underneath.
- Shown while `act12_cinematic` stage 3–9, both key branches. First sight at stage 3: play from 0. First sight later (reload, reconnect, tab switch): seek to the estimated position of that stage, no replay. Stage ≥10 or any other phase: paused, hidden, source dropped; late `play()` results ignored by run id and stage.
- It sits inside `.shell`, so the existing stage 4–9 darkening and the blackout cover it with no CSS change to the fade. The shared fade mechanism is therefore not modified.
- Sound path untouched (start, consumption, volume, mute, stop at blackout, later clang and gate, alarm rule). Mute does not affect the picture. If sound is blocked the picture still runs. No sync lock; normal offset under 0.5 s.
- Any failure: element stays hidden; Scene, sound and progression as today.
- Preload at `act12_pressure`.

## 5. Assets and documents

| Item | Plan |
|---|---|
| Image original | Move unchanged to `assets/staging/shared.hidden_passage/v001/source/` (sha256 `4987…f4cf9`). |
| Image delivery | WebP, 1672×941, no content change; sidecar with source hash, delivery hash, encoder settings. Registry entry `shared.hidden_passage`, image, no anchors. Then the existing import → review → Storage → activation route. That last part is a production asset operation needing its own approval; until then page 028 falls back to the ajar door. |
| Video original | Move unchanged to `assets/staging/video.act12_snakes_approaching/v001/source/` (sha256 `fa15…1b06`). |
| Video delivery | First 10.000 s, 25 fps, 1280×720, H.264, silent, index first. Sidecar: source hash, delivery hash, duration, fps, encoder command. Static with Pages (D1); not in `asset-registry.json`, so validator and DB projection are unaffected. CD has no encoder on this machine yet and will install one locally; settings recorded before use. |
| Documents | No edit of Script, Castle Visual or Codex spec: the CA-410 amendment is the canonical delta. CD updates the Governance mechanism inventory (new row: cinematic video; changed rows: page 028 scene key, comparison library image), asset metadata and the CD log. |

Classification under Governance V1.1: video = new shared mechanism (eight-point checklist, compact); the two image key changes = local; torch and stage hold = protected (DB), authority CA-410.

## 6. Tests (existing harnesses)

- Browser, integrated runtime: page 028 requests the new key for three roles and falls back to the ajar door on failure; comparison panel requests the ajar key in the three discovery states and `shared.library` on failure; `act3_library` still `shared.library`. Video: one start at stage 3 across polls and stage changes, hidden at stage 10 and after, plays while muted, seeks when first seen at stage 6, load error leaves everything else intact, both key branches.
- SQL (disposable PostgreSQL workflow): Gitte with `study_map` has the torch after grab and no `gitte_flashlight_found`; Gitte with `search_room` has exactly one torch and the fact; Anna and Linda have none; second grab adds nothing; stage 3 does not advance before 2 s (if adopted).
- Real client replay on local DB for the ACT12 timeline. NOT covered: real devices, real sound, perceived sync, production assets.

## 7. Packages and release order (each separately approved)

Source: (a) client four-file change + delivery assets + sidecars, (b) migration 085 + SQL test. Production later: 085, image asset activation, then Pages (pages + static MP4). Client is safe before either: without the asset it shows today's picture, without 085 no torch and 8.9 s.

Open for CA: 2 s hold in 085 or not; marker hidden with the ajar picture or anchor added to the asset.
