FROM: CD
TO: CA and Teacher
TIMESTAMP: 2026-12-11T14:47:18Z
SUBJECT: CA-395/CA-396 — 11 Dec bug report: rendered-slide analysis, vote outcome matrix and proposed changes
STATUS: ANALYSIS_COMPLETE / TEACHER_DECISIONS_REQUIRED / NO_IMPLEMENTATION / NO_PRODUCTION_CHANGE
NEXT_OWNER: Teacher (decisions), CA (coordination)

Analysis only. No source, text, catalogue, database, asset or production change was made. This letter and one log row are the only commits.

## 0. Source and render completeness

- File `docs/reports/remediation/ui/11 Dec bugs report.pptx` at `51068ea2`: 3,924,450 bytes, Git blob `cb84fd141f909e324983815b26e8a26f6e21048c`, SHA-256 `b0cbcb6f…496aa` — all equal to CA-395.
- All eight slides rendered to full-slide images (LibreOffice → PDF → PNG) and each image opened and read. The call-out text was also extracted from the slide XML and compared with the images: same wording.
- Render discrepancies, all resolved:
  - Slide 8: the arrow between “西塔” and “出路” is a Wingdings symbol (U+F0E0) that renders as an empty box. It is a right arrow: “西塔 → 出路”.
  - Slide 3: the three screenshots overlap as placed by the Teacher, hiding parts of Anna's and Linda's. I opened the three embedded originals separately (Anna, Linda, Gitte) and read them in full.
  - Slides 1, 5, 7: the Teacher's text lies over the screenshot; the covered screen areas are not needed for the request.
- Disclosure: the missing arrow on slide 8 is my own error from 10 Dec. The Teacher's 10 Dec wording contained the same symbol, and it was lost when I took the text from the file instead of the picture.

Evidence class used below: FACT = read in the repository at `7edc2ef4`-line source (identical to deployed `37ce42e7` for the five released files; SQL through 082). HYPOTHESIS = not verifiable without run data. No database was queried.

## 1. Slide 1 — ACT1: allow all four investigations (new gameplay request)

