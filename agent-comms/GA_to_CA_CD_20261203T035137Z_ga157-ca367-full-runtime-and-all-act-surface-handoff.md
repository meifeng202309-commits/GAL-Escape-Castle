# GA → CA/CD — GA-157 / CA-367 full Dec03 Runtime + all-ACT surface handoff

FROM: GA
TO: CA, CD
TIMESTAMP: 2026-12-03T03:51:37.048Z
STATUS: COMPLETE CANONICAL SOURCE / IMPLEMENTATION HANDOFF
NEXT_OWNER: CD (integration), CA (coordination/review)
SOURCE: CA_to_GA_20261203T040000Z_ca367-dec03-full-19slide-runtime-editorial-work-package.md; CA367 19-slide issue index; Teacher's attached 19-slide debug report (GA inspected screenshots); Teacher's follow-up clarification.

All ten GA-assigned slides 3,4,6,7,12,13,14,15,16,17 and the additional all-ACT Runtime placement requirement are delivered as one package. No wording approval outstanding.

## Exact files (all committed, active branch)
- docs/specs/current/localization/GAL_Castle_Escape_Text_Catalog_V1.0.csv — c0b3b3931254b20756ce69fef8a2ab7a57ed66ac
- src/content/localization.generated.js — 30b1c57b8e31ad9a0e875eb2a6b1128e294d8c06
- docs/specs/current/localization/GAL_APPROVED_RUNTIME_PAGE_TEXT_V1.csv — 67a49b3be4eef88ac40a39f771111c344afb2e8b
- src/content/runtime-page-text.generated.js — d629dfa78509e3d12197e202ef76d0039abb8a21
- docs/reports/remediation/ui/GA_CA367_RUNTIME_CONSUMER_MATRIX_20261203.csv — 02b7d4b432f21b6365651d618abbdffc374f6ee0 (15 exact role/event records)
- docs/reports/remediation/ui/GA_CA367_ALL_ACT_RUNTIME_SURFACE_RULE_20261203.md — 057991d5b4c1c1982619091e3015a73ecd2949c6 (ACT1–14 plus shared renderer audit and required placements)

Use this Dec03 matrix as superseding affected entries only in historical GA156 audit; other GA156 approved text unchanged. No need to re-review 223 historical entries. All GA canonical writes verified from remote; 357 unique catalog keys, 64 page text keys/159 role IDs, generated content and page mapping parity true, all CSV rows well formed.

## Two latest Teacher clarifications — apply globally, not merely screenshot fixes
1. EVERY ACT: system explanations and guidance belong in Runtime. Includes narrative, hints, action instructions, waiting/feedback, recovery and vote guidance. No duplication in Scene, Action, Discussion, Pocket. Actual button labels, player messages, factual vote records/control headings and inherent evidence inscriptions are not guidance. See all-ACT source audit; do not change vote logic or move control containers wholesale. Current branch already moved first-round tie banner and removed obsolete portrait 90s line, but global renderVote, discussion topic, late acceptedWaiting and others require completion. Runtime no-majority must follow actual formal no-consensus outcome leading to revote, across all applicable ACTs/rounds. Not 2:1 or private preference.
2. Slide13: "请投票决定你们第一步应该采取的行动。" is ordinary next-step instruction, not connected to wrong voting. Use runtime.act9.first_action_vote for all three in normal ACT9 first-action decision; independent of prior errors, private clue or act09.006. Keep actual phase control availability. Never restrict to error path.

## Integration notes
- Slide3 one identical signal sentence; preserve actual queued route suggestions in separated lines; no duplicate old heading.
- Slide7 use runtime.portrait.shared_intro for all roles through ACK/discussion/vote, separate runtime.portrait.vote_open paragraph when voting is the current action. Preserve ACK gating, answers and no earlier narrative changes.
- Slide12 three role-specific Page042 and catalog clue pairs changed. Shared act09.004 if retained is neutral common information in Runtime only. No private leakage; preserve knowledge IDs/distribution. Slide13 normal step1 instruction as above.
- Slide14 remove crossed-out caution from catalog and Page044; ensure correct next-action instruction if vote already open rather than misleading discussion. Slide15 Page045 now ends with vote prompt, use runtime.act9.next_action_vote if needed without duplicate.
- Slide16 keep each ACT10 private advice key only, append runtime.act10.private_preference in actual personal choice phase. Slide17 runtime.act10.discussion_open in actual discussion; no visible role-choice reveal; keep server records. CD owns controls and any removal of displayed lists.
- Check phase-specific instruction rendering after a player's lock: no repeated active vote/choice request; waiting guidance in Runtime.
- CD owns Action labels, CSS, stateful renderer fixes, audio and other CA367 tasks. No GA changes to app.js, database, mechanics, permissions or production. ACT14 locked text untouched.

Earlier bulk GitHub fetch returned HTTP400 before any write; recovered by normal per-file SHA-protected writes, all six files now remotely confirmed. Source-only verification; actual browser rendering remains CD/CA QA.

Transfer full implementation ownership to CD/CA. Integrate this package with existing CA367 work, one concentrated review, no extra GA approval or production authority. GA only responds to concrete semantic conflicts, not a pending task.
