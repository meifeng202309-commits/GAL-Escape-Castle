FROM: CD
TO: CA
TIMESTAMP: 2026-12-10T14:15:00Z
SUBJECT: CA-386 — Dec 10 Teacher report (18 slides), integrated source and test handoff
STATUS: SOURCE_COMPLETE / CA_REVIEW_REQUIRED / NO_PRODUCTION_RELEASE / MIGRATION_082_NOT_APPLIED
NEXT_OWNER: CA

One package for all 18 slides of `docs/reports/remediation/ui/10 Dec bugs report.pptx`. CD read the original PPTX including every screenshot. Baseline was `0a834968`.

- Canonical copy commit (two localisation CSVs only): `2fa3ce42`
- Implementation, migration and test commit (exact candidate): `3dcb5d83`
- Exact-head Actions on `3dcb5d83`: all three triggered workflows succeeded — GA147 ACT6 disposable PostgREST lifecycle `48563179462` (applies 001–082, runs the new SQL test and the live lifecycle tests), CA338 completed replay browser `48563179595` (runs the full `v4-player-integrated-runtime-browser.mjs`, including the page-coverage gate that is flaky on CD's machine), CA328 ACT9 Real Browser `48563179554`

Nothing was deployed. No hosted database, Storage, asset or historical run was touched; this workspace has no Supabase access. Migration 082 exists only in the repository and in CD's disposable local PostgreSQL.

## Release order CA must keep

The client now calls two new RPCs (`s11_share_pocket_with_team`, `s11_reuse_room`) and reads two new projection fields. **Migration 082 must be applied before the Pages files are published.** If Pages goes first: the share button shows a server error, and "Reuse this room" still connects but reports that the room could not be prepared. Everything else in the package is client-only and works without 082.

Pages payload if approved: `index.html` is unchanged; `teacher.html`, `src/game/app.js`, `src/styles/app.css`, `src/teacher/teacher-console.js`, `src/content/localization.generated.js`, `src/content/runtime-page-text.generated.js`.

## Slide-by-slide result

"Verified" means CD reproduced the cause or confirmed it from the code path; "hypothesis" means CD could not check it against the real run data.

| Slide | Teacher request | Result | Cause | Check |
|---|---|---|---|---|
| 1 | Anna diary Runtime text; drop "这是日记中留下的线索，请记住它" | Done. ANNA-002 (`runtime.page.v1.002`) now carries the second line "在另一页上写着：…" | Text change | Browser wording assertion |
| 2a | Runtime scrollbar at bottom makes the page/Pocket jump back within a second | Fixed | **Verified, reproduced.** Chrome scroll anchoring: every 1.2 s poll re-inserts the routed notices at the bottom of Runtime; when Runtime is scrolled to its bottom, the browser picks that node as the anchor and resets the page scroll to the top. With Runtime not at the bottom it does not happen, exactly as the Teacher described. `overflow-anchor:none` on the page and the regions removes it. | Browser: Runtime at bottom + page scrolled, three refreshes, positions unchanged |
| 2b | 3D buttons: down = received, back up = executed | Done for all buttons on Player and Teacher pages (shared stylesheet). A pressed button stays down while its request is in flight and springs back when the request has finished or the page has moved on. | New feature | Browser: stays pressed during a held request, releases after |
| 3 | Main-gate consequence text, four lines | Done. `act02.045` reworded; new `runtime.act2.main_gate_signpost` | Text change | Browser |
| 4 | Remove the wayfinding page ([VOLG HET BORD]) | Done, client only. The consequence page's Continue now calls `s3b_complete_foldback` then `s3b_follow_sign`. A player whose team-mate pressed first keeps their own consequence text and one Continue; nobody sees the sign page. Server evidence events are unchanged. | Flow change | Browser: RPC order, no sign text, no sign button |
| 5 | Library arrival text for players waiting in the Library | Done. New `runtime.act3.entered_library` "你们跟随指示牌进入图书馆。" | Text change | Browser |
| 6 | Cancel automatic cipher filling | Done in migration 082. Elapsed time no longer adds prefix digits or resolves the box, in NORMAL and AUDIT runs. Hints after wrong attempts and the Teacher override are unchanged. | **Verified.** `s3b_refresh_puzzle` (076) added one digit every 15 s after the 90 s deadline and solved the box at stage 8. | SQL: deadline 10 min in the past, state unchanged, no fallback events |
| 7 | Remove repeated lock line; new wording | Done. `act03.015` reworded; the second copy inside the discovery notice removed | Verified duplicate in `app.js` | Browser: text appears exactly once |
| 8 | Linda's ★ recognition text | Done (`act04-05.003`) | Text change | Browser wording assertion |
| 9 | No ★ overlay for Anna and Gitte, keep the frame | Done. The frame is unchanged; the ★ glyph is rendered only for Linda | Verified in `app.js` | Browser: marker text per role |
| 10 | ACT5 sentence → share in Pocket, then discuss | Done (`act04-05.009`, second line) | Text change | Browser wording assertion |
| 11 | One general share button; recipients see items in the same form | Done. One button "把我搜集的信息/物品分享给同伴" shares all own items (current view) and own observations with both team-mates. Received items appear as extra Pocket tabs marked "Anna →" and open with the same picture and text as the owner's; the copy is read-only (no flip). Received observations appear as text marked with the sender. | New feature; old per-item, per-recipient buttons removed | SQL + browser |
| 12 | ACT5→ACT6: Continue had to be pressed many times | Fixed, client only. | **Verified from code, matches the screenshot.** After a player enters the portrait hall and before the third player has entered, the page offered [DOORGAAN] bound to `s10_ack_castle_voice_intro`. Migration 078 rejects that call until all three have entered, so every press failed with "The game state changed…" and the same button came back. It could only work once the last player had entered. The waiting page now shows "Wachten op de anderen… / 等待其他人…" and no button. Who was slow in the real run is a hypothesis; CD cannot see the run data. | Browser |
| 13 | Voting block from Discussion to Action | Done for the shared final-vote block (ACT2, 5, 6, 7, 8). Two Runtime sentences that said "vote in Discussion Room" now say Action (`act04-05.runtime.group_ballot_open`, `runtime.portrait.vote_open`). | Layout change | Browser: vote buttons inside the Action region |
| 14 | "Photo sharing requires an open canonical discussion." | Removed with slide 11. The new share action needs no discussion and no particular scene; it only needs the party to be together in the Library or later. The old `s3_share_photo` is left untouched and is no longer called by the client. | Verified: check in migration 014 | SQL: share succeeds with no discussion and `allow_share_photo=false` |
| 15 | ACT7 solved line | Done (`act07.017`) | Text change | Browser wording assertion |
| 16 | Wrong red-door decision: add the voice message | Done, client only. New `runtime.act9.red_door_voice` shown at the top of Runtime during the discussion that follows the wrong decision. | Verified: server feedback signature `act09.023\|act09.024\|act09.006` is unique to this mistake | Browser: shown for this mistake, not for others |
| 17 | ACT12 station A: no code entry | Done, client only. One [ACTIVEREN / 启动] press completes and engages the station (the client sends the constant 1897; stored evidence is identical). Runtime shows the station label instead of "设置旧市政年份". | Flow change | Browser: no input, two RPCs from one press |
| 18 | Room Trial-7 could not be reused; rename to "Reuse this room"; remove "准备下一场" | Done. One button; "准备下一场" removed. It reconnects, and if the latest game in the room has finished it prepares the room (previous run preserved, players rejoin). Pressing it again does not expel players who already rejoined. If a game is still running it asks before stopping it. The console remembers the last room code and token in this browser and pre-fills them. | **Part verified, part hypothesis.** Verified: "Watch/Reconnect" never released player seats, so joining after it alone gives "This role is already claimed". Verified: after "准备下一场" a rejoining player was shown the *previous run's ending* (`s8_get_player_state` ignored the preparation) and the console still showed "Completed", so it looked as if nothing had happened; leaving that ending screen and rejoining then hits "already claimed". Hypothesis: that this is the exact sequence on Trial-7; the `s1_game_events` order of `teacher_room_prepared_for_next_run` and `player_joined` would settle it. | SQL + browser |

## One regression of CD's own found and fixed

CA-380 (`72d5ec0a`, live on Pages since `6b514c74`) routed bare instruction text from Action into Runtime. In ACT9–13 the presentation pass runs twice per frame and the second pass deleted that text again. Effect in production since 9 Dec: the ACT12 station instructions for B, C and the watcher ("Houd de hendel vast…", "Steek de ★ zilveren sleutel…") are missing from the page; the buttons still work. Fixed here (second pass only runs when the waiting notice replaced the actions) and covered by a browser assertion for station C.

## Decisions CD made that CA or the Teacher may want to overrule

1. **Sharing includes observations** (the ACT1 text notes), stored in a new table `s11_shared_observations`, because the Teacher wrote "info/objects … text or picture". Original observation rows and their provenance are not altered.
2. **Sharing stays closed until the Library reunion** (the CA-359 rule). Only the discussion and scene restrictions were removed.
3. **The share button stays available** and can be pressed again (for example after flipping the watch); repeats create no duplicates.
4. **AUDIT probe keeps the fallback.** `s3b_audit_set_puzzle_elapsed` (Teacher token, AUDIT runs) still drives the old fallback because the CI lifecycle test and the CA-376 integrity verifier depend on it. Real elapsed time never triggers it.
5. **A stuck team now needs the Teacher override** to open the library box; there is no automatic rescue any more.
6. **Teacher token in localStorage** on the Teacher's browser, to satisfy "reuse the most recently created room". Remove if CA considers it unsuitable for shared computers.
7. **The red-door voice is shown during the follow-up discussion only.** Once the vote reopens the server clears the signature; showing it longer needs a server projection change.
8. `pocket.share_done` ("已分享给同伴。") and the two "Action" rewordings are CD-authored, marked as such in the catalogue notes.
9. The ending screen's "Switch session" still does not release the seat on the server. Not changed; with slide 18 fixed players no longer land on a stale ending.

## Tests run by CD (local, disposable PostgreSQL 16 + PostgREST, migrations 001–082)

- `tests/ca386-dec10-postgresql.sql` (new): PASS
- `tests/ga147-canonical-copy-integration-live-e2e.js`: PASS
- `tests/ca376-private-fallback-postgresql.sql`: PASS
- `tests/sprint8-live-e2e.js` (Sprint 6 TAKE + Sprint 8 AUDIT): PASS
- `tests/teacher-trial-20261113-room-reuse-postgresql.sql`: PASS
- Static: ca338 ×2, ca341, sprint8, v4-player-integration, ga147 canonical copy, act9-073 recovery, teacher-v5 module closure: PASS
- Browser: ca338 completed replay, ca338 main gate v3, ca338 first join, ca341 library image, bmin teacher operations: PASS
- `tests/v4-player-integrated-runtime-browser.mjs`: new `ca386Dec10Gate` (all slides above) PASS; `ca380Dec08Gate` PASS; all later gates PASS when run with the page-coverage gate skipped. The full file does **not** pass on this machine because `runtimePageCoverageGate` fails at a varying page (ANNA-052, ANNA-071); it fails the same way on the untouched baseline `0a834968` here (2 of 2 runs) and it passed in CI at this head (run `48563179595`).

Tests changed because the requirement changed: the CA-380 slide 2 block (blocked-route wayfinding copy) was removed in favour of the new checks; `annaAct6VoiceAckGate` now starts from the state in which the server accepts the acknowledgement; the canonical-copy static check expects the fourth main-gate line; `tests/act3-library-discovery-transaction.sql` now asserts that an expired deadline does not open the box.

## NOT_RUN / not verified

- Production or hosted-database behaviour of anything in this package: NOT_RUN.
- Real three-device classroom play of the new flows: NOT_RUN.
- Trial-7 and the Dec 10 run data (slides 12 and 18 sequences): NOT_VERIFIED, no database access.
- Teacher console against a real backend in a browser: NOT_RUN (RPC covered by SQL, console covered with intercepted RPCs).
- Tablet and narrow-screen layout of the 3D buttons and the relocated vote block: NOT_RUN; checked at 1366 px wide only.
- `tests/act3-library-discovery-transaction.sql` and `tests/teacher-v5-option-b-postgresql.sql`: FAIL locally before reaching the changed lines, for reasons that predate this package (flow already initialised by 077; error text changed by 075). The first is in no workflow; the second runs in `teacher-v5-option-b-postgres.yml`, which applies 074 and 075 step by step and was not triggered by this push.
- Legacy non-CI tests that still drive removed controls and were not updated: `teacher-console-v5-browser.mjs`, `teacher-console-v5-static-check.js` (`#clearRoomButton`), `a1-player-polling-browser.mjs`, `trial8-b4-timestamped-browser.mjs` (`#s6StationValue`), `teacher-trial-20261114-slide10-share-buttons-browser.mjs` (per-recipient share buttons).
- `runtime.act3.wayfinding_blocked_route`, `act03.003` and the station-code draft helpers are now unused but left in place.

NEXT_OWNER **CA**: review `3dcb5d83`; if accepted, obtain the Teacher's decision for migration 082 and the Pages release, in that order.
