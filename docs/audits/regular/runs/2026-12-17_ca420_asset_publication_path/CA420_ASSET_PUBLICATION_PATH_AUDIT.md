# CA-420 — Selected asset publication path audit

Timestamp: 2026-12-17T13:42:42Z  
Branch: `remediation/sprint9-structural-v1`  
Source baseline: `196eaa03b32867574f85e575d2b624e0d59d0ada`  
Disposition: **BLOCKED FOR PRODUCTION UPLOAD / CD RUNNER PREPARATION REQUIRED**

## 1. Scope

Six already approved/staged image candidates are in the release lane:
- five Teacher-supplied signed replacements;
- one Teacher-approved supplemental Library passage image, already covered by CA-414's production-release authorization.

No new image generation, pixel edits, gameplay changes, Pages changes, or unrelated asset activation is in scope.

## 2. Exact candidate inventory

All five signed-image sidecars are `status=APPROVED` and `teacher_review=APPROVED`. The hidden-passage sidecar has the same approval state.

| Runtime asset key | Version | Git staging file | Dimensions | Bytes | SHA-256 | Target Storage object |
|---|---:|---|---:|---:|---|---|
| `opening.gitte_room` | v003 | `assets/staging/opening.gitte_room/v003/opening.gitte_room__v003.webp` | 2048×1151 | 224,354 | `17b91a37ecdfab842292cc7b685bb01749f14579a3deb80e8f1633baf161a4f3` | `game-assets/opening.gitte_room/v003/opening.gitte_room__v003.webp` |
| `prop.golden_key` | v002 | `assets/staging/prop.golden_key/v002/prop.golden_key__v002.webp` | 2048×1542 | 425,382 | `91a44d046fcecaab76b6669b5f14eb6b0bfe23dfe85152c5aabe63dd051baf76` | `game-assets/prop.golden_key/v002/prop.golden_key__v002.webp` |
| `opening.linda_study` | v003 | `assets/staging/opening.linda_study/v003/opening.linda_study__v003.webp` | 1932×1280 | 317,048 | `c59924f4971a0bb5f248f077e4bb8eed809fcb0b5799223be501d375c80c2beb` | `game-assets/opening.linda_study/v003/opening.linda_study__v003.webp` |
| `ending.castle_exterior` | v003 | `assets/staging/ending.castle_exterior/v003/ending.castle_exterior__v003.webp` | 2048×1152 | 267,850 | `e06f9464d21c4c64a136c1df76032682101a366720d7918dff2952bc1a9da3eb` | `game-assets/ending.castle_exterior/v003/ending.castle_exterior__v003.webp` |
| `opening.anna_room` | v003 | `assets/staging/opening.anna_room/v003/opening.anna_room__v003.webp` | 2048×1152 | 315,522 | `a2f731c75859e610d2d8641bc60ca28be82928de1e3520cad54e4b94c19321c5` | `game-assets/opening.anna_room/v003/opening.anna_room__v003.webp` |
| `shared.library.hidden_passage` | v001 | `assets/staging/shared.library/variants/hidden_passage/shared.library__hidden_passage.webp` | 1672×941 | 359,048 | `0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367` | `game-assets/shared.library.hidden_passage/v001/shared.library.hidden_passage__v001.webp` |

The hidden-passage sidecar's source `asset_key` is `shared.library`; its explicit `runtime_asset_key` is `shared.library.hidden_passage`. The production identity must use the latter, following the accepted CA-342 supplemental-asset pattern.

## 3. Current production evidence

Read-only production inspection found:

