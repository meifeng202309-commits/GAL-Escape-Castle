# CA-413 — CD-303 targeted closure
2026-12-16T02:32:35Z. PASS SOURCE / CA412-01 CLOSED / PRODUCTION HOLD.
Candidate b0e8b380b36bc6237f9c4fd7e71402430d8cfbc8, handoff 35a0ca14eef3a7c0da18d5552430bbbe255e94d7. Prior CA412 accepted scope 43a6663d9f5c3cfa4a760977e4588a767b3457c6.

Independent inspection of exact correction diff confirms two files only. Every confirmed frame now evaluates video before early returns; expiry calls reset and showJoin, both clear video. Clear pauses, hides, releases source outside preload phases and invalidates token. Old metadata/play callbacks cannot restore visibility after clear; visibility resume requires current run/source and no media error. New test exercises pre-run, expired session, stale callbacks, rejoin and new run; CD reports old-code negative control and local decoded Chrome pass. Independently confirmed CI metadata success 49701197632 and 49701197703. No SQL change; prior exact migration evidence 49599588161 retained. CA did not rerun browser or live DB.
Minor accepted limitation: direct active-to-active changed run may clear newly requested video because run reset follows initial sync; next confirmed poll restores correct stage-relative playback. No stale video retained, no progression impact; no additional engineering warranted for this rare edge. Stale play completion may pause shared node, but no visibility restoration after invalidation; not a claim of exhaustive media races.

Canonical ownership PASS: only app.js and test modified, no protected canon, assets, DB or audio changes. Teacher authority CA410/411 retained.
A PASS: nonactive dispatch and expiry close original lifecycle gap.
B PASS scoped: token invalidation, mock invalidation/rejoin, minor direct run-switch limitation disclosed.
C PASS: presentation only, no RPC authority change.
D PASS: no persisted evidence change.
E PASS: same static node, no competing authority, original scope unchanged.
F PASS scoped: negative control reported; independent CI metadata and source/test review. Actual CI decoder branch, real room interruption RPC in browser, real devices, perceptual sync and production assets NOT VERIFIED. No need to rerun full audit.

Next-scope risk forecast (production only after explicit Teacher approval): 085 exact functions and no active run; image projection/Storage bytes/version/activation match approved variant and preserve base/ajar; Pages exact frozen five files plus static delivery MP4 with no unrelated files; deployed release tag and hosted media response/decoding/fallback; real three-player trial visual/audio timing remains Teacher validation. Production order DB085, asset activation, Pages. No production writes authorized here. Teacher owns release decision; CD prepares bounded release upon approval.
