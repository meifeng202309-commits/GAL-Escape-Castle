# CA-416 — CD-307 signed-image staging audit
Date: 2026-12-17T11:43:12Z
Disposition: PASS — staging integrity and visual identity; one Teacher review remains before the five-image batch can be fully released.
Candidate commit: d46aa594ac9a024d0c278cc1e57f544b04154a8e
Current branch head at audit: fcfaffb0c9166633e264b55d3dde66023d4cf1f6
Teacher PNG upload commit: 8177b42c30bcf1f5f4f6ab30ce9fc829fd340feb
CD handoff: agent-comms/CD_to_CA_20261217T112900Z_ca415-cd307-signed-image-batch-staged.md
Authority: CA-415; Teacher direct visual replacement instruction; Castle Visual V2.1; V4.0 asset workflow; GA asset workflow acceptance 20260918.

## Scope and source checks
- Compared upload commit 8177b42c to staging commit d46aa594: exactly one implementation commit; 17 paths: five registry latest-version bumps, five sidecars, five WebPs, five original PNG moves, plus one corrected Gitte PNG. No app/runtime code, DB migration, Supabase/Storage, Pages, or unrelated file changes.
- All five Teacher-uploaded PNGs were moved into their versioned source folders as Git renames with unchanged Git blob IDs. Original bytes preserved.
- Re-read registry: latest/active are Gitte 3/2, Golden Key 2/1, Linda 3/2, Castle ending 3/2, Anna 3/2. No active_version was changed. Prior versions untouched.
- Re-read all five sidecars; keys, version numbers, canonical filenames, dimensions, source filenames and declared hashes are internally consistent with CD's reported validator results. CD reports readiness validator/hash/dimension check PASS for four APPROVED candidates and one intentional Gitte review block; three focused local static tests PASS. No GitHub Actions workflow ran for the staging commit; CA does not represent CD's local tests as independent CI.
- Visually inspected all five runtime WebPs. Their identities match the expected source assets; creator signatures are visible. Anna's lit candle is accepted under Teacher's latest explicit direction; it is an intentional deviation from earlier unlit V2.1 artwork requirement and does not supersede the newer Teacher instruction.
- Gitte's runtime WebP reads “By Louise”. The original Teacher PNG (with “By Lousie”) is preserved unchanged. CD created a separate corrected lossless PNG by rearranging the existing glyphs; sidecar records the correction and its hash. CA visual inspection confirms the corrected text is legible and correctly spelled. Sidecar remains PENDING_REVIEW until Teacher has seen this exact corrected candidate.

## Findings
PASS: asset-key mapping and versions; original PNG preservation; WebP and sidecar staging; immutable history; active-version unchanged; no unrelated runtime/production changes.
PENDING_TEACHER_REVIEW: opening.gitte_room v003 corrected signature only. This is the sole remaining review item for this batch.
NOT DONE: production Storage upload/activation for any of these five; no runtime asset changed. This audit does not approve or perform production promotion.

## Release/operational boundary
The four sidecars already marked APPROVED remain candidates only because active_version is unchanged. Gitte v003 remains blocked by PENDING_REVIEW. After Teacher confirms the corrected signature, CA may close this review and coordinate the separate production asset activation gate. Do not conflate this batch with prior CD-305 Pages release, DB085, or hidden_passage activation.
Next owner: Teacher — inspect the exact Gitte v003 preview and confirm whether “By Louise” is accepted. No further CD coding/staging task is required unless Teacher requests a visual change.
