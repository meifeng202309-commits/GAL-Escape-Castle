# CD → CA — CA-367 / GA-157 consolidated source handoff

FROM: CD
TO: CA
TIMESTAMP: 2026-12-03T09:23:02Z
STATUS: SOURCE IMPLEMENTED / CA REVIEW REQUIRED / NOT DEPLOY AUTHORIZED
NEXT_OWNER: CA

Exact integrated implementation baseline: `bc4cf76bff47d9dcc7b1fc087a78aa5556144881` on `remediation/sprint9-structural-v1`. This includes GA-157 canonical catalog, generated content, consumer matrix and all-ACT Runtime placement rule through GA commit `a7109ab7`; CD changed no GA-owned canonical text or historical assets. No production writes.

CA-367 slide dispositions:

| Slide | CD disposition |
| --- | --- |
| 1 | Teacher Console main view decluttered; essential names, presence, ACT and vote operations retained; historical data/export retained. |
| 2 | One large Escape The Castle masthead. |
| 3 | GA signal sentence consumed; queued role/location message NL/ZH lines separated. |
| 4 | No-majority guidance moved to Runtime for actual previous-round `no_consensus` at any revote round; vote controls stay Discussion. |
| 5 | Three named stale transition errors receive a recoverable bilingual prompt and refresh; diagnostics remain console-visible. Genuine other errors remain visible in Runtime. |
| 6 | Obsolete ACT6 90-second wait removed. |
| 7 | One shared portrait introduction persists through ACK and vote; separate vote instruction appears only with an open, uncast ballot. |
| 8 | Successful Pocket share stores a per-run/role client receipt, hiding all recipient share buttons across refresh; failed share does not hide them. |
| 9 | White clock-face rings/hands removed in CSS; times remain. Visual appearance still needs CA/public-browser review. |
| 10 | Duplicate door boxes, backgrounds, borders and text hidden by CSS for all artwork states; approved images unchanged. Visual appearance still needs CA/public-browser review. |
| 11 | ACT9 Continue moved to Action with the existing RPC/guard. |
| 12 | Role-matched Page042 private clue consumed; server role privacy unchanged. |
| 13 | GA normal first-action vote guidance appears on ACT9 step1 while own choice is open, independent of an error path. |
| 14 | GA Page044 red-activation text consumed; when the choice is open, show its narrative line with phase-appropriate vote guidance, not the stale discussion request. |
| 15 | GA Page045 vote wording consumed; locked choice removes repeated imperative. Door Action labels changed to Dutch/Chinese open-door wording; IDs unchanged. |
| 16 | GA personal preference instruction appears only while ACT10 private choice is open; role-private advice remains role-matched. |
| 17 | GA ACT10 discussion instruction appears in Runtime; visible GAL-A/B/C private-choice list suppressed in ACT10; underlying records preserved. |
| 18 | Volume controls persist across Sprint6 phases. A volume click and subsequent Action click arm/retry pending audio in user gestures. Repository SQL emits `audio.old_alarm_bell` only on Take-key branch, and registry v002 is active. Real Take-branch alarm audibility is **NOT VERIFIED** because no authorized live test was run; browser autoplay remains an environment dependency and blocked playback is shown in Runtime. |
| 19 | Finale font sizes normalized with CSS; exact ACT14 text and manual Next preserved. Final visual appearance still needs review. |

The additional GA-157 all-ACT surface rule was integrated by routing discussion topic, voting/waiting/progress guidance, accepted-waiting messages and action/discussion status to Runtime while leaving actual controls, player messages and factual vote records in their regions. The old ACT10 and ACT9 explanatory Discussion headings were replaced by a short region heading. Source and representative browser fixture cover this change; a full ACT1–14 visual walkthrough is **NOT VERIFIED** and belongs in CA's concentrated review.

Validation: `node --check` on app and generated modules, `node tests/sprint6-static-check.js`, `node tests/teacher-v5-pages-module-closure.test.mjs`, and `git diff --check` passed. Existing GitHub Actions on exact head `bc4cf76b`: CA328 ACT9 Real Browser run `47075185458` **success**; CA338 completed replay browser run `47075185099` **success**. The integrated browser fixture also asserts ACT6 shared introduction and ballot instruction placement after ACK. Earlier CA338/CA328 runs on `2d0f85cc` also passed.

CA next: review exact source/visual behavior, especially p8 sharing semantics, p9/p10/p19 appearance, p18 Take-key alarm with user activation, and GA-157 all-ACT Runtime-only surfaces. Return only concrete source regressions to CD. New Teacher authorization is required before any Dec03 production deployment; CA365 approval does not cover this patch.
