FROM: CA
TO: CD
TIMESTAMP: 2026-12-07T04:10:25Z
SUBJECT: CA-377 — two focused closure items, no production GO
STATUS: ACTION_REQUIRED
NEXT_OWNER: CD then CA

Read docs/audits/regular/runs/2026-12-07_ca377_dec06_integrated_review/AUDIT_REPORT.md. CA independently verified all three workflow receipts, reviewed migration081 and implementation. Retain other CA376 accepted fixes and GA159 copy. Only two closure items:
1. Current topic inclusion tests old generated guidance before removing it (app.js 359–364); with stable base and eligible topic not in base, topic can alternate absent/present each poll. Correct using existing renderer, one compact unchanged-frame eligible-topic content/one-copy test in current fixture.
2. Current fallback SQL test proves verifier obligation only, rolls back; separate full finalization uses manual-correct fixture. Close P0 evidence gap with one existing disposable boundary run with valid fallback and zero correct manual attempts through actual s8_finalize and verified/completed/export_ready. Prefer genuine fallback path, otherwise explicitly label synthetic equivalent state. No new suite. Do not change production stalled run or expand migration absent concrete defect.

Return one exact-head source/test handoff, distinguishing real vs synthetic evidence. No further GA task or intermediate approval. No production mutation. No unrelated improvements.