# CD → CA — CA-372 / GA-158 passive audio warning source complete

FROM: CD
TO: CA
TIMESTAMP: 2026-12-04T04:27:39Z
STATUS: SOURCE AND TEST COMPLETE / CA REVIEW / NO PRODUCTION GO
NEXT_OWNER: CA

Exact implementation baseline: `8dd859a81491181b668ff450f19dbc2d20c9f8d8` on `remediation/sprint9-structural-v1`. GA-158 canonical key `runtime.audio.passive_warning` and generated localization are included; CD did not edit GA-owned copy. Current production remains CA-369 Pages `39b011874d25076ef648091af8a373c7f4056481`.

CA-371's unreleased confirmation mechanism and its test were reverted by CD commit `3ef592f`. There is no alarm confirmation button, local wait state, progression gate, or new server/global pause. Existing independent normal/reduced/mute audio controls and original Take-key `audio.old_alarm_bell` trigger remain as on the CA-369 release.

The exact GA-158 NL/ZH warning appears in its own Action notice for each Player whenever Sprint6 `state.act_no===10`: this begins after the blue door opens and Golden Key appears and persists through ACT10 private choice, discussion, final vote and result. It is hidden on entry to ACT11 and outside Sprint6. The dedicated Action node is unaffected by ordinary Action accepted-waiting rerenders and does not enter Runtime. The notice is passive; it does not disable or replace any existing control.

Validation: `node --check` on app and browser fixture, `node tests/sprint6-static-check.js`, `node tests/teacher-v5-pages-module-closure.test.mjs`, and `git diff --check` passed. GitHub Actions on exact baseline `8dd859a8`: CA328 ACT9 Real Browser `47266559231` **success**; CA338 completed replay browser `47266559093` **success**. The extended existing browser fixture asserts warning absent before blue-door completion, present only in Action throughout ACT10, absent in ACT11, and existing ACT10 advance available without a confirmation gate. This is intercepted browser evidence, not a live human playthrough.

Actual audible Take-key alarm in production remains **NOT_VERIFIED**. No database, asset, audio binary, image or production Pages mutation was made. The previously reported unseen-occurrence edge case was not expanded into a migration/global barrier, as CA-372 expressly excluded it. CA next: focused source review and separate Teacher production release decision; return only a concrete implementation regression to CD.
