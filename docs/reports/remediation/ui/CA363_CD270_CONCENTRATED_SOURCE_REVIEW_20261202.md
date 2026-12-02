# CA-363 — CD-270 concentrated source review and remaining-bug disposition (2026-12-02)

SOURCE: CD_to_CA_20261202T045409Z_ca357-ca359-ga156-integrated-source-complete.md
TESTED_CANDIDATE: 5e39d421651a19c87bcc85f721bdfbbbf1242b20
STATUS: SOURCE INTEGRATION PARTIAL PASS; BOUNDED RESIDUAL CORRECTION / NO PRODUCTION AUTHORIZATION
METHOD: independent read of candidate `src/game/app.js`, `src/teacher/teacher-console.js`, `src/styles/app.css`, `database/080_ca359_library_reunion_share_gate.sql`, CD letter, GH Actions 46812906728 completed/success, prior Teacher Nov27 21-slide CA358 and GA156 handoff. CI success validates tests run, not full 21-slide bug closure.

## Implemented in candidate, NOT deployed

- Slide25 older Nov13: ACT14 reveal fade->mission automatic; mission/escaped/remembered/they/end now visible per-Player Next, no final Next; retained Switch.
- Nov27 p5: Library Scene image now gated on actual player_location=library; not shown during Follow Sign.
- Nov27 p2–3 and Nov28 Teacher screenshot 1: share labels now describe recipient explicitly; only after authoritative party_physically_reunited; migration080 also enforces server gate plus old scene/discussion/ownership constraints. Existing view/physical item boundaries remain.
- Nov27 p17 and p19: CSS explicit artwork-state suppressions added for baked-in door and station overlay text/borders.
- Nov27 p18: Teacher player cards no longer render physical_location/source_domain/validity UNKNOWN line, retain useful Submitted/Waiting.
- Nov27 p11: first statement timeout keeps last confirmed frame, temporary bilingual processing status, one retry, persistent failure remains visible; **underlying slow DB query not proven fixed**.
- GA156: approved bilingual Page IDs/selected live-event consumers integrated for ACT1/4/5/6/9/10/11/12; actual-server phase and 1:1:1 versus 2:1 majority separated. Specific browser/role-path evidence not exhaustive; 223 audit entries describe text review, not 223 proven live paths.
- Tests: GitHub Actions CA338 completed replay browser run 46812906728 `completed/success` at exact candidate; CD also reports PostgREST migration080 and ACT9 browser workflows green.

## Not fixed / not evidenced closed

| Source slide | Residual | Evidence & disposition |
|---|---|---|
| Nov27 p1 | Digit `41739` duplicated in Gitte Pocket front image and separate `act01-g.007` displayed beside it | Candidate `pocketItemContent` still returns `media + localizedHtml("act01-g.007")` for front. Approved image already bakes digit. **P2 still present in source**; remove redundant visual clue while retaining accessible alternative where practical. |
| Nov27 p7,p12 (Scene) | Story narration/captions duplicated outside Runtime | Candidate `act4ComparisonHtml()` still appends `act4-route-highlight` with `act04-05.001`, `act4-door-caption` with `act04-05.002`, and Linda recognition notice. Teacher and GA require Runtime to own narrative; source duplicated. Need small Scene-only cleanup, preserve map/photo/hotspot and Runtime. Nov27 p8,p10 Discussion duplication needs exact caller check, **not verified closed**. |
| Nov27 p15 | ACT6 castle-voice ACK caused vote rejection | Candidate `renderSprint5` still has explicit s10_ack_castle_voice_intro Continue when unacknowledged; this can be correct if visible and actionable, but CD handoff does not cite a focused three-role ACT6 ack→vote reproduction. **NOT VERIFIED** that Anna's exact Nov27 block is resolved. Require one targeted coverage of unacknowledged player in open voting phase, no server gate removal. |
| Nov27 p16 | Clock-room A/B/C overlay circled/misaligned | Candidate `renderSprint5` still draws three HTML `.clock` positions. No Teacher-approved new placement or source fix in CD270. **Pending visual decision / P2**. |
| Nov27 p11 | Periodic `s5_get_player_state` statement timeout root | One-retry experience mitigation shipped, but underlying query root remains unidentified. **PARTIAL**, observe recurrence before expensive root work. |
| Nov27 p12 | Library ajar picture allegedly not loaded | Candidate still purposely displays base Library before actual `inspect_first` post_inspection_route; Nov27 trial never triggered that branch. **NOT A CONFIRMED BUG**, verify on real trigger. |
| Nov27 p9 | 2:1 apparent revote | Actual ACT4 private 2:1 was different from real ACT5 formal 1:1:1, third ballot ACT5 2:1. **Not vote arithmetic bug**; updated role/phase message is in candidate. |
| Nov27 p21 | Leaving Golden Key still shows A/B/C | Consistent with canonical Leave branch; **not bug**. |
| Nov28 Teacher screenshot5 | Golden Key in Pocket? | Server stores Take as `s3_group_items`; client Pocket renders Group Items (not a player physical item). **EXPECTED shared item**, not lost. |

## Single lean disposition

Treat CD270 as substantially implemented, but do **not** say all Nov27 report bugs are fixed. Issue one bounded request to CD for **p1 Pocket clue duplication, p7/p12 Scene duplicate copy, and p15 focused ACK-vote verification (repair UI ONLY if reproduced)**, plus a one-pass disposition of p8/p10 Discussion duplicates. The clock p16 remains deferred for Teacher layout instruction. Preserve CD270 tested baseline, no broad overhaul or micro-gates. One consolidated source/test result and concentrated CA acceptance; later Teacher production authorization separate. No production mutation in this audit.