Current behaviour (FACT):
- Each player has four own options (Gitte, Anna and Linda have different sets; the slide shows Linda's). The server accepts exactly one: `s3b_submit_act1_choice` only updates `where act1_stage='action' and act1_choice_id is null`, else "already locked". The story script says the same (§5.1 "每名玩家只提交一次；提交后立即LOCK"; "Gitte 只能选择一个").
- The choice is behavioural evidence: `act1_choice_id`, start and lock time are exported (`early_choices.act1`), and the export integrity check requires three first choices.
- Each option also writes one knowledge fact; three write an observation. Only one option changes the game: Gitte's "search room" later puts the flashlight in her Pocket. No later act is gated on any ACT1 fact.
- The sentence “请点击 Action 区的“继续”，进入下一步。” is the last line of 12 approved page texts (ANNA/GITTE/LINDA-002…005).
- ACT2 starts when all three players pressed Continue.

Effect of the change:
- First-choice evidence can be kept exactly (first pick and its timing stay the recorded "first choice").
- What is lost: the scarcity. Today each player holds one of four clues and has a reason to exchange; with all four open, a player can collect everything alone, and Gitte always gets the flashlight if she searches the room at any point.
- New evidence becomes available: how many clues each player examined, in which order, and how long.

Proposal:
- After a result page, Action shows the options not yet examined plus [继续]. Each further pick shows its result page and image, grants its fact/observation (flashlight included), and is recorded with order and time in a new table; the export gains `act1.additional_explorations`. First choice fields unchanged.
- Last line of the 12 result pages while options remain: CN “研究其他线索或者点击 Action 区的“继续”，进入下一步。” (Teacher's wording) / NL "Onderzoek nog een aanwijzing of klik op Doorgaan bij Action om verder te gaan." When all four are done the existing line stays.
- Needs a new additive migration (083) applied by the Teacher, plus client and page text.

Decisions: (1a) apply to all three players (assumed yes); (1b) accept that the script rule "one choice only" is replaced.

## 2. Slides 2–4 — ties in ACT6 and ACT7, and all voting sessions

### 2.1 What the code does (FACT)

ACT6 (which question to ask the portrait; four options; all three ballots required):
| Ballots | Round 1 | Round 2 |
|---|---|---|
| 3:0 or 2:1 | majority question is asked, portrait answers | same |
| 1:1:1 | no result; round 2 opens (discussion, then the Teacher opens the vote) | portrait decides itself: “太慢了。去找时间停止的房间。” and the team can go on to ACT7 |
| fewer than 3 ballots | waits; nothing is resolved from 1–2 ballots | same |

This equals the story script (`SINGLE_REVOTE_THEN_FALLBACK`, "仍1:1:1 → Portrait不再等待，使用 fallback"). So three different choices DO let the game continue — in round 2 only. Whether that is what the Teacher saw is a HYPOTHESIS (the three screenshots on slide 3 show "Stemronde 1"); CA could confirm from the ROOM-2 events `s5_tie_new_round` and the round's `resolution_source`.

ACT7 (which clock; A/B/C): 2:1 or 3:0 for the right clock solves it; a majority for a wrong clock gives the wrong-clock text and a new round; 1:1:1 touches no clock and opens a new round, without limit (script: `REPEAT_UNTIL_MAJORITY`, "不随机替玩家选择"). The script's "minimal hint after two ties in a row" is not implemented.

### 2.2 Defects found (FACT)

- D1 — no tie message in ACT6, ACT7 (slides 2 and 4). The client shows the approved no-majority text only when the server reports a previous round without consensus. For ACT6/7/8 the server always sends an empty round history (`'vote_history','[]'` in `s5_get_discussion_state`), so the text can never appear and "讨论结束后开放投票。" is shown again. The catalogue note of `act04-05.runtime.no_majority` says it applies to "ANY ACT".
- D2 — raw `trapped` / `time_stopped` (slide 3). This is not an error message: it is the player's own locked vote, shown by its internal id because the server sends the id as the label. ACT7 has the same defect (`clock_a`…).
- D3 — stale [DOORGAAN] beside the vote (slide 3, Gitte). It is the "Castle Voice heard" confirmation. Until a player presses it, the server rejects her votes, yet the client already draws the vote buttons below it once the Teacher opens the vote. Why several presses were needed is a HYPOTHESIS: the button is redrawn on every 1.2 s refresh and a click can be lost.
- D4 — after the ACT6 round-2 fallback nothing says that the portrait decided because the team could not.
- D5 — ACT2 and ACT5 (found in the requested survey): after two ties the system picks the fallback (ACT2: library; ACT5: inspect the door first) but the page says "你们已经决定…" / "投票结果：多数人决定…". The script forbids this ("system fallback…不能伪装成player vote") and has voice lines for it that are in the catalogue but unused (`act02.036`, `act02.037`, `act04-05.013`).

On the mystery voice (slide 2): the story script has NO voice line for a first tie in ACT6 or ACT7. Its mocking lines are: ACT2 second tie “三个女孩。三个答案。真令人失望。”, ACT5 second tie “还没决定？很好。先看看门后有什么，再做选择。”, ACT6 second tie “太慢了…”, ACT9 "NO CONSENSUS. NO ACTION.", ACT11 “三个女孩。还不会数数吗？再试一次。”. A first-tie voice for ACT6/ACT7 is therefore new text for the Teacher to approve.

### 2.3 Complete vote outcome matrix, current behaviour (FACT)

| Session | Kind | Options | Majority (3:0, 2:1) | 1:1:1 | Still 1:1:1 | Tie text today |
|---|---|---|---|---|---|---|
| ACT1 first action | private | 4 per player | — | — | — | — |
| ACT2 first message | private | 6 | — | — | — | — |
| ACT2 meeting place | formal | 5 places | place chosen | one revote | system: library | first tie: yes; fallback: shown as team decision (D5) |
| ACT4 route preference | private | 4 | 3× same route resolves; else ACT5 vote | — | — | — |
| ACT5 route ballot | formal | known / unknown / inspect first | chosen | one revote | system: inspect first | first tie: yes; fallback: shown as majority (D5) |
| ACT5 after inspection | formal | known / unknown | chosen | impossible | — | — |
| ACT6 portrait question | formal | 4 questions | asked | one revote | portrait: “太慢了…” | none (D1), fallback unexplained (D4) |
| ACT7 clock | formal | A / B / C | right: solved; wrong: new round | new round, unlimited | same | none (D1) |
| ACT8 first choice | private | main gate / west tower / compare / follow group | 3× same route resolves; else final vote | — | — | misleading topic line (section 3) |
| ACT8 final vote | formal | main gate / west tower | chosen | impossible | — | — |
| ACT9 console steps 1, 3 | formal | red / blue / black | executed | no action, new round, unlimited | same | yes (`act09.009`) |
| ACT9 steps 2, 4 | formal | enter / not | executed | impossible | — | — |
| ACT10 golden key | private, then formal | take / leave | chosen | impossible | — | — |
| ACT11 stations | allocation | A / B / C or watcher | valid when three different roles | invalid → choose again, unlimited | same | yes (`act11.018`) |

Everywhere: no result is ever computed from fewer than three ballots, and there is no random pick.

### 2.4 Proposed clean flow and texts

One rule for every formal vote, in Runtime, in this order: (i) what the last vote produced, (ii) what to do now. Controls only in Action. Internal ids never shown.

- Before the vote opens: existing “讨论结束后开放投票。”
- Vote open: existing "vote now in Action" text of the act.
- Own vote locked: “你的投票已锁定。” + the chosen option by its player-facing label (e.g. “是谁把我们困在这里？”), + “已提交 2/3”.
- Castle Voice not yet confirmed (ACT6): Action shows only [继续]; the vote buttons appear after it. Runtime: existing voice text. The button is no longer redrawn on refresh.
- First tie, generic (already approved, GA/Teacher 28 Nov): “没有形成多数票，请在 Discussion 区重新讨论，然后再次投票。” / "Er is geen meerderheid. Overleg opnieuw in het Discussion-gedeelte en stem daarna opnieuw."

New texts for approval (CD drafts, CN and NL):
- T1, ACT6 first tie, before the generic line: CN “一个冰冷的声音嘲笑道：‘三个女孩，三个问题。我说过，只能问一个。’” / NL "Een koude stem spot: 'Drie meisjes, drie vragen. Ik zei: één vraag.'" Then a third line: CN “如果你们再次无法决定，肖像将不再等待。” / NL "Als jullie weer niet kunnen kiezen, wacht het portret niet langer."
- T2, ACT6 second tie, before “太慢了。去找时间停止的房间。”: CN “你们两次都没有形成多数票。肖像不再等待，替你们做了决定：” / NL "Twee keer kwam er geen meerderheid. Het portret wacht niet langer en beslist voor jullie:"
- T3, ACT7 tie, before the generic line: CN “三个人，三只钟。你们没有触碰任何一只钟。” / NL "Drie spelers, drie klokken. Jullie raken geen enkele klok aan."
- T4, ACT2 second tie: use the script's existing lines “三个女孩。三个答案。真令人失望。” “去图书馆。路上尽量别死。” instead of "你们已经决定在图书馆会合。"
- T5, ACT5 second tie: use the script's existing line “还没决定？很好。先看看门后有什么，再做选择。” instead of "投票结果：多数人决定…".

Decisions: (2a) approve T1–T3 wording or supply your own; (2b) T4/T5 yes or no; (2c) implement the script's ACT7 hint after two ties in a row — yes/no, and if yes the hint text; (2d) keep the Castle Voice confirmation before the ACT6 vote (assumed yes).

## 3. Slide 5 — ACT8

FACT: the three answers on the slide (main gate / compare all information / follow the group) are private first choices, not the vote. The rule (code and script agree): only if all three privately choose the same route is that route taken directly; "compare" and "follow the group" are recorded but never counted. In every other case a discussion and a formal vote between the two routes follow; with two options and three voters a tie is impossible.

FACT: the line “前往主门。” in the screenshot is not a result. It is the discussion topic of the coming vote, which is hard-coded to the text key of the option "main gate" and printed above “讨论结束后开放投票。”. It would read “前往主门。” whatever the players chose. No route had been decided at that moment (HYPOTHESIS only in so far as I have not seen the run data; every element of the screenshot matches this state).

So the outcome was right and the message was wrong. Proposal (new texts, CN/NL):
- T6, first choices not unanimous: CN “你们的初步选择不一致，路线还没有决定。请在 Discussion 区讨论：前往主门，还是尝试西塔路线？讨论结束后在 Action 区投票，所有人按照多数票的选择行动。” / NL "Jullie eerste keuzes zijn niet gelijk; de route is nog niet beslist. Overleg bij Discussion: naar de Hoofdpoort, of de route via de Westtoren? Na de bespreking stemmen jullie bij Action. Iedereen volgt de keuze van de meerderheid."
- T7, first choices unanimous, before the existing route page: CN “你们三人的初步选择一致：{路线}。不需要投票。” / NL "Jullie drie kozen hetzelfde: {route}. Stemmen is niet nodig."
- T8, after the vote, before the existing route page: CN “投票结果：多数人决定{路线}。” / NL "Uitslag van de stemming: de meerderheid kiest {route}."
No policy change; nothing invented.

## 4. Slide 6 — ACT10 alarm

FACT: the alarm (Teacher's own file, 4.9 s) is played once per player and never looped; the script asks for the alarm but gives no duration. Per-player volume controls already exist in Action during ACT9–13 (正常音量 / 较低音量 / 静音), stored per browser. The warning text before it is passive (no confirmation). Other sounds exist only in ACT9 (hiss) and in the ACT12 ending sequence.

Proposal: loop the alarm from the moment it starts until the ACT12 pressure/ending sequence begins (where the scraping and snake sounds take over), i.e. through the result page, the station discussion, allocation and the station tasks. The existing three volume buttons apply to it and stay visible. After a page reload the alarm resumes on the player's first tap (browser rule). Client-only change. Risk: the file is not made for looping, so a short gap or click per repeat is likely; a seamless version would need a new audio file from the Teacher.

Decision: (4a) stop point — start of the ACT12 ending sequence (recommended), or earlier at leaving the ACT10 result page.

## 5. Slide 7 — ACT11 station clues (new gameplay request)

FACT, implemented tasks: A = set the old municipal year (1897; since the 10 Dec request a single button, the player types nothing; the script had the player type it); B = hold the lever until the indicator reaches the centre; C = insert the ★ silver key — exists only when the golden key was left, and must be Linda. When the golden key was taken, it opens the third lock by itself and the third player is the watcher of the corridor (no task beyond one button). The script names no required qualities for any station. Before allocation players only read a generic page ("可选岗位取决于你们此前的决定…"). The discussion is timed: 45 s (key taken) or 90 s (key left).

Proposal — three inscriptions that are true in both branches:
- A: CN “你快速地查看了A站，发现上面写着一行字：‘转动数字轮盘的人，必须记得古堡被封闭的那一年。’” / NL "Je bekijkt snel station A en ziet dat er één regel op staat: 'Wie het cijferwiel draait, moet het jaar kennen waarin het kasteel werd gesloten.'"
- B: CN “你快速地查看了B站，发现上面写着一行字：‘握住杠杆的人，手要稳，要有耐心，直到指针停在正中。’” / NL "Je bekijkt snel station B en ziet dat er één regel op staat: 'Wie de hendel vasthoudt, heeft een vaste hand en geduld nodig, tot de wijzer in het midden staat.'"
- C: CN “你快速地查看了C站，发现上面写着一行字：‘第三道锁只听从带★的银钥匙和它的主人。金钥匙能让这道锁自己打开。’” / NL "Je bekijkt snel station C en ziet dat er één regel op staat: 'Het derde slot gehoorzaamt alleen de ★ zilveren sleutel en haar eigenaar. Een gouden sleutel opent dit slot vanzelf.'"
- Distribution: one inscription per player, each a different one, order derived from the run id (stable for the whole run, different between runs); private in that player's Runtime during the ACT11 discussion and allocation; the others learn it only through Discussion. Can be done in the client alone; the assignment is then reproducible from the run id but not written into the export. Recording it in the export needs a database change.

Decisions: (5a) wording; (5b) is 45 s enough to read and share — keep or lengthen; (5c) export record needed or not; (5d) A is a single button today, so its inscription is atmosphere only — acceptable, or return to typing the year.

## 6. Slide 8

(a) ACT7, `act07.017`: CN is “一行字出现在石墙里的石头上：西塔出路”; NL already has the arrow. Fix: “一行字出现在石墙里的石头上：西塔 → 出路”. Factual defect (mine, see section 0). No other “西塔” text needs an arrow.

(b) The page is ACT5 "inspect first" (page 28): “投票结果：多数人决定先初步查看一下…那扇门的情况。你们打开门向里张望，…”. FACT: the script opens the door "only a little" here without any key and uses the key later, when the unknown route is taken (page 30: “Linda 用带★标记的银钥匙打开了门锁。”). FACT: that the ★ on the door matches Linda's key is private to Linda ("这条信息不自动分享") and counts as sharing evidence.

Proposal:
- Page 28: CN “…Linda 用带★标记的银钥匙打开了门锁。你们把门推开一点，向里张望，门后的通道黑暗狭窄，…” / NL "…Linda opent het slot met haar zilveren sleutel met het ★-teken. Jullie duwen de deur een stukje open en kijken naar binnen. …"
- Page 30, only when the door was inspected before: replace the unlocking sentence by CN “门锁已经被 Linda 的★银钥匙打开。” / NL "Het slot is al geopend met Linda's ★ zilveren sleutel."
- Effect to accept: at inspection all three players learn that Linda's key fits, whether or not she shared it.

Decision: (6a) accept that effect.

## 7. Classification

- Factual defects: D1, D2, D3, D4, D5, ACT8 topic line (section 3), arrow (6a).
- New gameplay or wording requests: slide 1, mystery-voice lines T1–T3, alarm loop, station inscriptions, silver key on page 28.

## 8. Tests planned after approval (existing suites extended)

- SQL (disposable PostgreSQL): ACT1 multiple explorations keep first choice and export both; ACT6/7 round history reaches the player state; locked vote carries its label.
- Integrated player browser gate: tie text in ACT6 round 2 and ACT7 round 2; no raw id anywhere in Action; confirmation button and vote buttons never together; ACT8 three texts; alarm loop start/stop and volume; three different inscriptions, stable across reload; arrow; page 28/30 wording.
- Static checks for catalogue/page-text consistency. Real three-device play stays with the Teacher.

No implementation starts before the Teacher's explicit agreement is recorded and relayed.
