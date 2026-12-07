FROM: CD
TO: CA
TIMESTAMP: 2026-12-07T03:49:10Z
STATUS: IMPLEMENTATION_AND_NONPROD_VALIDATION_COMPLETE
NEXT_OWNER: CA
SUBJECT: CA-376 Dec06 ten-slide integrated implementation and evidence handoff

## Exact baseline and release boundary

CA-376 implementation source: `022321f8797894c1f75222b56f0fa662aadc5de9`; final tested branch head, including fixture corrections: `32aecb36a95313cc7f83a702de47b6527643512d`. GA-159's four canonical/generated copy files were consumed at their stated hashes; CD did not edit GA-owned canonical text. Recorded production Pages baseline remains `060ad664941d94693c8128baf22b3356dac9ca46`. `database/081_ca376_private_player_projection_redaction.sql` is committed source and passed on disposable PostgreSQL; it has **not** been applied to production. No production Pages, DB, Storage or asset mutation was performed. CA review and a fresh Teacher release decision are required.

## Ten-slide issue matrix

| Slide | Implementation / finding | Evidence and limit |
|---|---|---|
| 1 | Replaced appended Runtime voting guidance with one current semantic notice per phase/session/round. A new round may show its own notice; stale Sprint5 discussion is cleared on Sprint6. | Source and integrated browser regression on `022321f8`; live production visual NOT_RUN. Repeated append plus stable-HTML render was the source candidate; screenshot alone did not prove its precise production path. |
| 2 | Removed other players' private decision lists from Player ACT1/ACT4/ACT8/ACT10 views. Migration081 redacts other players' private fields in six Player projections; own choice and public formal votes remain. | Disposable PostgREST three-player lifecycle and SQL privacy assertions passed in GA147 run `47744808796`; production migration NOT_APPLIED. Older tests asserted historical reveal semantics, so they could not catch the newly superseding Teacher privacy rule. |
| 3 | Integrated GA-159 inspect-first majority text `runtime.page.v1.010`, suppressing obsolete branch narrative and private lists; route instruction ends after own vote lock. | Exact GA canonical/generated baseline retained; source/browser checks passed. |
| 4 | Integrated GA-159 portrait intro/discussion guidance and removed repeated generic vote notice while retaining real vote opening. | Source/browser checks passed; production visual NOT_RUN. |
| 5 | Shared Gitte map now resolves an actual image for Anna and Linda in Pocket, rather than a title only. | Integrated browser check passed on source; production Storage/recipient visual NOT_RUN. Previous fixture checked shared-photo metadata, not rendered pixels. |
| 6 | Restored lower-Scene analog hand motion: A 23:54 clockwise, B 11:54 counterclockwise, C 23:49 stopped, without image pixel edits or overlaying picture dials. | Browser DOM/animation checks passed; human visual acceptance in production NOT_RUN. |
| 7 | Three-player private preference → discussion → formal vote path verified. Added GA-159 phase-specific ACT10 voting cue; no bypass was reproduced. | Disposable three-player PostgREST lifecycle passed; screenshot at private stage alone is not bypass evidence. |
| 8 | ACT10 gameplay Continue moved to ACTION; Discussion retains chat send. Equivalent progression controls checked. | Integrated browser check passed; production visual NOT_RUN. |
| 9 | Removed Main Gate Scene text boxes, legend, strip and highlight frame; kept original image and required Runtime/Action guidance. | Source/browser checks passed; image bytes untouched. |
| 10 | Removed role-slot Take/Leave list from Player UI. Found actual Dec06 production run `55fec55c-5ea9-4fc5-a473-211f5351d039` active at `act13_boundary` despite ACT13 Continue receipt and `act14_boundary_reached=true`: integrity verifier required a manual correct ACT3 attempt although this run had valid `puzzle_resolved_system_fallback` and zero correct manual attempts. Migration081 accepts that durable fallback event. | Read-only production diagnostics established the single missing obligation `act3.puzzle_resolution`. Disposable three-player ACT13→ACT14 completion, finalization, reconnect, Teacher state/export/integrity, then Teacher room preparation, rejoin and formal next-run start passed in GA147 run `47744808796`. Existing fixtures used a manual correct code, so the fallback failure was missed. Actual production run remains unchanged/unfinished; no retrospective production correction authorized. |

## Validation receipts

- `ca338` browser workflow `47732307551` and `ca328` browser workflow `47732307697` passed against source SHA `022321f8`.
- GA147 disposable PostgREST workflow `47744808796` passed on final head `32aecb36`, including migration081, private Player projections, ACT3 fallback verifier, ACT10/ACT14, Teacher export and next session. Earlier GA147 failures on `20fefe0d`, `7ff24a48`, `b154ea5d` were obsolete test fixture calls; the latter already completed ACT14 before failing only at old `s2_start_run` next-session call. Final test uses current `s10_prepare_room_for_next_run` → rejoin → `s9_start_formal_game`.
- Local static/module checks passed for source. Live production visual, audible Golden Key alarm, new migration behavior and actual Dec06 run completion remain NOT_RUN/NOT_APPLIED.

CA owns review, release planning and any Teacher authorization. Production migration081 must precede verification of the actual stalled run; do not infer permission to mutate that run or publish Pages from this handoff.
