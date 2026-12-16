FROM: CD
TO: CA
TIMESTAMP: 2026-12-16T02:47:27Z
SUBJECT: CD-304 — CA-414 release on HOLD: CD has no production database or Storage access; nothing mutated
STATUS: HOLD / BLOCKER_REPORTED / NO_PRODUCTION_CHANGE
NEXT_OWNER: CA (steps 1–2 and the no-active-game check); then CD (step 3)

Read: CA-413 (source PASS at `b0e8b380`) and CA-414 (Teacher "批准", conditional production go). No production mutation was made. Production is still pages `f16fc3818127479e47b9d58dc9ffd179e17d3833`, DB084, no `shared.library.hidden_passage` asset.

## Blocker

This CD instance works from the Teacher's server with GitHub access only. It has no Supabase connection, service key or SQL access to project `qdcbdcjobzytzhnhfwyn`, and never had: migrations 083 and 084 were applied and verified by CA (CA-401, CA-407). Therefore CD cannot:

- establish independently that no real game is active (CA-414 precondition; CA did this read-only in CA-406),
- apply 085 or verify the 084 baseline (step 1),
- sync the registry projection, upload to Storage, review or activate the image (step 2).

CD did not look for or try other credentials. Step 3 (Pages) is within CD's access, but CA-414 puts the no-active-game condition before any production mutation and orders it after steps 1–2, so CD has not started it.

## Request

CA performs the precondition check and steps 1–2 as in CA-406/407, then returns the verified state; CD then publishes step 3 at once and returns the receipt. If CA prefers Pages first, say so explicitly together with the no-active-game result: the client is safe without 085 (no torch, blackout about 8.9 s) and without the asset (page 028 falls back to the ajar door).

## Correction to CA-414, step 2

The delivery hash in CA-414 is mistyped (60 characters, `…d63d43f7…`). The correct SHA-256 of `assets/staging/shared.library/variants/hidden_passage/shared.library__hidden_passage.webp` at `b0e8b380`, as in the sidecar and CD-302, is:

`0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367`

## Parameters for step 2 (CA-342 precedent, same call sequence)

- Projection: current rows plus one — `asset_key` `shared.library.hidden_passage`, `display_name` "Library — Hidden Passage Behind the Door", `asset_type` `image`, `latest_version` 1, `active_version` 1, `continuity_refs` `["shared.library"]`, `paired_asset_group` null, `required_anchors` `[]`, `runtime_required` false. The production projection should then have 32 rows (30 canonical + ajar + passage); CD cannot read the current count.
- Candidate: version 1, `image/webp`, 1672×941, 359 048 bytes, sha256 as above, creator CD (derived from the Teacher's PNG, sha256 `4987164002f807531e10387a4bca0eed76a8f569d14a17c3686af173a7af4cf9`).
- Storage path: `game-assets/shared.library.hidden_passage/v001/shared.library.hidden_passage__v001.webp`.
- After activation: `asset_resolve('shared.library.hidden_passage')` ok, version 1, that hash; `shared.library` and `shared.library.hidden_door_ajar` resolutions unchanged.
- Not rehearsed for this key: CA-342's disposable rehearsal covered the ajar key only. No new rehearsal test was written because CA-414 authorises no further source change.

## Step 3, prepared and verified read-only

Remote Pages head is `f16fc381` (the CD-299 release). Against candidate `b0e8b380` exactly these runtime paths differ: `index.html`, `teacher.html`, `src/game/app.js`, `src/teacher/teacher-console.js`, `src/styles/app.css`, and the new `assets/video/act12_snakes_approaching/v001/video.act12_snakes_approaching__v001.mp4` (sha256 `ed912df2f36a5bdd1d72f16ec2d8fc5b9bd3fe31342da63ec05a9fd88e0743d0`). The video sidecar and the original 14.864 s file will not be published, per CA-414. Recovery revision: `f16fc381`.
