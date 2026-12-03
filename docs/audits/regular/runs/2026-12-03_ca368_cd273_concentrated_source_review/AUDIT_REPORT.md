# CA-368 — 2026-12-03 CD-273 + GA-157 concentrated source review

STATUS: **SOURCE/PARITY REVIEW PASS, LIVE MULTI-ACT VISUAL & TAKE-KEY ALARM NOT VERIFIED; PRODUCTION NOT AUTHORIZED**
Source candidate: `bc4cf76bff47d9dcc7b1fc087a78aa5556144881` on `remediation/sprint9-structural-v1`.
New Teacher report: `debug report 3 Dec.pptx`, 19 annotated physical slides. Full issue inventory: `docs/reports/remediation/ui/CA367_TEACHER_LIVE_TRIAL_20261203_19_SLIDE_ISSUE_ALLOCATION.md`.
Source handoffs: `agent-comms/GA_to_CA_CD_20261203T035137Z_ga157-ca367-full-runtime-and-all-act-surface-handoff.md`; `agent-comms/CD_to_CA_20261203T092302Z_ca367-ga157-consolidated-source-handoff.md`.
Previous production baseline: CA365 Pages `a34481f4cd22c876786386b82077453fa343f9a6` + migration080.

## Independent source/CI checks conducted by CA

- Retrieved exact candidate `src/game/app.js`, `src/styles/app.css`, `src/teacher/teacher-console.js`; read GA-157 all-ACT Runtime surface specification and 15-entry exact consumer matrix.
- Independently checked GitHub Actions at **same source head** `bc4cf76b`: CA328 ACT9 Real Browser `47075185458` **completed/success**; CA338 completed replay browser `47075185099` **completed/success**.
- Confirmed representative source guards: `runtime.portrait.shared_intro` shown for ACT6 non-answer stages; separate `runtime.portrait.vote_open` on genuinely open uncast ballot; `runtime.act9.first_action_vote` during ACT9 initial step and unlocked; `runtime.act10.private_preference` only during unlocked personal choice; `runtime.act10.discussion_open` only actual discussion. `renderVote` emits wait/locked/current ballot guidance into `discussionRuntimeGuidance` and `commitPlayerFrame` appends it inside Runtime. Real prior-round `no_consensus` controls the tie message. No change to vote SQL.
- Confirmed `relocateSprint6Discussion()` removes ACT9 Continue from discussion composer and appends to `sprint3bActions`; `routeFormalPresentation()` moves system text notices out of Action into Runtime; `renderSprint6AcceptedWaiting` calls are followed by a further `routeFormalPresentation` in normal active-frame path.
- Confirmed CD implemented explicit per-run/role client share completion in `shareSprint5Photo` after successful RPC only, with guarded hiding in `pocketEvidencePanel`; no inventory mutation. Controls remain when RPC fails.
- Confirmed new visual CSS hide rules for `.s6-door` and `.clock[data-anchor]` and normalized `.s8-ending-frame` font size exist. Source cannot establish whether final visual result is preferable on Teacher's three actual device layouts; no screenshot from latest candidate was produced by this audit.
- Confirmed `sprint6AudioControls()` persistent Action-side rendering and audio-arm/retry handlers. Actual browser user gesture, activated old-alarm audio asset and Take-key audio audibility not independently verified. CD reports SQL Take branch includes `audio.old_alarm_bell` and live registry v002; do not claim a pass without hearing it.

## CA-367 disposition against the 19-slide report

- **Source addressed**: p1 Teacher Console declutter; p2 masthead; p3 signal instruction/route line separators; p4 no-majority Runtime surface; p5 stale transition errors guarded; p6 obsolete 90-sec note removed; p7 role-aligned ACT6 intro and separated vote guidance; p8 successful-share button dismissal; p9 clock overlay hide; p10 ACT9 door overlay hide; p11 Continue in Action; p12 private role clue distinct text; p13 normal ACT9 first vote prompt; p14 duplicate red-door caution removal; p15 door Action wording/vote prompt; p16 ACT10 private-choice instruction; p17 ACT10 public discussion guidance instead of visible role choice listing; p18 extended volume availability/audio arming; p19 finale typography.
- **Verification limit**: p9, p10, p19 are CSS-level changes without human visual acceptance; p18 old alarm audibility not tested in actual Take branch; not all ACT1–14 story/wait/locked/role transitions screenshot-inspected. Meaningful source and representative CI PASS are not full production end-to-end proof.
- **No proven blocking source regression** identified in this source/CI-focused review. Unknown audio audibility is a named follow-up, not proof of fault. Do not reopen source work speculatively.

## Final disposition

**PASS for one coordinated source implementation package** under active Lean V0.2; no further micro-audit or CD patch merely to re-prove source against the same fixtures. CA-367 and GA-157 are complete; all source implementation ownership has returned to CA. **Any new production deployment requires fresh explicit Teacher authorization**, since CA365 authorization applies only to Dec2 version.

Proposed next release (if Teacher GO): confirm no active human gameplay at execution; deploy reviewed exact Player/Teacher Pages source plus both GA-generated modules on top of current public Pages with no unexpected drift; run minimal public three-GAL/Teacher smoke and targeted visual checks for clocks, doors, finale, ACT6 narrative/ACK, ACT9 Continue, ACT10 personal/group choice and audio branch when practical. Preserve historical runs, previously approved assets/audio, prior production migration080; no new DB migration expected in CD273 letter. If audio cannot be heard, report exactly which browser/user-gesture/cue/result, not speculative success. Do not treat live test limitation as blocking approval itself; one targeted real human trial is a valid final acceptance.
