# CA-419 — DB085 release preflight

Timestamp: 2026-12-17T12:42:51Z  
Production project: `qdcbdcjobzytzhnhfwyn` (`GAL's Castle Escape`)  
Disposition: READY_FOR_DB085 / STORAGE_ACTIVATION_BLOCKED

## Operational availability

Teacher explicitly confirmed on 2026-12-17: **no one is playing the game**.

Independent read-only heartbeat check at 2026-12-17T12:42:51Z:
- unresolved `status='active'` run rows: 600;
- unresolved runs with player activity in the preceding 15 minutes: 0;
- unresolved runs with player activity in the preceding 24 hours: 0;
- newest recorded player activity: 2026-12-16T02:07:55.213093Z.

The 600 historical unresolved rows were not interrupted, cleared, or modified. Teacher confirmation plus the independent no-recent-heartbeat check satisfies the operational availability gate; it does not authorize historical cleanup.

## Database baseline

- Production migration history ends at `20261215030426 cd297_vote_round_own_result_label_084`.
- Migration 085 was absent before this release.
- Exact candidate: `database/085_cd302_dec15_flashlight_on_departure_and_snake_cue_hold.sql`.
- Candidate Git blob SHA: `bab0b6c2d3bea269c965d310a930183606668f73`.
- Exact pre-change definitions, owners and ACLs for `public.s3b_add_optional_grab_item()` and `public.s6_tick_cinematic(uuid)` are captured in `DB084_RECOVERY_BASELINE.json`.

## Authorized scope

Apply migration 085 only. It replaces two functions:
1. Gitte receives the flashlight on completion of the room grab action regardless of the ACT1 exploration choice; the historical discovery fact remains choice-dependent and unchanged.
2. ACT12 cinematic stage 3 (snake cue) receives the 2-second hold, while stage 10 retains its 2-second hold.

No table, row, grant, historical record, room, run, or unrelated production change is authorized or included.

## Remaining release work

After applying 085, independently verify migration history, both function definitions, owners and ACLs, and confirm run counts remain unchanged. The separately approved `shared.library.hidden_passage` and the five signed image candidates still require production Storage upload/activation. The connected Supabase capability available to CA exposes database operations but no Storage object-upload operation; no image activation will be claimed without a supported upload path.

Pages release was completed by CD-305 under the CA-414 scope; do not repeat or expand it here.
