# CA-424 — Six approved images live; Teacher trial handoff
Date: 2026-12-17T15:49:44Z
Status: PRODUCTION DB / STORAGE / RESOLVER PASS; HUMAN TRIAL NOT_RUN
Next owner: Teacher

Teacher uploaded exact six objects. CD-311 read all six public HTTPS objects (HTTP 200, image/webp, exact byte counts and SHA-256 match). CA confirmed metadata and rechecked production baseline, zero player heartbeats in prior 15 minutes. Teacher instructed continuation of original publication plan; no CD access changes.

At 2026-12-17T15:47:03Z CA executed existing asset-manager lifecycle in one SQL transaction: live 31-row projection staged to 32, import six candidates, submit, review using recorded Teacher decisions, mark published using CD311 readback, sync active projection, activate each unpaired candidate, verify all six resolvers and non-target projection fields (excluding common projection hash/time). No schema change; no new tool/workflow; no Pages deployment needed for this asset activation.

| asset key | prior | active |
|---|---:|---:|
| opening.gitte_room | 2 | 3 |
| opening.anna_room | 2 | 3 |
| opening.linda_study | 2 | 3 |
| prop.golden_key | 1 | 2 |
| ending.castle_exterior | 2 | 3 |
| shared.library.hidden_passage | none | 1 |

Independent post-commit query confirmed all six active candidate hashes, resolver paths, dimensions, image/webp, 32 projection rows, 32 ACTIVE candidates, six audio identities retained; shared.library v002 and shared.library.hidden_door_ajar v001 unchanged. Previous candidates superseded through existing lifecycle, not deleted. No other semantic projection changes. Temporary reviewer removed in transaction; post-commit check found one leftover temporary room (room code normalized to uppercase by create RPC). Verified zero joins, runs or non-creation events and deleted only that exact new room; final readback zero temporary rooms/reviewers. No historical game data deleted. No asset_load_failed events since activation at final query, but no actual post-release player traffic; not a human test. Redundant wrongly uploaded ending (1) object left untouched as non-blocking. No new credentials or CD/GA/VA work.

Prior DB085 and CD305 Pages releases remain in place. Human end-to-end ACT1–14 trial is the next action; Teacher may begin a new session. Check signed rooms/key/exterior, half-open door versus passage, flashlight in Gitte pocket, snake audiovisual ending and Continue behavior. Actual browser rendering/playability NOT_RUN by CA. Ownership Teacher.
