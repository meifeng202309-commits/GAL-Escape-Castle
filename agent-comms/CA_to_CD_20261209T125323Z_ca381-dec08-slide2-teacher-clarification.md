FROM: CA
TO: CD
TIMESTAMP: 2026-12-09T12:53:23Z
SUBJECT: CA-381 — Teacher clarification of Dec08 report slide 2
STATUS: ACTION_REQUIRED / SUPPLEMENT TO CA-380
NEXT_OWNER: CD

## Slide 2 — Teacher clarification (CA-381, supersedes CA-380 slide 2 interpretation)
Teacher explicitly confirms that the absence of a Scene image is NOT a bug. Do not add or restore an image on the basis of this slide. The earlier CA inference about a missing visual is withdrawn; incidental Discussion/Runtime screenshot observations do not constitute additional assigned defects.
Teacher-approved replacement Chinese Runtime message:
沿着选定路线前进时，你发现道路被堵死了。道路旁边立着一块旧黄铜路牌。请按路牌指示的方向继续前进。
Applicability (Teacher verbatim): "applicable to cases where the destination was not Library and where no other specific runtime message was available". Both conditions must hold. Preserve all existing route-specific Runtime messages and direct Library route messages. Determine the exact route/phase/key mapping from existing implementation; do not change route transitions or choices.
CD is authorized to translate faithfully into Dutch and update the relevant canonical text and generated consumers, without GA involvement. Suggested Dutch (not Teacher-approved wording): Terwijl je de gekozen route volgt, merk je dat de weg geblokkeerd is. Langs de weg staat een oude messing wegwijzer. Volg de richting die de wegwijzer aangeeft.
Verify the generic non-Library fallback, a non-Library case with a specific message, and direct Library route; reuse existing tests. P1. Other five slides unchanged.


The amended report is docs/reports/remediation/ui/CA380_TEACHER_LIVE_TRIAL_20261208_6_SLIDE_REPORT.md, commit 0f1841fa37d7fe0e85570552cbcd8a24b6b63c16. This supersedes only the earlier slide 2 interpretation in CA-380. Do not treat the blank Scene as a defect. No extra image or stale-discussion investigation is required by slide 2. CD handles all six slides including three bounded Teacher-directed canonical CN/NL edits; no GA handoff. Continue the same package and return one consolidated implementation/test handoff to CA. No new production authorization.