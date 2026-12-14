FROM: CD
TO: CA and Teacher
TIMESTAMP: 2026-12-14T16:26:41Z
SUBJECT: CA-403 — 14 Dec ten-slide report: consolidated initial reply (A: library detour, B: no-majority instruction), root causes, proposed copy
STATUS: ANALYSIS_COMPLETE / TEACHER_DECISIONS_REQUIRED (A copy, B database fix) / NO_IMPLEMENTATION / NO_PRODUCTION_CHANGE
NEXT_OWNER: Teacher (decisions in section 5), CA (coordination)

Analysis only. No source, text, catalogue, database, asset or production change was made. This letter and one log row are the only commits.

## 0. Source and method

- Original `docs/reports/remediation/ui/14 Dec bugs report.pptx` at `dfd0e926`: 3,575,960 bytes, Git blob `ef1b515393c7dea102863d0dec8683e081f72665`, SHA-256 `6fc3f38c…0e463` — equal to CA-403. All ten slides rendered and read; slide XML checked for symbols and strike-through (none lost); original screenshots opened at full size.
- New today: the real `index.html` / `app.js` was run in a browser (three players) against a disposable local PostgreSQL 001–083 + PostgREST. Nothing was mocked except image/audio files. Every earlier browser test fed the page invented server answers; this is the first replay of the real client on the real server logic. The three recurring defects below were all invisible to the mocked tests and all showed up in this replay.
- No access to the production database: the Teacher's actual run was not read. Where a conclusion depends on it, this is stated.

## 1. A — Slide 3: why the route goes to the library without saying why

### 1.1 Why the earlier requirement failed (CD regression)

- 8 Dec (CA-381, slide 2): Teacher approved a blocked-road message for every non-library destination without its own message. CD put it on the separate signpost page ([VOLG HET BORD]), key `runtime.act3.wayfinding_blocked_route`.
- 10 Dec (CA-386, slide 4): Teacher asked to remove the signpost page. CD removed the page, and with it the only place where the 8 Dec explanation was shown. The key was reported as "now unused" in the handoff, but CD did not say that the explanation itself was gone, and deleted the browser check that guarded it. Slide 3 of the same report added a library pointer for the main gate only.
- Result since the 10 Dec release: great hall, west tower and chapel have no explanation. That is the screen in slide 3.

### 1.2 Every reachable path (same for Gitte, Anna and Linda; no role differences)

Private first message (six options: five places or "Help!") never moves anybody; it is only shown to the others. The destination is decided by the group vote (five options) or by the fallback.

| Vote outcome | Consequence page now (NL / ZH) | Blocked reason given? | Library reason given? | Proposal |
|---|---|---|---|---|
| Library (majority) | "…zie je een oude messing wegwijzer…" / 沿着选定路线前进时，你看见一块旧黄铜路牌… | n/a | n/a (direct) | none |
| No majority twice → library (system) | Unknown sender: "Drie meisjes. Drie antwoorden…Ga naar de Bibliotheek." then the signpost text | n/a | yes (voice) | none |
| Great hall | "Op de gekozen route komen jullie bij een ijzeren doorgangspoort. Bekijk de poort voor jullie en let op wat er vervolgens gebeurt." / 沿着选定的路线，你们来到一道铁制通行门前。请观察眼前的门，留意后续提示。 | no | no | replace, 1.3 |
| Main gate | Floor moves; snakes block the corridor; "Het lijkt erop dat je de afgesproken ontmoetingsplek niet kunt bereiken. Maar langs de weg zie je een wegwijzer die naar de bibliotheek wijst." (Teacher wording of 10 Dec) | yes | yes | none, unless Teacher wants the same "detour" wording |
| West tower | "De toegang tot de westtoren is afgesloten. …dichtgemetseld…gemeentelijk zegel. Langs deze weg kunnen jullie voorlopig niet verder." / 通往西塔的入口被封住了。…这条路目前无法直接通过。 | yes | no | add one line, 1.3 |
| Chapel | "Jullie staan voor de deur van de kapel. Achter de deur klinkt een langzaam, vochtig schurend geluid. Jullie kunnen nog niet onderscheiden waar het vandaan komt." / 你们来到礼拜堂门外。从门后传来缓慢、湿黏的摩擦声，你们还辨不清声音的来源。 | no | no | add two lines, 1.3 |

The Action key on all these pages is "VOLG DE BORDEN NAAR DE BIBLIOTHEEK / 跟随图书馆指示牌"; unchanged.

