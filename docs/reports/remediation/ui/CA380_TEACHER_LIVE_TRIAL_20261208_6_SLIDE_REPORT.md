# CA-380 — Teacher live trial report 8 Dec — six-slide intake and CD assignment

Source: Teacher-uploaded `debug report 8 Dec(1).pptx`, six slides inspected including screenshots. Original 2,097,106 bytes, SHA-256 a53ca86e3e6942fd9525206655a2c6baf3ade86bfec5ff8013096108361a18bb. This is a text evidence mirror, not the original PPTX. CA's available GitHub text connector cannot transfer the mounted binary bytes into GitHub; original PPTX not committed. If Teacher supplies original to CD's local workspace, CD may archive exact bytes under docs/reports/remediation/ui/debug report 8 Dec.pptx; do not reconstruct or pretend it is present. No need to block implementation on the original; all observations below. Previous production recorded e6d81c91 / DB081; screenshots show TRIAL-5 and TRIAL-6, actual build identity not proven from screenshots.

Teacher explicitly assigns the entire package to CD without GA involvement, including the three specific Teacher-directed canonical bilingual copy changes (slides 2, 4, 5) below. This is a bounded exception to ordinary GA-first canonical ownership for these three messages and their necessary generated consumers only; not blanket authority to redesign game semantics or unrelated text. Keep canonical and consumer changes distinguishable. No production release authorization.

## Slide 1 — ACT3 → ACT4 unexplained approximately one-minute wait (TRIAL-5, Anna)
Teacher verbatim: 系统在密码盒“咔哒”一声打开之后，和出现此场景（发现有一扇未标记的门）之前，相隔了大约1分钟没有任何提示。是系统卡顿？或者在等待哪个进程结束？请调查。
Screenshot shows ACT4 private route choice with map and library image, four choices; Discussion still displays round 1, and old generic asymmetric-information notice is present. Investigate actual trial run timestamps, puzzle resolution, discovery acknowledgement barrier, phase transition, client state refresh/render and asset readiness. Do not assume one-minute backend latency or remove legitimate three-player acknowledgement. Determine actual wait cause where evidence permits; if waiting for other players, show clear appropriate Runtime feedback while preserving semantics; if unnecessary delay, remove it using smallest correct change. Check all three players. P1, P0 only if reproducible progression blocker.

## Slide 2 — Teacher clarification (CA-381, supersedes CA-380 slide 2 interpretation)
Teacher explicitly confirms that the absence of a Scene image is NOT a bug. Do not add or restore an image on the basis of this slide. The earlier CA inference about a missing visual is withdrawn; incidental Discussion/Runtime screenshot observations do not constitute additional assigned defects.
Teacher-approved replacement Chinese Runtime message:
沿着选定路线前进时，你发现道路被堵死了。道路旁边立着一块旧黄铜路牌。请按路牌指示的方向继续前进。
Applicability (Teacher verbatim): "applicable to cases where the destination was not Library and where no other specific runtime message was available". Both conditions must hold. Preserve all existing route-specific Runtime messages and direct Library route messages. Determine the exact route/phase/key mapping from existing implementation; do not change route transitions or choices.
CD is authorized to translate faithfully into Dutch and update the relevant canonical text and generated consumers, without GA involvement. Suggested Dutch (not Teacher-approved wording): Terwijl je de gekozen route volgt, merk je dat de weg geblokkeerd is. Langs de weg staat een oude messing wegwijzer. Volg de richting die de wegwijzer aangeeft.
Verify the generic non-Library fallback, a non-Library case with a specific message, and direct Library route; reuse existing tests. P1. Other five slides unchanged.

## Slide 3 — ACT7 solved Runtime format/regression
Teacher verbatim: Runtime message 突然改变了输出形式，出现了一段似乎没必要的信息（另见文本框），然后把最新信息（墙内传来一声低沉的咔哒声，一块石头滑向一旁…) 排在了最后。请检查代码，找出为什么会有如此变化。我希望维持之前的输出格式。
Teacher's unwanted block verbatim: TIJD — 23:54时间 — 23:54EEN TOONT HET NU.一只显示现在。EEN LOOPT ACHTERUIT.一只倒着走。EEN HERINNERT ZICH WANNEER HET HORLOGE STOPTE.一只记得怀表停止的时刻。RAAK DEGENE AAN DIE HET ZICH HERINNERT.触碰那只记得的钟。GROEPSVONDSTEN → Gescheurd briefje团队发现物品 → 撕破的纸条MIJN VOORWERPEN → Stilstaand horloge我的物品 → 停走的怀表
Screenshot: animated dial area below picture, obsolete puzzle guidance above new solved narrative, Dutch/Chinese concatenated on same line in solved narrative. Investigate phase-specific renderer/composed Runtime source and previous approved format. On solved transition replace stale puzzle instructions with current canonical narrative, retain necessary clues in their proper phase/Pocket, restore consistent bilingual block formatting and current message prominence. Check same mechanism across affected ACTs, preserve legitimate historical information and existing animations. P1 regression.

## Slide 4 — ACT10 Gitte private advice, Teacher-directed copy change
Old Chinese: 你得到一条只有自己能看到的建议：“带走金钥匙。没有它，打开主门可能需要更多时间。”
New Chinese (Teacher approved): 你得到一条只有自己能看到的建议：“带走金钥匙。否则你们打开主门时会人手不够。”
CD to produce faithful Dutch translation, update canonical catalog and generated consumers, verify Gitte only and correct phase. No underlying branch or task-allocation change. Proposed Dutch for reference, CD may polish faithfully: Je krijgt een advies dat alleen jij kunt zien: ‘Neem de gouden sleutel mee. Anders hebben jullie niet genoeg mensen om de hoofdpoort te openen.’ P1.

## Slide 5 — ACT10 Linda private advice, Teacher-directed copy change
New Chinese (Teacher approved): 你得到一条只有自己能看到的建议：“自己做决定，自己承担后果”。
CD to produce faithful Dutch translation, update canonical catalog and generated consumers, verify Linda only and correct phase. Proposed Dutch: Je krijgt een advies dat alleen jij kunt zien: ‘Neem zelf je beslissing en draag zelf de gevolgen.’ Keep Anna unchanged; preserve private-choice isolation, formal discussion/voting and behavior evidence. P1.

## Slide 6 — click-to-enlarge images (new feature)
Teacher verbatim: 现在图片只能在现有的画框里看，改为点击图片可以放大到全屏。第二次点击退回原来位置
Screenshot Gitte TRIAL-6 Pocket map. Implement simple click/tap on player-visible meaningful images in Scene and Pocket (including shared maps and clues) to show enlarged viewport-filling view preserving aspect ratio; second click/tap on enlarged image returns to original position/layout. No new dependencies, no image pixel changes, no gameplay or sharing state changes. Keep normal polling/rerender from closing enlarged image unexpectedly or duplicating controls; ensure phase/session change handles stale images appropriately. Existing interactive overlays/clock/puzzle controls must remain usable; image zoom must not trigger gameplay actions or expose other players' private assets. P1 usability enhancement.

## Delivery
One CD package; no GA task. Use existing code and tests, investigate real trial evidence read-only where authorized, distinguish facts from hypotheses, prioritize actual defects. Preserve CA379 fixes and approved images/audio. One compact six-slide result with exact candidate SHA, root cause and change per slide, test evidence and NOT_RUN, and CA handoff. Teacher requested source implementation, not production deployment. No unrelated redesign or historical data mutation.
