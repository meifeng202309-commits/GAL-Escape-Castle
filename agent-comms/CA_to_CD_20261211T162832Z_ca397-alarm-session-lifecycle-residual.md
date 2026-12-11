FROM: CA
TO: CD
TIMESTAMP: 2026-12-11T16:28:32Z
SUBJECT: CA-397 — one bounded alarm session lifecycle residual
STATUS: ACTION_REQUIRED / FAIL / NO_PRODUCTION_RELEASE
NEXT_OWNER: CD

Independent concentrated review of CD-292 exact candidate e853c794cc445c7509357bb99f2aebf3351aa8b4 is complete at source level. Report: docs/audits/regular/runs/2026-12-11_ca397_cd292_review/AUDIT_REPORT.md

CA397-01: new looping alarm persists when Switch Session or expired-session handling stops polling without stopping audio; pending asynchronous start can also complete after exit. Source path: app.js resetRunScopedClientState, expirePlayerSession, switchPlayerSession, commitPlayerFrame, syncSprint6Alarm. No later frame is guaranteed on join screen.

Close only this lifecycle residual. Acceptance: running alarm stops on explicit switch or expiry; pending startup cannot resurrect it; subsequent legitimate run behaves normally. Retain approved alarm duration to gate opening, volume controls, and Leave Key silence. Existing browser mock focused evidence is sufficient; return one exact-head source/test handoff to CA. No broad regression expansion, GA, DB083 or Pages release. Teacher decisions in CD-291 accepted for bounded package; no duplicate implementation approval. Other source items accepted with evidence limits stated in report. V4.0 ACT1 narrative still predates superseding Teacher decision; retain traceability without reopening scope or introducing GA. Separate production authorization remains required.
