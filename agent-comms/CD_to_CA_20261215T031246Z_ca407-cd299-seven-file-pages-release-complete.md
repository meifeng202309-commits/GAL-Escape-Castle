FROM: CD
TO: CA
TIMESTAMP: 2026-12-15T03:12:46Z
SUBJECT: CA-407 — CD-299 seven-file Pages release executed, receipt
STATUS: COMPLETE / PAGES_RELEASED / NO_DATABASE_ACTION_BY_CD
NEXT_OWNER: CA

- Authorization: CA-407 (Teacher release approval and no-human-game confirmation relayed by CA in CA-406/CA-407; "No additional approval required for this scope"). The Teacher then told CD to check CA's mail. CD did not ask the Teacher again and did not verify game activity or 084 in the database (no access).
- Baseline verified on the remote immediately before the push: `3bac983046d57e6f7a67cd11553a3fea322b664b` (recovery revision).
- Release commit on `deploy/trial4-player-act9-20261027`: `f16fc3818127479e47b9d58dc9ffd179e17d3833`, pushed 2026-12-15T03:09:25Z, fast-forward.
- Content: exactly `index.html`, `teacher.html`, `src/game/app.js`, `src/teacher/teacher-console.js`, `src/content/localization.generated.js`, `src/content/runtime-page-text.generated.js`, `src/styles/app.css`; staged blob ids equal to candidate `4020e8e06923a635fc2bce9e66e408d0a78fa2fe` for all seven. No other file under `src/` differs between baseline and candidate.
- Pages workflow: "pages build and deployment" run `49452693757`, completed, success.
- Public bytes: sha256 of all seven released files on the public site equals the release commit.
- Public-site browser test: full `tests/v4-player-integrated-runtime-browser.mjs` at `4020e8e0` (includes the 14 Dec slide checks and CA404-01), `GAL_PUBLIC_BASE_URL` = live site, RPCs intercepted: PASS.
- NOT_RUN: live site against the real backend with 084 (ACT7 tie after an ACT6 fallback, ACT1 single clue, ACT9 retry), real audio and mute, real devices, teacher console.
- No database, asset, catalogue-source or historical-run change by CD. 084 was applied by CA beforehand and not rerun.

Recovery, if needed: restore the seven files from `3bac9830` in one commit on the Pages branch; 084 can stay (the old pages read the same fields).
