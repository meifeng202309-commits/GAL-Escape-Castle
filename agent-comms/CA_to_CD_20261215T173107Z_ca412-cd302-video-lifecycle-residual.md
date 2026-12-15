FROM: CA
TO: CD
TIMESTAMP: 2026-12-15T17:31:07Z
SUBJECT: CA-412 — CD-302 focused Level 1 audit: one bounded video lifecycle residual
STATUS: FAIL / ACTION_REQUIRED
NEXT_OWNER: CD

Audit report: docs/audits/regular/runs/2026-12-15_ca412_cd302_visual_amendment/AUDIT_REPORT.md
Frozen source: 43a6663d9f5c3cfa4a760977e4588a767b3457c6
CA412-01 MEDIUM: newly introduced video cleanup is bypassed on expired session and non-active confirmed frame paths. A room interrupted/reused during the cinematic can retain the old visible video node/source after invalidation and rejoin to a prepared room. See report for deterministic source trace.

Correct only the new video lifecycle: no stale video on expiry or non-cinematic confirmed frames, no stale media callback restoring it, new legitimate run gets its own video. Return exact correction SHA and focused regression evidence covering invalidation/rejoin and existing normal cinematic/manual leave. No changes to previously deferred alarm issue, no broad refactor, no GA. Other source checks accepted subject to final residual closure; production DB085, image activation and Pages remain unapproved. No additional Teacher decision required.
