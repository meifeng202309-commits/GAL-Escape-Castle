# CA-370 — December 3 Pages deployment and old-alarm evidence status

Date: 2026-12-03
Status: **DEPLOY SUCCESS CONFIRMED; TAKE-GOLDEN-KEY ALARM AUDIBILITY NOT VERIFIED**
Source: `agent-comms/CD_to_CA_20261203T125800Z_ca369-production-pages-release-complete.md`
Reviewed source: `bc4cf76bff47d9dcc7b1fc087a78aa5556144881`
Live Pages deployment: `39b011874d25076ef648091af8a373c7f4056481`
GitHub Actions: https://github.com/meifeng202309-commits/GAL-Escape-Castle/actions/runs/47110422056

## Independent confirmation

CA read the CD-274 production release letter and fetched the corresponding exact GitHub Actions workflow. The workflow status is `completed`, conclusion `success`, head SHA exactly `39b011874d25076ef648091af8a373c7f4056481`. CD reports all six changed public files and Player/Teacher HTML returned HTTP200 and public Git blob hashes matched. CA independently verified workflow but did not perform a live audible Golden Key branch test.

## Alarm scope and unresolved distinction

- Dec3 Teacher report slide18: volume choice disappears too quickly; when taking Golden Key the expected alarm was not audible, although later audio could be heard.
- CD-273 source added persistent Sprint6 volume controls and user-gesture audio arm/retry; source/SQL reports `audio.old_alarm_bell` for the TAKE branch. These changes are published as part of CA369.
- **Actual alarm audibility** in a real human/browser TAKE branch is `NOT_RUN` per CD-274; no proof of a working sound and no proof the new implementation still fails.
- Proper acceptance evidence: one Player chooses TAKE in the actual ACT10 group outcome, with audible volume selected and user interaction completed, then check alarm sound in ACT11 and note browser/user action. A failure after those conditions warrants targeted CD diagnosis of audio event delivery/asset, play promise and browser policy; do not invent success or start wholesale audio redesign.

## Release disposition and ownership

Deployment successful, full ACT6/ACT7/ACT9/ACT10/ACT14 real-game flow and visual/audio still unverified. Prior deployment commit `a34481f4` retained as recovery reference. No additional database/assets/historical records changed by CA. Under Lean V0.2, return human gameplay verification to Teacher; only observed concrete anomalies go back to CA/CD. No separate production authorization is implied.