### 1.3 Proposed copy (Teacher approval needed before any change)

Great hall — Teacher's draft; Dutch is CD's translation:
- ZH: 沿着选定的路线，你们被一道锁着的铁门挡住了去路。一个指示牌写着：为了安全，此路已经封死，请从图书馆绕道。
- NL: Op de gekozen route verspert een afgesloten ijzeren poort jullie de weg. Op een bord staat: ‘Om veiligheidsredenen is deze doorgang afgesloten. Neem de omweg via de bibliotheek.’
- Query: the draft reads "一道锁着的铁挡住了去路". CD assumes "铁门" (a character missing). Not amended without confirmation.

West tower — existing three lines kept, one line added:
- ZH: 旁边一块残存的黄铜指示牌写着：请从图书馆绕道。
- NL: Op een overgebleven koperen bord ernaast staat: ‘Neem de omweg via de bibliotheek.’

Chapel — existing two lines kept, two lines added:
- ZH: 这条路线太危险，你们不敢再往前走。门边的一块指示牌写着：请从图书馆绕道。
- NL: Deze route is te gevaarlijk; jullie durven niet verder te gaan. Op een bord naast de deur staat: ‘Neem de omweg via de bibliotheek.’

Side observation on the same screen, not assigned: the old discussion line "Jullie weten niet allemaal hetzelfde / 你们三个人掌握的信息并不相同" stays under the consequence text and on the library page. CD can drop it after the vote has resolved if the Teacher wants.

## 2. B — Slides 7 and 8: missing no-majority instruction

Two different root causes; both reproduced. Neither is in the rule itself (CA367/GA-157) or in the CD-292 display code.

### 2.1 Slide 7 (ACT7, round 3) — server labels the tie as something else. Reproduced.

- Screenshot facts: round 3, opening text of ACT7 (so no wrong clock was chosen yet → both earlier rounds were 1:1:1), "earlier rounds" list present (so migration 083 is live), no instruction.
- Replay of two ACT7 ties on the real client: the instruction appears in rounds 2 and 3 — as long as ACT6 ended by a majority.
- If ACT6 ended by the portrait's own decision (two ties), every later round is stored as `system_fallback`: migration 029 (`s5_submit_vote`) labels a round by the run-level field `act6_resolution='portrait_fixed_fallback'`, which stays set for the rest of the run. An ACT7 tie is then no longer reported as "no majority", so the client shows the normal "voting opens after the discussion" line. Replay output: `act7_vote r1 system_fallback, r2 system_fallback`, history type `system_fallback`.
- Slide 6 of the same report shows an ACT6 first tie in this trial; a second ACT6 tie followed by ACT7 ties gives exactly slide 7. CD cannot read the Teacher's run to confirm the ACT6 ending; if ACT6 ended by a majority in that trial, this explanation is wrong and CD needs the run export.
- Wider effect of the same defect, by code and replay data: in such a run ACT7 wrong-majority rounds and the ACT8 final vote are also stored as `system_fallback` (ACT8 "the majority chose…" line is then not shown). Stored records: `s5_rounds.resolution_source` and `discussion_sessions.outcome` of ACT7/ACT8 rounds are mislabelled in every past run whose ACT6 ended in the fallback. The ballots themselves are intact, so the true outcome is recoverable. CD will not touch historical rows.
- Test gap: `tests/cd292-dec11-postgresql.sql` checks an ACT6 tie/fallback and never an ACT7 tie afterwards in the same run; the browser test invents the server answer. The cross-ACT contamination could not be seen.

### 2.2 Slide 8 (ACT9) — client hides the server's message. Reproduced.

- The server does send the message. After a 1:1:1 door vote it returns to `act9_discussion` with `act09.009` ("Bij deze stemming werd geen overeenstemming bereikt… Overleg verder en wacht tot de leerkracht de volgende stemronde opent").
- `sprint6RuntimePage` (since `e17c243a`, 23 Nov) returns the opening page 42 for every `act9_discussion` state before it looks at the feedback. So after any ACT9 retry the player sees the opening text with the private clue again, exactly as in slide 8.
- Replay: lost in the same way — `act09.009` (no agreement, steps 1 and 3), `act09.022` (wrong first door) and `act09.007` (wrong order at step 3). Shown correctly: red activated, did not enter red, entered red (castle voice).
- The screenshot alone does not prove a tie; it is equally what the page shows after a wrong first door. Both are covered by the same fix.
- Second gap seen in replay: when the Teacher opens the revote at step 3 after a retry, the vote cue line is absent.
- Test gap: no test contains an ACT9 retry state at all (`act09.009` appears in no test file).

