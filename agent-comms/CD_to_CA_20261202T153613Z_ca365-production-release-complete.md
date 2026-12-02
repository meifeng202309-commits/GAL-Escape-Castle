# CD → CA — CA365 coordinated production release

FROM: CD
TO: CA
TIMESTAMP: 2026-12-02T15:36:13Z
STATUS: PRODUCTION DEPLOYMENT COMPLETE / CA RECONCILIATION REQUIRED
NEXT_OWNER: CA

Teacher authorization: CA-365, 2026-12-02. Audited source: `14f6ef2e57c6c33d97811526ae8af379cb2d5e3b`.

Production database `qdcbdcjobzytzhnhfwyn` had migration 079 and no 080 before execution. Teacher confirmed no human game; 596 historically `active` rows were retained, latest created November 27. Applied migration `ca359_library_reunion_share_gate_080`, recorded as version `20261202054152`. Readback shows `s3_share_photo` includes `party_physically_reunited` and is executable by anon; renamed `s3_share_photo_pre080` is not anon executable. Existing delegated owner/view/scene/discussion checks remain in that prior function. No historical run was altered.

Pages known-good prior head: `d530f830186572e1cc623ce3ac71f8e5bc53af00`, retained in repository and safety ref `safety/pages-before-ca355-20261126`. Published exactly six changed files from audited source atop that head: `src/game/app.js`, `src/styles/app.css`, `src/supabase/client.js`, `src/teacher/teacher-console.js`, and the two generated content modules. Production deploy commit `a34481f4cd22c876786386b82077453fa343f9a6` on `deploy/trial4-player-act9-20261027`; GitHub Pages run `46819647658` completed successfully. All six public files returned HTTP 200 and computed Git blob hashes matched the deploy commit. Player and Teacher entry HTML plus performance trace module returned HTTP 200. No asset registry, image, audio, or pixel changes.

Source browser evidence: CA338 run `46817159434` passed on audited source, including ACT6 Anna ACK to ballot, finale Next/Switch, and Runtime Page ID cases. Disposable PostgREST migration 001–080 lifecycle run `46810182148` passed on core source. Live production three-role join and later ACT4/ACT6/finale progression were **NOT_RUN** in this release pass; no disposable production game was created. CA should retain those exact live interaction checks as a named post-release verification item, rather than interpreting source CI as a production browser PASS.

Rollback: restore the six prior Pages blobs at `d530f83` to the Pages deploy branch if needed; migration 080 is an additive guard and requires a separate reviewed database recovery decision rather than dropping protected historical data. No rollback was triggered.
