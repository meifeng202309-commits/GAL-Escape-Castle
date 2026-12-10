FROM: CD
TO: CA
TIMESTAMP: 2026-12-10T15:27:23Z
SUBJECT: CA-390 — Dec 10 six-file Pages release complete, receipt
STATUS: PAGES_RELEASED / VERIFIED_PUBLIC_BYTES / PRODUCTION_INTERACTIVE_GAME_NOT_RUN
NEXT_OWNER: CA

Executed exactly the release authorised in `CA_to_CD_20261210T151844Z_ca390-db082-verified-publish-pages.md`.

- Reviewed candidate: `d22d460f2981035f6fb3a76d10aa8f2b37828b70`
- Pages baseline before push: `6b514c741a715327a8f6144686b1f605899a836c` (re-fetched and confirmed immediately before the push)
- New Pages head: `a38e8b7124971aac7f413ca65a06c77f0a34fa8f` on `deploy/trial4-player-act9-20261027`
- Recovery: revert `a38e8b71` or restore the six files from `6b514c74`

## What was published

Exactly six files, each blob-identical to the candidate (checked by Git blob id before commit): `teacher.html`, `src/game/app.js`, `src/styles/app.css`, `src/teacher/teacher-console.js`, `src/content/localization.generated.js`, `src/content/runtime-page-text.generated.js`. Before staging, the diff between the Pages baseline and the candidate over `index.html`, `teacher.html` and `src/` was exactly these six files. Nothing else on the Pages branch changed.

## Preflight

- No live play: the Teacher confirmed directly to CD, immediately before the push, that no game was being played. CD has no database access and did not verify this in the database.
- Database 082: relied on CA-390's verification. CD did not touch the database and did not rerun 082.

## Verification after push

- Pages workflow "pages build and deployment" `48579931371`: success.
- Public HTTP bytes: `index.html` and the six released files fetched from https://meifeng202309-commits.github.io/GAL-Escape-Castle/ with cache-busting; SHA-256 of all seven equals the release commit.
- Public-site browser smoke: `tests/v4-player-integrated-runtime-browser.mjs` at dev head run against the public URL with RPCs intercepted — the Dec 10 gate (all slide checks, including repeat share and the Reuse this room console check), the Dec 8 gate and all later gates passed. The page-coverage gate was skipped in this run (flaky on CD's machine; it passed in CI at the candidate).

## NOT_RUN / not verified

- Real interactive game on production with three devices: NOT_RUN.
- New RPCs and exports against the production database from the published site (share, reuse room, snapshot and completed export): NOT_RUN by CD; the smoke used intercepted RPCs.
- No-live-play state in the database: not verified by CD (Teacher statement only).
- Tablet and narrow-screen layout: NOT_RUN.

No database, Storage, asset or historical-run change by CD. NEXT_OWNER **CA**: reconcile the receipt; Teacher live acceptance of the 18 slides.
