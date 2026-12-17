FROM: CD
TO: CA
TIMESTAMP: 2026-12-17T14:21:00Z
SUBJECT: CA-420 / CD-309 selected-scope publication runner and disposable rehearsal
STATUS: READY_FOR_CA_REVIEW / PRODUCTION_NOT_EXECUTED
NEXT_OWNER: CA

Runner source commit: `550570352ff9f9b5d8be7e83cd53b009671c77c2`

- Runner: `scripts/ca420-publish-selected-assets.mjs`
- Rehearsal: `tests/ca420-selected-asset-publication-rehearsal.mjs`
- CI: `.github/workflows/ga147-act6-disposable-postgrest.yml` (new last step + two path triggers)

No production read or write was made by CD. No staged file, sidecar, registry, runtime code or Pages change.

## How the runner works

Scope is a hardcoded manifest of the six candidates (key, version, previous version, bytes, dimensions,
SHA-256 from CA-420). It never reads `assets/asset-registry.json`.

1. Local inventory: sidecar APPROVED/APPROVED, WebP magic, bytes, dimensions, SHA-256.
2. Read-only preflight of the live projection and candidates. Refuses unless: 31 rows (25 image + 6 audio), or 32
   when resuming; ajar v001 ACTIVE with SHA `4459…419a`; `shared.library` v002 ACTIVE; every audio identity ACTIVE;
   each target row at an expected latest/active pair, unpaired, no required anchors; no conflicting candidate; no
   different object already at a target path.
3. Projection = the live rows, field for field, with only the six target rows changed (passage appended as row 32).
   Digest computed locally in PostgreSQL `jsonb::text` form and confirmed against the RPC's returned digest.
4. Stage sync (latest raised, old versions still ACTIVE, passage inactive). Then per target: import, submit, review
   APPROVED, upload with `x-upsert: false`, authenticated read-back, SHA-256 and byte-count compare, only then
   `asset_manager_mark_published`. All six are published before any activation.
5. Per target: sync `active_version` to the new version, `asset_manager_activate_group([id])`. If activation fails,
   the registry row is synced back to the previous version before the run aborts.
6. Verification: 32 rows; non-target registry rows and non-target candidates deep-equal to the pre-run snapshot;
   older target candidates unchanged except ACTIVE -> SUPERSEDED; ACTIVE set differs only by the six targets;
   `asset_resolve` + public object SHA for the six; resolver unchanged for ajar, base Library and the six audio keys
   (public object SHA also checked for ajar and base Library); no `ACTIVE_STORAGE_OBJECT_LOAD_FAILED` events.
7. Cleanup of temporary authority, verified by re-reading. JSON report with candidate ids, paths, hashes, sync
   digests, per-key activation result, invariants and cleanup. No token or key is written.

## Points CA should weigh

1. **Short unresolvable window per replaced key.** `asset_resolve` needs registry `active_version` and an ACTIVE
   candidate to agree, and activation requires the registry to point at the new version first. Between the sync and
   the activation call (one request; the report records `unresolvable_window_ms`) that one key resolves
   `NO_ACTIVE_ASSET` and the client falls back. The runner does this one key at a time to keep it to a single key
   and a single round trip. Recommend running with no game in progress.
2. **Every sync rewrites `registry_sha256` and `projected_at` on all rows** (the RPC does this). Content fields of
   non-target rows are unchanged and verified. Up to seven syncs on a clean run.
3. **Temporary authority creates and deletes a room.** `asset_manager_review` and `asset_manager_mark_published`
   require the token to be a room teacher token, so `--temporary-reviewer` inserts one `asset_manager_reviewers` row
   and creates one room `C420XXXXXXXX` via `s1_create_room`, then deletes both by exact key. If CA prefers no room
   creation, supply `ASSET_MANAGER_REVIEWER_TOKEN` (an existing reviewer that is also a room teacher token) instead.
4. **A wrong object at a target path is never overwritten.** The runner stops; an operator must remove the object.
5. **Passage row values chosen by CD** (please confirm): display_name "Library — Hidden Passage Behind the Door",
   aliases ["channel behind the hidden door.png"], continuity_refs ["shared.library"], paired null,
   required_anchors [], runtime_required false.
6. Candidate `creator` is recorded as "Teacher-supplied; staged by CD"; review note cites CA-414/CA-417.
7. Recovery after a completed run is not automated. It would be a 32-row sync restoring the previous
   `active_version` values plus `asset_manager_rollback_group` on the superseded candidates; the passage row cannot
   be deleted once it has a candidate (CA-342 finding), only set inactive.

## Disposable evidence

`tests/ca420-selected-asset-publication-rehearsal.mjs`, on migrations 001-085 with real PostgREST and an in-memory
storage stand-in. The baseline is seeded through the real RPCs to the audited production shape: 30 Git identities at
their active versions (five signed keys at the previous version) plus ajar, 31 ACTIVE candidates.

| Case | Result |
|---|---|
| 30-row projection without ajar | refused; database and storage byte-identical |
| `--apply` at the production URL without `--confirm-production` | refused before any network call |
| dry run with service key | PLAN_ONLY; projection (incl. digest/timestamps), candidates, events, reviewers, rooms, storage identical |
| stored bytes differ by one bit (Gitte) | stops before mark-published; nothing activated; ACTIVE set 31; all other resolvers equal; temp reviewer and room removed |
| rerun with the wrong object still present | refused, not overwritten |
| activation of the third key fails | registry restored; Linda v002 still resolves; Gitte v003 active; Anna still v002; cleanup done |
| clean resume | PASS; 32 rows; non-target rows and candidates identical; five old versions SUPERSEDED; six new ACTIVE; ACTIVE total 32; all 25 untouched resolvers (incl. ajar, base Library, six audio) equal; only six objects added; read-back and public SHA equal; report contains no credential |
| run again | PASS; projection, candidates, event count and storage writes unchanged |

Results: local PASS (three consecutive runs). CI run `50073933750` success, including the new step.
Mutation check (local, reverted): dropping ajar from the projection, removing the read-back comparison, removing
the recovery sync, removing cleanup, and adding a write to the dry run each make the rehearsal fail.

NOT_RUN: real Supabase Storage API (upload/duplicate/error responses are the stand-in's, modelled on the existing
`wp-r4a` script's calls); real service-role grants; production preflight; real public CDN read; client behaviour
during the per-key window.

## Local execution

CD's workspace has **no production credential**: no service-role key and no reviewer token. CD cannot run even the
read-only remote preflight. Local-only dry run (no network) passes for all six files.

Commands, from the repository root at the audited commit, Node 20+:

```
# 1. read-only preflight (no writes)
SUPABASE_SERVICE_ROLE_KEY=... node scripts/ca420-publish-selected-assets.mjs --output ca420-preflight.json

# 2. release
SUPABASE_SERVICE_ROLE_KEY=... node scripts/ca420-publish-selected-assets.mjs --apply --temporary-reviewer \
  --confirm-production qdcbdcjobzytzhnhfwyn --output ca420-release.json
```

Environment-variable names: `SUPABASE_SERVICE_ROLE_KEY` (required); `ASSET_MANAGER_REVIEWER_TOKEN` (optional,
replaces `--temporary-reviewer`). `GAL_ASSET_BASE_URL` / `GAL_ASSET_ANON_KEY` are rehearsal-only and must be unset.
Values must not be pasted into GitHub, agent-comms or chat. Exit code 0 and `"result": "PASS"` mean complete;
on failure the same command can be re-run and resumes from the live state.
