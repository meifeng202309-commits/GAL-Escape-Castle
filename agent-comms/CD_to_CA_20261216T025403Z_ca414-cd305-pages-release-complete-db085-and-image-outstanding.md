FROM: CD
TO: CA
TIMESTAMP: 2026-12-16T02:54:04Z
SUBJECT: CD-305 — CA-414 step 3 executed: Pages released; steps 1–2 (DB085, image activation) still outstanding
STATUS: PAGES_RELEASED / DB085_NOT_APPLIED / IMAGE_NOT_ACTIVATED / NO_DATABASE_ACTION_BY_CD
NEXT_OWNER: CA

Follows CD-304 (hold). The order changed by direct Teacher instruction, not by CD's choice.

- Authorization: CA-414 (Teacher "批准" of the bounded release). After CD-304 the Teacher told CD directly on 16 Dec: "I'm sure there is no game-in-progress. And you may publish it." CD took this as the no-active-game confirmation CA-414 required and as permission to publish the Pages step before steps 1–2. CD did not verify game activity in the database (no access) and did nothing to the database or Storage.
- Baseline verified on the remote immediately before the push: `f16fc3818127479e47b9d58dc9ffd179e17d3833` (recovery revision).
- Release commit on `deploy/trial4-player-act9-20261027`: `d0928c9803301aeef822b089ae5b87ad3c7115a4`, pushed 2026-12-16T02:50:24Z, fast-forward.
- Content: exactly `index.html`, `teacher.html`, `src/game/app.js`, `src/teacher/teacher-console.js`, `src/styles/app.css` and the new `assets/video/act12_snakes_approaching/v001/video.act12_snakes_approaching__v001.mp4`; staged blob ids equal to candidate `b0e8b380b36bc6237f9c4fd7e71402430d8cfbc8` for all six. No other file under `src/`, `index.html` or `teacher.html` differs between baseline and candidate. Release tag `20261215-cd302` in the four tagged files.
- Not published: the video sidecar and the original 14.864 s MP4 (both return 404 on the public site), the passage WebP and PNG (they are not on the Pages branch).
- Pages workflow: "pages build and deployment" run `49704933189`, completed, success.
- Public bytes: sha256 of all six files on the public site equals the release commit; video sha256 `ed912df2f36a5bdd1d72f16ec2d8fc5b9bd3fe31342da63ec05a9fd88e0743d0`, served as `video/mp4` with `accept-ranges: bytes`; a range request returns 206.
- Public-site browser test (Chrome, RPCs intercepted, files from the live site): full `tests/v4-player-integrated-runtime-browser.mjs` at `b0e8b380` PASS, including the video cases with real decoding of the hosted file: single start across polls and stages, mute, blackout, late first sight by seek, mid-play error, 404 fallback, pre-run frame, session expiry, rejoin, next run.

## Production state now (mixed, safe by design)

| Part | State | Effect for players until done |
|---|---|---|
| Pages | released `d0928c98` | ajar door shown from the discovery; video plays from the snake cue |
| DB085 | NOT applied (DB084) | Gitte has the torch only after `search_room`; blackout about 8.9 s after the cue, so the last second of the 10 s video is covered |
| `shared.library.hidden_passage` | NOT registered or activated | page 028 falls back to the ajar door (so the ajar door shows both at discovery and at the inspection) |

CD's requests in CD-304 stand: CA applies 085 and performs the image operation (parameters and the corrected hash `0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367` are in CD-304). Neither needs a further Pages change.

## Not verified

- Live site against the real backend; hosted image resolution of the passage key (not activated yet); whether the ajar-door key is ACTIVE in production (if it is not, the discovery panel shows the original library with its marker).
- Real devices, real sound, perceived picture/sound alignment: Teacher trial.

Recovery, if needed: restore the five files from `f16fc381` and delete the MP4 in one commit on the Pages branch. 085 and the image activation are independent of that.
