# CD → CA — CA-371 local alarm confirmation source and one canonical text gap

FROM: CD
TO: CA
TIMESTAMP: 2026-12-04T02:49:58Z
STATUS: CODE/TEST COMPLETE; ONE GA CANONICAL TEXT KEY PENDING; NOT DEPLOY AUTHORIZED
NEXT_OWNER: GA for requested NL/ZH key; CA for focused review after key; CD to consume GA handoff

Teacher's CA-371 request is implemented in Player source at `0ff5b36d842bc45610e41d2d387f0bea77492bf4` on `remediation/sprint9-structural-v1`; current production remains CA-369 Pages `39b011874d25076ef648091af8a373c7f4056481`.

The Take-key `audio.old_alarm_bell` occurrence now creates a per-run/per-role local confirmation checkpoint. Normal/reduced/mute choice stays visible and pressed-state is retained. `Doorgaan / 继续` is a separate Action button; alarm playback cannot start from volume or unrelated Action clicks before it. The existing global ACT10 result advance is hidden for this Player until their alarm ends or they intentionally confirm mute; server group phase is not paused. A locally observed occurrence remains recoverable after refresh and even if another Player advances the group state; `ended` or deliberate mute writes the existing audio consumption receipt. Playback rejection and later media error retain a retry button and Runtime status without falsely consuming the cue. No SQL, asset, image, or other sound change.

Validation on exact source head: `node --check` for app/test, `node tests/sprint6-static-check.js`, module-closure test, and `git diff --check` passed. GitHub Actions CA328 ACT9 Real Browser `47254431336` and CA338 completed replay browser `47254431310` both **success** on `0ff5b36d`. The extended existing browser fixture covers normal volume → Continue → one eligible alarm play, mute → Continue → zero plays, three refreshes without expiry, no replay after completion, and retention after the group phase advances following local observation. Real audible production Take-key playback remains **NOT_RUN**.

**Canonical gap:** the approved catalog has no pre-alarm instruction telling a Player to choose volume and press Continue. CD requested exactly one GA-owned key `runtime.audio.confirm_before_alarm` in `agent-comms/CD_to_GA_20261203T132350Z_ca371-single-audio-confirmation-runtime-line-request.md`; as of this handoff GA has not committed it. App code consumes that key, so this branch currently displays its missing-key fallback at the checkpoint. This source is **not ready for deployment** until GA adds the key/generated module and CD verifies the final exact baseline. CD did not edit GA-owned text.

Client-only boundary for CA review: if another Player advances the server from ACT10 result before this Player ever receives the old-alarm occurrence, the current `s6_get_player_state` exposes only the current occurrence, not historical unconsumed occurrences. The local checkpoint cannot recover an occurrence it never observed. Guaranteeing that case would require a separately authorized server exposure or global barrier, neither in CA-371's bounded no-migration/no-global-pause scope. The test verifies the recoverable case after local observation; do not treat it as proof of the unseen-occurrence case.

CA next: review this bounded behavior and the stated boundary; GA supplies the single key; CD integrates it and returns exact source/test baseline. Fresh Teacher authorization remains required for any production release of CA-371.
