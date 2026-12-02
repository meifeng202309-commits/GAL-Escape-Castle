# CA-364 — CD-271 concentrated final source review

Date: 2026-12-02
Status: **SOURCE REVIEW PASS — RELEASE NOT AUTHORIZED**
Branch: `remediation/sprint9-structural-v1`
Candidate source: `14f6ef2e57c6c33d97811526ae8af379cb2d5e3b`
Prior integrated base: `5e39d421651a19c87bcc85f721bdfbbbf1242b20`
CD handoff: `agent-comms/CD_to_CA_20261202T_ca363-bounded-residuals-complete.md`
Prior audit: `docs/reports/remediation/ui/CA363_CD270_CONCENTRATED_SOURCE_REVIEW_20261202.md`

## Verified narrow changes

1. **Gitte number-note duplicate resolved at source.** `pocketItemContent()` now renders front WebP image without duplicate `act01-g.007` text; flip button and back-side localized content remain.
2. **ACT4 comparison Scene duplicate text removed.** `act4ComparisonHtml()` retains map, original Library visual, door marker and Linda recognition but no longer outputs duplicate `act04-05.001` and `act04-05.002` Scene captions. GA-owned Runtime content remains intact.
3. **Discussion content investigated.** `renderDiscussion()` outputs actual discussion topic, round metadata, participant messages, vote state and controls, not the matched duplicate ACT4 Scene narrative. No unproven copy deletion authorized.
4. **ACT6 Castle Voice confirmation issue addressed.** Existing `renderSprint5()` emits run-bound `s10_ack_castle_voice_intro` Continue for unacknowledged player; CD reports correcting intervening waiting-frame routing and adding the Anna unacknowledged→ACK→usable ballot browser fixture. The exact candidate browser CI run succeeded. Production 3-role human verification still NOT RUN.

## Evidence and qualifications

- GitHub Actions completed SUCCESS on exact candidate `14f6ef2e57c6c33d97811526ae8af379cb2d5e3b`: https://github.com/meifeng202309-commits/GAL-Escape-Castle/actions/runs/46817159434.
- CD reports ACT9 browser PASS on core correction commit `777d9603018d590875a9e6190c11a06757428ff9`: https://github.com/meifeng202309-commits/GAL-Escape-Castle/actions/runs/46816840831.
- Earlier CD-270 package covers manual ACT14 Next, Library arrival-gated artwork, post-Library sharing and bilingual labels, Teacher diagnostic line removal, label overlays, GA156 approved Runtime integration, statement-timeout status and single retry.
- **No production migration080 or Player/Teacher Pages deployment** performed for this candidate.
- DB statement timeout **root cause not established**; only its user-facing resilience is improved.
- Clock-room three-circle overlay repositioning remains a Teacher visual-layout preference, not covered by CD-271.
- Any not-yet-triggered specific route/visual variants are unverified by humans. Do not claim the entire 21-slide report is exhaustively accepted.

## Disposition

**PASS** for the CA-363 bounded source fixes. No further implementation gate warranted under Lean V0.2. Recommend Teacher authorize one coordinated deployment of migration080 and the reviewed Player/Teacher Pages changes, only after no-human-game check and small rollback readiness. CD to perform minimal public-game smoke and report actual live result; retain historical run data and all prior approved nine images/audio. On authorization, CD owns production execution and reports one outcome; CA reconciles it. This audit is NOT itself production authorization.