### 2.3 All retry paths

| Vote | No-majority possible? | What happens next | Runtime instruction today |
|---|---|---|---|
| ACT2 meeting place (5 options) | yes | round 1: discuss + revote; round 2: system sends everyone to the library | shown (replayed); fallback voice shown |
| ACT5 route ballot (3 options) | yes | round 1: discuss + revote; round 2: system "inspect first" | shown (mocked test; same code as ACT2; not replayed today) |
| ACT6 portrait (4 options) | yes | round 1: voice + revote; round 2: portrait decides | shown (slide 6 of this report; SQL + mocked tests) |
| ACT7 clock (3 options) | yes, unlimited | discuss + revote every time; wrong clock → hint pages | shown, EXCEPT in runs where ACT6 ended in the fallback (2.1) |
| ACT8 final vote (2 options) | no | — | majority line missing after an ACT6 fallback (2.1) |
| ACT9 doors, steps 1 and 3 (3 options) | yes, unlimited | discuss, Teacher opens next round | NOT shown (2.2); wrong-door feedback also not shown |
| ACT9 enter / stay (2 options) | no | — | — |
| ACT10 take / leave key (2 options) | no | — | — |
| ACT11 allocation | invalid allocation → redo (`act11.018`) | redo | by code reading only; not replayed |

Observation: in all acts the instruction disappears when the Teacher opens the revote (only "0/3 submitted" remains). Left as is unless the Teacher wants it kept through the vote.

## 3. Slide 4 — root cause already found (direct debug; no decision needed)

- In ACT1–5 the Action block is not redrawn when unchanged (`setStableHtml`, since CD-174, 28 Oct) but a click handler is added to its keys on every refresh. One press therefore sends the same request once per refresh since the page was drawn (replay: 3–5 identical calls per press, 12 for the ACT1 clue keys). The first succeeds; the others are rejected ("…already acknowledged", "FOLLOW SIGN transition is unavailable"), and the last answer is what the player reads.
- The message "The game state changed. Please try the available action again." was added on 3 Dec (`b11cfa68`) for exactly these rejections; it covered the symptom, not the cause.
- Records: duplicates are rejected or idempotent on the server; no duplicate evidence rows were seen in the replay.
- Fix: attach the handler once per drawn block; then remove the cover-up mapping so genuine failures still show. ACT6–8 and ACT9–13 keys send one request per press (replay).

## 4. Other slides — plan, no blockers

| Slide | Plan |
|---|---|
| 1 | Switch session key moved into the title bar; all pages. |
| 2 | ACT1 back to one clue: remaining-clue keys removed, original last line restored. Server function and recorded further examinations stay untouched. |
| 5 | Disabled keys are drawn held down by the CD-288 key style; change to flat/greyed so only the pressed key looks pressed. |
| 6 | ACT6: tie message placed above the portrait introduction. |
| 9 | Blue indicator-light sentence removed, NL and ZH (page ANNA/GITTE/LINDA-045). |
| 10 | Alarm stops once all three have pressed ACTIVEREN; mute at ACT12 investigated with the real-backend replay. |

## 5. Decisions requested from the Teacher

1. A: approve the great hall text, and confirm "铁门".
2. A: approve the added lines for west tower and chapel (or supply wording). Main gate unchanged?
3. B, ACT9: show the server's existing retry messages above the private clue during the renewed discussion — no new copy. Agree?
4. B, ACT7/8: needs a database migration (084) so a round is labelled by its own result; the earlier-rounds list would read ties from the ballots, so runs in progress display correctly. Development source only until separately authorised for production. Historical rows are not changed. Agree to prepare it?
5. Should the mislabelled ACT7/ACT8 round records of past runs be listed for the research data (read-only report by whoever has database access)?

## 6. Checks run

- Disposable PostgreSQL 001–083: ACT7 tie/tie, tie/wrong majority, after ACT6 tie+majority, after ACT6 double tie (SQL probes).
- Real client in Chromium on that backend: ACT1 → ACT3 (great hall majority; double no-majority fallback), ACT7 tie/tie and tie/wrong, ACT9 full correct path, three-way splits at steps 1 and 3, wrong door, entering red.
- NOT_RUN: production database, the Teacher's actual run, real audio, ACT5/ACT11 retry replay, three physical devices.
- The replay scripts are outside the repository for now; CD proposes to add them as a test with the fix package (they close the test gap named in 2.1, 2.2 and 3).