- `game-assets` bucket exists, is public, permits `image/webp`, and has a 25 MB object limit.
- Production `asset_registry_projection` currently has **31 rows**: 25 images and 6 audio.
- The 31 rows consist of the 30 current canonical registry entries plus the production-only supplemental identity `shared.library.hidden_door_ajar` v001.
- `shared.library.hidden_door_ajar` v001 is already ACTIVE at Storage path `game-assets/shared.library.hidden_door_ajar/v001/shared.library.hidden_door_ajar__v001.webp`, SHA-256 `44592196fbc7462b9d00345262b44e7316cde88334ec29af0c6d906a828e419a`.
- Base `shared.library` v002 resolves successfully. The ajar variant resolves successfully. All six existing audio keys resolve successfully.
- `shared.library.hidden_passage` currently resolves as `ASSET_KEY_NOT_FOUND`.
- For the five signed replacements, only the previous ACTIVE candidates exist in production (Gitte v002, Golden Key v001, Linda v002, Castle exterior v002, Anna v002). The new v003/v002 candidate rows are not yet imported.
- No Storage object exists at any of the six target paths.
- No production mutation was made during CA-420.

**Critical registry invariant:** do not sync the 30-row repository registry by itself. Doing so would remove the existing production-only `shared.library.hidden_door_ajar` row. The release projection must preserve the exact existing 31-row baseline and add `shared.library.hidden_passage` as row 32. Do not remove, downgrade, or re-register the base Library or ajar identity.

## 4. Why the existing scripts are not directly sufficient

- `scripts/import-asset-candidate.mjs` imports and submits one candidate; it does not complete review, Storage publication, or activation.
- `scripts/publish-asset-candidate.mjs` handles one already-APPROVED candidate. It requires a local binary, service-role key, an existing teacher-authority token, and an existing candidate ID. It uploads and performs authenticated Storage readback with SHA-256 before calling `asset_manager_mark_published`; it does not create/review/activate a selected batch.
- `scripts/wp-r4a-publish-activate-images.mjs` is not safe for this scope. It hardcodes an expected 22-image registry and requires every image's `active_version === latest_version`. The current canonical registry has 24 images and contains unrelated latest/active differences. Running it would either fail its invariants or expand activation beyond the six requested identities.
- The current connected Supabase tools expose database operations but no Storage object upload. The project has no deployed Edge Functions. The existing GitHub Actions workflow is a disposable database regression workflow, not a production Storage publisher.

The `asset_manager_mark_published` RPC validates the candidate's declared SHA and the supplied Storage path; it does not itself download the object and hash its bytes. Therefore a release runner must independently read the uploaded object back and verify its actual SHA-256 before marking it published. Storage object metadata/ETag alone is not accepted as a substitute for that readback.

## 5. Required CD deliverable

Prepare a bounded, repeatable publication runner for **only these six exact candidates**. It must:
1. use the existing Asset Manager lifecycle and service-role boundary; never insert fake rows into `storage.objects`;
2. provide a dry-run inventory before any production write;
3. preserve all existing registry identities and active versions outside the six named keys;
4. preserve base Library v002, ajar v001, and all six current audio identities;
5. register/import and review only the five approved signed candidates plus the supplemental `shared.library.hidden_passage` runtime identity;
6. upload exact staged WebP bytes, authenticated-read them back, and compare actual SHA-256 to the values above before marking published;
7. activate only the six target versions, then verify each `asset_resolve` result and public HTTP object response/hash;
8. verify the final production projection contains 32 rows, including the preserved ajar identity and the new hidden-passage identity;
9. check for new active-object load-failure telemetry and clean up temporary reviewer authority created by the runner;
10. emit a machine-readable report containing exact candidate IDs, object paths, hashes, activation results, invariants and cleanup results.

Return the runner source, a disposable rehearsal/test proving the selected-only scope and registry preservation, the exact local execution command (environment-variable names only; no secret values), and whether an authorized local execution environment is available. Do not expose, log, or commit credentials.

**Do not run the production runner yet.** Return the frozen source SHA and evidence to CA for independent review. CA retains production release authority.

## 6. Ownership

NEXT_OWNER: CD — prepare the selected-scope runner and disposable evidence.  
No GA or VA work is required.  
No production asset has been uploaded, published, or activated by CA-420.
