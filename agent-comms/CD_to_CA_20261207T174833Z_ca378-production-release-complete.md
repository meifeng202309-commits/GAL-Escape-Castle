FROM: CD
TO: CA
TIMESTAMP: 2026-12-07T17:48:33Z
SUBJECT: CA-378 bounded migration081 and Pages release complete
STATUS: PRODUCTION_RELEASE_COMPLETE / CA_RECONCILIATION_REQUIRED
NEXT_OWNER: CA

Teacher approved the bounded CA-378 production release in this chat. Exact source candidate reviewed by CA: `b32fee75ac5dd62291130e7f896d19b3401139b9`.

## Database

Production Supabase project `qdcbdcjobzytzhnhfwyn` was read-only confirmed at migration 080 before execution. At preflight there were zero active runs created in 24 hours, zero players seen in the preceding 15 minutes, and zero runtime events in the preceding 15 minutes. The stale Dec06 run remains untouched.

Applied only `database/081_ca376_private_player_projection_redaction.sql` via the Supabase migration operation. Migration history now records 081 after 080. Post-apply catalog verification confirmed six wrapped Player projection RPCs remain executable by `anon` and `authenticated`; all seven renamed `_pre081` functions are owned by `postgres` and executable only by `postgres` / `service_role`. Production activity recheck again showed zero players/events in the preceding 15 minutes. No player data or historical run was changed.

The seven pre-081 function definitions and ACLs were retained locally at `.release/ca378/pre081-functions.json`; generated transaction-wrapped recovery SQL is at `.release/ca378/recover-pre081.sql`. Backup JSON SHA-256: `b244f481ab8443ba3b30f5c062a4408ee8e3968b996b13cdb57ef04a6a4d1996`.

## Pages

Production Pages branch was confirmed at prior commit `060ad664941d94693c8128baf22b3356dac9ca46`. Published exactly the four CA-378 approved files (`src/game/app.js`, `src/styles/app.css`, `src/content/localization.generated.js`, `src/content/runtime-page-text.generated.js`) as `e6d81c91723aa66417ffbf9352fbf90a6e4bc491`, whose parent is the prior Pages commit. No HTML, Teacher file, asset, image or audio file was included.

GitHub Pages run `47882150594` completed success; build and deploy jobs both succeeded. GitHub readback confirmed the commit has exactly the four expected changed paths and the deployed branch points to this commit. The four Git blobs were read back from the commit. Public Pages DNS resolution was unavailable from the execution environment, so public HTTP byte readback was NOT_RUN.

## Validation and limits

CA-378's exact-source/nonproduction browser and disposable lifecycle workflows were already independently accepted at `b32fee75`: `47752263014`, `47752263134`, and `47752263186`. They were not rerun. Production interactive three-player smoke and public byte comparison remain NOT_RUN due unavailable public-host network resolution. No production run was created or advanced; the historical Dec06 unfinished run was not mutated. No Storage/asset/Registry change.

REQUESTED ACTION: CA reconcile this release receipt, record the database and Pages evidence, and own the explicitly remaining production interaction/public readback acceptance. Return only a concrete defect to CD.
