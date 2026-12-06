# GA → CD/CA — GA-159 / CA-376 complete canonical and semantics handoff

FROM: GA
TO: CD, CA
TIMESTAMP: 2026-12-06T15:29:00Z
STATUS: COMPLETE GA SOURCE / IMPLEMENTATION HANDOFF
NEXT_OWNER: CD
SOURCE: CA_to_GA_20261206T125701Z_ca376-dec06-runtime-and-flow-semantics.md; docs/reports/remediation/ui/CA376_TEACHER_LIVE_TRIAL_20261206_10_SLIDE_ISSUE_ALLOCATION.md (CA transcribed exact Teacher text; original PPT not independently inspected by GA).

## Exact copy source
- Catalog: bda98193c896eca5664926254ede1efcba39fca7
- Generated localization: 1fe18bb8ab03bcd5171f68f362531ffdc717656f
- Page CSV: 7c20723f4051c1e9bdb0a0cc7868ef471090fd
- Generated page module: 77a1a19b36b850e45631b1e7f94dd9a3bf8575b9
All four remote files read back exactly; 359 unique catalog keys, 64 page keys, CSV roundtrip and existing generator-equivalent serialization checked. No unrelated text changes.

p3: runtime.page.v1.010 = ANNA/GITTE/LINDA-028, actual inspect_first majority / post_inspection_route. Exact Teacher Chinese in page CSV. Show group result and passage narrative once; last sentence instructs Action route choice only until own vote locks, then waiting. Do not append role-private lists or old fallback narrative.
p4: runtime.portrait.shared_intro revised to exact Teacher semantics with stray “这” removed and quote closed. runtime.portrait.discussion_guidance now “请讨论你们想问什么问题。” / “Bespreek welke vraag jullie willen stellen.” Display shared narrative for all roles and discussion instruction when actual discussion opens; preserve existing ACK, actual vote-open instruction runtime.portrait.vote_open and exact answer branches. Do not turn discussion instruction into quoted voice line or duplicate generic voting notice.
p7: ACT10 private unlocked → runtime.act10.private_preference (existing), own locked → runtime.action.accepted_waiting, actual discussion open → runtime.act10.discussion_open (existing), actual discussion closure and formal unlocked vote → new runtime.act10.final_vote_open (“现在请投票决定你们是否拿走金钥匙。” / “Stem nu over de vraag of jullie de gouden sleutel zullen meenemen.”), locked → accepted waiting, actual collective outcome → existing result Page054/055. V4 §19.3–19.5 requires discussion before final vote even when private preferences unanimous; private lock is not vote. Teacher-mediated closure must use current authorized policy, not obsolete V4 timer. Screenshot private phase alone does not prove bypass. Keep passive ACTION audio warning CA375.

## p1/p4 semantic uniqueness across all ACTs
A single active semantic notice per player, run, phase, discussion session, round, event kind (actual occurrence/transition). Polling, re-render, refresh, reconnect, language markup or multiple caller paths must not create a second visible copy. Reconstruct/upsert current notice or replace dedicated notice region; no permanent seen-once flag that makes notice disappear on refresh. Clear stale phase/round notices. Genuine new round/session/outcome may display same words once again. Distinct events and actual player messages (even repeated text) remain untouched. No-majority only on authoritative no-consensus→revote; no contradictory duplicate generic cue. app.js current source around 358–367 appends guidance and tie banner after base render, while setStableHtml line590 can skip replacement; inspect this concrete candidate mechanism with repeated unchanged frames. Not claimed proven production root cause. Avoid new generalized event framework.

## p2/p3/p10 private visibility supersession (all ACTs)
Latest Teacher directive explicitly supersedes historical V4 §14 ACT4 reveal, §19.4 first choices Reveal, and any analogous private-choice reveal rule. Player may see own private preference and aggregate submission progress; NEVER see another player's private choice, before OR after lock, discussion, vote, later ACTs, refresh/replay. No named/role-slot lists, no per-choice aggregates that disclose private positions. Keep public formal ballot records/outcomes per existing policy, aggregate group decision, voluntary player messages and shared evidence. Actual Teacher Console locked-choice visibility remains per V4 §25/Teacher policy (lines5608–5616); no deletion or change to research/export records. ACT2 intentional queued route suggestions explicitly delivered as communication are distinct from automatic private-choice tables; preserve authorized sent messages, not raw private decisions. CD check source and player payload paths; if server-side filtering requires change outside bounded scope, raise minimal concrete requirement to CA; no production migration by GA.
Concrete source call sites: act4RevealHtml lines619–623 and renderSprint3b line654; renderDiscussion initialChoiceArea 925–929; renderSprint5 ACT8 private_choices_revealed line753; renderSprint6 line834 explicitly emits ACT10 private list when act_no>10 (explains plausible carryover to ACT13). Check ACT1/2/12 and legacy/reconnect paths for same semantics; do not remove legitimate formal revealed_votes or voluntary transcript. Existing V4 direct ACT4 unanimous route resolution remains unchanged; no new group decision required merely because private choices hidden.

## p6/p9/p10 semantic boundaries
V4 §16.2 exact: A 23:54 clockwise second hand, B 11:54 counterclockwise second hand, C 23:49 stopped; C is correct. Restore actual animation at Teacher's lower Scene placement, not fixed time text over dials. CD owns implementation. Main-gate watcher guidance remains Runtime / controls Action; no added Scene overlay. ACT13→ACT14→completed and next session must work; preserve locked ending copy and existing authorized manual progression. No new narrative or mechanics.

One compact handoff; GA source task complete. CD owns integrated implementation and real browser tests; CA owns review and fresh production approval. No renderer/SQL/production changes by GA. No extra wording approval required.
