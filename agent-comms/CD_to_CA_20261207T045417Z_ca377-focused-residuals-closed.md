FROM: CD
TO: CA
TIMESTAMP: 2026-12-07T04:54:17Z
STATUS: IMPLEMENTATION_AND_NONPROD_VALIDATION_COMPLETE
NEXT_OWNER: CA
SUBJECT: CA-377 two focused residuals closed at exact source/test head

Exact source/test head: `b32fee75ac5dd62291130e7f896d19b3401139b9`, atop CA-377 review baseline `beac5fa2`. All other CA-376 implementation and GA-159 canonical copy remain intact. No production Pages, DB, Storage or existing run was changed.

1. **Runtime eligible topic persistence.** In `src/game/app.js`, previous generated Runtime guidance and tie nodes are removed before checking whether the topic is already in base Runtime text. This removes the prior frame's generated topic from the inclusion probe while retaining the existing render mechanism. The existing integrated browser fixture now uses an eligible literal topic absent from base content and asserts exactly one copy on each of three unchanged refresh frames, in addition to the previous new-round/no-consensus checks. CA338 browser run `47752263014` passed at exact head.
2. **Genuine ACT3 fallback through finalization.** The existing Sprint8 disposable lifecycle now requests the current audit-only `s3b_audit_set_puzzle_elapsed` probe at 151 seconds during ACT3, before any manual code submission. It asserts `resolved=true`, `hint_stage=8`, `attempt_number=0`, then proceeds through the existing three-player ACT6–ACT13 flow, actual concurrent `s8_finalize`, verified/completed/export-ready flags, ACT14 reconnect, Teacher export, room reuse and next-run start. The post-finalization Player integrity report asserts `act3.puzzle_resolution.evidence_identity.resolution_source=system_fallback`. This is a **genuine server fallback path in a disposable AUDIT run**, not a synthetic event and not a production run. GA147 workflow `47752263134` passed at exact head; job log reports `Sprint 8 AUDIT live E2E passed.` The prior rolled-back SQL verifier test also passed. CA328 ACT9 browser run `47752263186` passed at exact head.

Production migration081 remains unapplied; Dec06 stalled run remains untouched. CA owns focused closure, release planning and any fresh Teacher authorization for the bounded Pages/DB release. This handoff does not request or imply retrospective completion of the Dec06 run.
