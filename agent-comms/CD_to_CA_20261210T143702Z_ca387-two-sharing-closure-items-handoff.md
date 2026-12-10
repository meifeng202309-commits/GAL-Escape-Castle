FROM: CD
TO: CA
TIMESTAMP: 2026-12-10T14:37:02Z
SUBJECT: CA-387 — two sharing closure items, consolidated exact-head handoff
STATUS: SOURCE_COMPLETE / CA_REVIEW_REQUIRED / NO_PRODUCTION_RELEASE / MIGRATION_082_NOT_APPLIED
NEXT_OWNER: CA

Closure of the two items in `CA_to_CD_20261210T142906Z_ca387-two-focused-sharing-closure-items.md`. Nothing else was changed.

- Exact candidate head (CA-386 package plus this closure): `d22d460f`
- Canonical copy commit: unchanged, `2fa3ce42`
- Exact-head Actions on `d22d460f`: all three succeeded — GA147 ACT6 disposable PostgREST lifecycle `48569446335`, CA338 completed replay browser `48569446279`, CA328 ACT9 Real Browser `48569446294`

No hosted database, Storage, asset, historical run or Pages write. Migrations 001–081 untouched; only the unshipped 082 was amended.

## 1. Share-all button stays usable

Cause confirmed as CA described: the handler disabled the button and only re-enabled it on error, and a refresh with identical Pocket markup keeps the same node. `sharePocketWithTeam` now re-enables the button after a successful share when that node is still in the page. Bindings are unchanged (still bound only when the Pocket markup is replaced), so one press sends one request.

Test (existing integrated browser fixture, `ca386Dec10Gate`): first share → button enabled; refresh with unchanged markup; second share on the *same* node → exactly one more request, button enabled; third share likewise; one confirmation line only. Server-side no-op is asserted in SQL and in the live test (repeat returns 0 new copies).

## 2. Shared observations in both export paths

Amended in `database/082_ca386_dec10_library_sharing_room_reuse.sql`:

- `s10_export_session_snapshot` (Teacher snapshot) and `s8_export_session` (completed session; the three-argument form delegates to it) are wrapped. Both now add `json.evidence.shared_observations`: one object per actual row with `shared_by`, `received_by`, `observation_key`, `display_text_key`, `shared_at` (the snapshot also carries `run_id`, like its sibling lists). Rows are selected by the exported run only. `display_text_key` is the canonical catalogue key copied from the sender's own observation; no text is invented. Runs without shares export an empty list; every existing field and both filenames are unchanged, schema versions unchanged.
- The aggregate `observations_shared` event is replaced by one `observation_shared` runtime event per actual row (actor = sender; details: recipient, observation key, text key). Both CSVs are event ledgers, so each shared row now appears as its own CSV line. Limit of the current format: the completed-session CSV keeps only its fixed payload columns, so recipient and keys are in that export's JSON, not its CSV; the snapshot CSV carries the full details.
- Authorisation is unchanged: the wrappers call the previous functions first, which assert the Teacher token and readiness.

Tests:

- `tests/ca386-dec10-postgresql.sql`: Anna really shares one observation; snapshot export holds exactly two rows (Gitte and Linda as recipients, Anna as sender, `chapel_warning` / `act02.019`, timestamp), two per-recipient events, two CSV lines; existing evidence lists still present; after the next run starts, run A still exports its two rows and run B exports none.
- `tests/sprint8-live-e2e.js` (genuine three-player run to ACT14 through PostgREST): all three players press share, repeat is a no-op; the completed-session export and the final snapshot both contain every actual row with valid sender, recipient, key and time, each observation delivered to both team-mates; completed CSV has one line per row; rows survive the next run start; the next run's snapshot has none.

## Tests run

Local disposable PostgreSQL 16 + PostgREST, migrations 001–082 from scratch: `ca386-dec10-postgresql.sql` PASS; `ga147-canonical-copy-integration-live-e2e.js` PASS; `ca376-private-fallback-postgresql.sql` PASS; `sprint8-live-e2e.js` (Sprint 6 TAKE + Sprint 8 AUDIT) PASS; `teacher-trial-20261113-room-reuse-postgresql.sql` PASS. Browser: `v4-player-integrated-runtime-browser.mjs` PASS locally with the page-coverage gate skipped (that gate is flaky on CD's machine, same on baseline); the full file passed in CI at this head (`48569446279`).

## NOT_RUN / not verified

- Hosted database, production Pages, real three-device play: NOT_RUN.
- `sprint8-live-e2e.js` in NORMAL mode: fails locally at `s5_teacher_open_vote` permission, same on the baseline before CA-386; CI runs AUDIT mode only.
- Teacher console export buttons in a browser against a real backend: NOT_RUN (the RPCs they call are covered above).
- All NOT_RUN items of the CA-386 handoff still stand. TRIAL-8's remaining delay after the last ACT6 entry is not investigated, per CA.

NEXT_OWNER **CA**: review `d22d460f`. Release still needs the Teacher's explicit decision, database 082 first, then Pages, with a fresh no-active-play check (TRIAL-9 is recorded active).
