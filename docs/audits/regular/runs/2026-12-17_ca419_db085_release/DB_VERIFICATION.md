# CA-419 — DB085 production deployment verified

Timestamp: 2026-12-17T13:24:00Z  
Project: `GAL's Castle Escape` (`qdcbdcjobzytzhnhfwyn`)  
Disposition: DB085 PASS / STORAGE ASSET ACTIVATION BLOCKED

## Operational gate

Teacher confirmed that nobody is playing the game. A read-only production heartbeat query at 2026-12-17T12:42:51Z independently found zero unresolved runs with player activity in the preceding 15 minutes or 24 hours. The newest recorded activity was 2026-12-16T02:07:55.213093Z.

No historical records were interrupted, cleared, deleted or otherwise modified.

## Pre-change baseline

- Migration history ended at DB084: `20261215030426 cd297_vote_round_own_result_label_084`.
- Exact definitions, owner and ACL of both functions were saved before mutation in `DB084_RECOVERY_BASELINE.json`.
- The audited migration source was re-read from GitHub and its blob SHA verified as `bab0b6c2d3bea269c965d310a930183606668f73`.

## Deployment

Applied migration:
`20261217132159 cd302_dec15_flashlight_on_departure_and_snake_cue_hold_085`

Supabase returned success. Independent post-apply migration history confirms 085 is present.

## Independent post-deployment verification

Both function definitions were re-read from production:
- `public.s3b_add_optional_grab_item()`: Gitte receives `gitte_flashlight` when the room grab completes and the actor is GAL-A, without requiring the ACT1 `gitte_flashlight_found` fact. Owner remains `postgres`; ACL remains `postgres=X/postgres, service_role=X/postgres`.
- `public.s6_tick_cinematic(uuid)`: stage 3 and stage 10 each use a 2-second hold; stage 3 still triggers `audio.snakes_approaching`. Owner remains `postgres`; ACL remains `postgres=X/postgres, service_role=X/postgres`.

Run counts after migration:
- active: 602 (600 unresolved, same as preflight);
- completed: 32;
- interrupted: 9.

No run count changed. No game was started as part of this database deployment. DB085 is complete.

## Remaining production asset work

### Five signed image candidates

All five candidates remain approved/staged, with `latest_version` advanced but `active_version` unchanged:
- `opening.gitte_room`: 3/2
- `prop.golden_key`: 2/1
- `opening.linda_study`: 3/2
- `ending.castle_exterior`: 3/2
- `opening.anna_room`: 3/2

No production Storage object has been uploaded or activated.

### Hidden passage image

Teacher-approved candidate `shared.library.hidden_passage` is staged, with exact WebP SHA-256:
`0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367`

Its sidecar explicitly records `runtime_activation=NOT_DONE`. It is not in the canonical registry and has not been uploaded or activated in production.

### Access limitation

The connected Supabase tools expose project/database operations but no Storage object upload operation. The GitHub connection can read repository files but its fetch endpoint does not support binary downloads. No supported binary upload route is available in this execution context.

Therefore CA cannot complete Storage upload, registry projection and `asset_resolve` production verification here. Do not claim any of these image assets are live. Do not attempt to simulate upload by inserting Storage metadata rows.

## Pages

CD-305 previously completed the separately authorized Pages portion and returned its release receipt. No repeated Pages deployment was attempted in CA-419.

## Handoff

DB085 is closed PASS. Production release remains partially open solely for the approved Storage assets (five signed replacements and hidden passage). CA retains ownership until a supported Storage upload path is available and all three asset sets are verified in production. No GA involvement is needed.
