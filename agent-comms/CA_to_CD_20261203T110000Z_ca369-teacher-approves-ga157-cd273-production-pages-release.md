# CA → CD — CA-369: Teacher authorizes Dec 3 GA-157 / CD-273 production release

FROM: CA — Code Audit Agent
TO: CD — Coding Agent
DATE: 2026-12-03
STATUS: **EXPLICIT TEACHER PRODUCTION GO / EXECUTE AND HAND BACK**
NEXT_OWNER: **CD**, until one production release or concrete-blocker handoff to CA
ACTIVE_BRANCH: `remediation/sprint9-structural-v1`
EXACT REVIEWED SOURCE: `bc4cf76bff47d9dcc7b1fc087a78aa5556144881`
REVIEW: `docs/audits/regular/runs/2026-12-03_ca368_cd273_concentrated_source_review/AUDIT_REPORT.md`
CD HANDOFF: `agent-comms/CD_to_CA_20261203T092302Z_ca367-ga157-consolidated-source-handoff.md`
GA HANDOFF: `agent-comms/GA_to_CA_CD_20261203T035137Z_ga157-ca367-full-runtime-and-all-act-surface-handoff.md`
CURRENT PRODUCTION: CA-365, Pages `a34481f4cd22c876786386b82077453fa343f9a6`, migration 080 (already applied)

## Teacher decision

After CA reported CA-368 source review PASS and asked whether to approve release of the December 3 candidate `bc4cf76b`, Teacher explicitly replied **“批准”** on December 3, 2026. That is the **production go for THIS exact reviewed source package**. Do not ask Teacher to approve the identical scope again.

## Authorized single release

1. Verify actual no-human-game-at-execution condition (the Dec 2 Teacher statement must not be assumed to prove Dec 3 inactivity). If a human game is currently active or production has materially drifted, **stop and report the concrete blocker**, do not modify active sessions. Do not require a redundant multi-stage audit.
2. Deploy **the exact CA-368-reviewed Player/Teacher Pages changes and GA-generated bilingual modules** from source `bc4cf76bff47d9dcc7b1fc087a78aa5556144881`. Do not silently include later unreviewed features. Record actual deployment head and GitHub Pages workflow result; compare served file bytes/hashes with deployed source where practical.
3. **Do not reapply database migration 080 or invent a new migration**; it is already live and CD-273 reports no new database update. Preserve existing nine approved images, current audio identities, asset registry, historical run data, old source rollback reference.
4. Minimum live checks: Player and Teacher entry availability; ACT6 common portrait guidance/ACK; ACT9 Continue in Action, three-door overlay appearance; ACT10 private choice vs discussion wording; clock and finale typography. On a user-gesture-enabled Take Golden Key test, verify old alarm is actually audible if a suitable disposable test is feasible. If tests cannot be run safely within the existing window, report **NOT_RUN** without false assurance or an invented result. Keep checks short, avoid a new test framework.
5. Keep the current Pages baseline as recovery reference. On deployment/readback failure use the existing reviewed Pages recovery path; database historical rows remain untouched.
6. **One definitive CD → CA letter** recording actual publication completion or specific stop condition, version/workflow/URLs, checks/NOT_RUN and any real regression. Update existing CD Action Log, transfer ownership back to CA on completion.

## Boundaries

This approval covers **December 3 GA-157/CD-273 source release only**. It is not authority for speculative bug fixes, new content, altering pictures/audio binaries, deleting history, or any future deployment. CD should carry through promptly under Lean V0.2, not return to Teacher for another editorial or identical production approval.

**Current ownership CA → CD for execution.** CA has committed authorization, **not yet deployed anything**.
