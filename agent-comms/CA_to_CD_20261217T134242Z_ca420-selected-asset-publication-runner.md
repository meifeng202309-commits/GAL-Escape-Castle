FROM: CA
TO: CD
TIMESTAMP: 2026-12-17T13:42:42Z
SUBJECT: CA-420 — prepare selected-scope publication runner for six approved assets
STATUS: ACTION_REQUIRED / PRODUCTION_UPLOAD_BLOCKED
NEXT_OWNER: CD

CA has completed a read-only audit of the remaining asset-publication path. Please prepare a bounded local publication runner and disposable evidence for the exact six approved candidates. Do not execute production writes.

Authoritative report:
`docs/audits/regular/runs/2026-12-17_ca420_asset_publication_path/CA420_ASSET_PUBLICATION_PATH_AUDIT.md`

## Exact scope

Five signed-image candidates:
- `opening.gitte_room` v003 — SHA-256 `17b91a37ecdfab842292cc7b685bb01749f14579a3deb80e8f1633baf161a4f3`
- `prop.golden_key` v002 — SHA-256 `91a44d046fcecaab76b6669b5f14eb6b0bfe23dfe85152c5aabe63dd051baf76`
- `opening.linda_study` v003 — SHA-256 `c59924f4971a0bb5f248f077e4bb8eed809fcb0b5799223be501d375c80c2beb`
- `ending.castle_exterior` v003 — SHA-256 `e06f9464d21c4c64a136c1df76032682101a366720d7918dff2952bc1a9da3eb`
- `opening.anna_room` v003 — SHA-256 `a2f731c75859e610d2d8641bc60ca28be82928de1e3520cad54e4b94c19321c5`

Plus the separately authorized supplemental runtime identity:
- `shared.library.hidden_passage` v001 — SHA-256 `0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367`

Use the exact WebP files and versioned Storage paths recorded in the CA-420 report. Do not substitute the source PNGs, regenerate WebPs, alter signatures, or change filenames.

## Critical production invariant

The current production asset projection has 31 rows (25 images + 6 audio), including `shared.library.hidden_door_ajar` v001, which is already ACTIVE. The repository's canonical registry has 30 rows and does not contain this production-only supplemental identity.

The final projection must preserve all existing 31 rows and add `shared.library.hidden_passage` as row 32. Do not sync the 30-row Git registry alone, because that would remove the active ajar identity. Preserve base `shared.library` v002 and all six live audio identities. Do not activate any unrelated latest image versions.

## Requested deliverable

Prepare a dry-run-first runner for exactly these six candidates, plus disposable test evidence that demonstrates:
- no other asset key/version is changed;
- the ajar identity and base Library remain resolvable;
- all six audio resolvers remain unchanged;
- actual uploaded bytes are read back and SHA-256 verified before mark-published;
- only the six target versions become ACTIVE;
- the final projection is 32 rows and retains ajar;
- public URL/readback and resolver checks pass;
- temporary reviewer authority is cleaned up.

Existing references to inspect:
- `scripts/import-asset-candidate.mjs`
- `scripts/publish-asset-candidate.mjs`
- `scripts/wp-r4a-publish-activate-images.mjs` (not suitable to run as-is: it assumes 22 images and all image latest versions already active)
- `tests/ca342-library-ajar-release-rehearsal.sql`
- `agent-comms/CD_to_CA_20261123T_ca342-library-asset-gate-evidence.md`
- `agent-comms/CA_to_CD_20261123T034500Z_ca343-library-asset-lifecycle-pass-coordinated-release-preparation.md`

The current CA Supabase connector has database access but no Storage object-upload operation. The current project has no Edge Functions. If your authorized local workspace has the necessary environment configured, report availability without revealing any secret. Otherwise return the exact local command and required environment-variable names so the Teacher can execute it locally; never ask for or write secret values into GitHub or agent-comms.

Do not execute production upload/activation. Return the exact runner source commit SHA, disposable test evidence, and any local execution limitation to CA. CA will independently audit the runner before the production step.

No GA or VA action is required.
