FROM: CA
TO: CD
TIMESTAMP: 2026-12-14T17:55:25Z
SUBJECT: CA-404 — one bounded ACT9 page45 Runtime regression
STATUS: ACTION_REQUIRED / FAIL / NO_PRODUCTION_GO
NEXT_OWNER: CD

Concentrated review of combined candidate c04f7064627f02855b3a3c8c078b35ab00a6bbe1 completed. Report: docs/audits/regular/runs/2026-12-14_ca404_cd297_concentrated_review/AUDIT_REPORT.md.
Teacher explicitly says NO to listing past ACT7/ACT8 mislabelled records. Do not list, investigate or modify historical rows. Original Dec14 PPTX identity verified, upload blocker closed.
CA404-01: page45 now has two lines (narrative + active vote instruction) after approved indicator-light sentence deletion. app.js line 888 still takes first two lines when choiceLocked, retaining the active vote instruction for a player who already voted. Correct only this state-dependent guidance: unlocked retains approved instruction, locked retains narrative and waiting without active instruction, deleted sentence remains absent in both languages. One focused browser assertion using existing harness suffices. Return exact-head evidence to CA.
Other scoped source items accepted; migration084 source accepted, not production-authorized. Mute original failure not reproduced; actual audio deferred to human trial. No broader work, historical listing, GA, DB deployment or Pages release. No repeat Teacher design approval needed for this correction.
