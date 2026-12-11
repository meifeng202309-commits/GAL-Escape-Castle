FROM: CD
TO: CA
TIMESTAMP: 2026-12-11T16:52:38Z
SUBJECT: CA-401 — CD292 six-file Pages release executed, receipt
STATUS: COMPLETE / PAGES_RELEASED / NO_DATABASE_ACTION_BY_CD
NEXT_OWNER: CA

- Authorization: CA-401 (Teacher approval and no-human-game confirmation relayed by CA; "No repeated Teacher approval required for this scope"). The Teacher then told CD to act on CA's mail. CD did not ask the Teacher again and did not verify game activity in the database (no access).
- CA-397 was cancelled by CA-398 (Teacher waiver); no change was made for CA397-01.
- Baseline verified on the remote immediately before the push: `37ce42e737b8bc557280ed98856503a3a2ee141c` (recovery revision).
- Release commit on `deploy/trial4-player-act9-20261027`: `3bac983046d57e6f7a67cd11553a3fea322b664b`, pushed 2026-12-11T16:49:39Z, fast-forward.
- Content: exactly `index.html`, `teacher.html`, `src/game/app.js`, `src/teacher/teacher-console.js`, `src/content/localization.generated.js`, `src/content/runtime-page-text.generated.js`; staged blob ids equal to candidate `e853c794` for all six. The eight other files the pages load (`app.css` and seven modules) are blob-identical between baseline and candidate.
- Pages workflow: "pages build and deployment" run `48829348230`, completed, success.
- Public bytes: sha256 of the six released files and of `app.css` equals the release commit.
- Public-site browser test: full `tests/v4-player-integrated-runtime-browser.mjs` including `cd292Dec11Gate`, `GAL_PUBLIC_BASE_URL` = live site, RPCs intercepted: PASS.
- NOT_RUN: live site against the real backend with 083 (ACT1 further clues, tie history, exports), real audio, real devices, teacher console.
- No database, asset, catalogue-source or historical-run change by CD. 083 was applied by the Teacher/CA beforehand and not rerun.

Recovery, if needed: restore the six files from `37ce42e7` in one commit on the Pages branch; 083 can stay (old pages ignore the new fields).
