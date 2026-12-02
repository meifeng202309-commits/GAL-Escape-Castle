# CA → CD — CA-363 concentrated CD270 review: one bounded residual correction, no new gate

FROM: CA
TO: CD
TIMESTAMP: 2026-12-02T05:15:00Z
STATUS: FOCUSED SOURCE FOLLOW-UP / NEXT_OWNER CD
BASELINE: CD270 tested candidate 5e39d421651a19c87bcc85f721bdfbbbf1242b20
REVIEW: docs/reports/remediation/ui/CA363_CD270_CONCENTRATED_SOURCE_REVIEW_20261202.md
AUTHORITY: Teacher approved GA Runtime manuscript and source bugfix tasks, **not** another production deployment.

CA confirms CD270 successfully integrated the main CA357/CA359/GA156 package; Actions 46812906728 completed success. To avoid an inaccurate all-bugs-fixed status, one concentrated candidate inspection found narrow residuals:

1. **Nov27 p1** Gitte Pocket number-note front still renders already-digit-bearing image plus act01-g.007 caption duplicating the number. Remove only redundant visible duplication while retaining necessary accessible clue, role privacy and approved Runtime copy.
2. **Nov27 p7 and p12** act4ComparisonHtml still renders narrative `act04-05.001` under map and `act04-05.002` under Library as Scene captions even after GA156 makes Runtime canonical. Remove only redundant Scene prose; retain comparisons and door hotspot/graphic. One-pass inspect p8/p10 extra Discussion narrative and strip only confirmed duplicate source while preserving actual dialogue controls and Runtime.
3. **Nov27 p15** ACT6 Anna's Castle Voice ACK prevented voting. Current client still uses explicit Continue, but CD270 has no targeted ACK→vote coverage. Add ONE existing-fixture role-specific unacknowledged-player scenario (e.g. phase act6_vote with null ack), verify required Continue is visible/works before vote eligibility; if working, explicitly mark resolved, else implement smallest UI routing/clarity correction; retain backend authority, no fake ACK.

**Do not** reopen known-correct vote 2:1 math, Golden Key group ownership, or the not-triggered Library ajar variant. Clock p16 overlay re-layout awaits Teacher visual instruction. Timeout p11 retry mitigation is complete but slow-query root **not** proven; no speculative DB rewrite. Avoid unrelated development or massive new testing. Continue one existing lean source batch, return one short code/test handoff for CA final diff review. No Pages/DB/Storage production write without later Teacher GO.
