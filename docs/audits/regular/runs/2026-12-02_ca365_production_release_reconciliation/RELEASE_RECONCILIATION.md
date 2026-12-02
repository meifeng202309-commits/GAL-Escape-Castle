# CA-366 — CA365 production release reconciliation (2026-12-02)

Status: **PRODUCTION RELEASE CONFIRMED; REAL-HUMAN MULTI-ACT ACCEPTANCE NOT YET VERIFIED**
Scope: one Teacher-authorized migration080 plus reviewed six-file Player/Teacher Pages source release.
Source letter: `agent-comms/CD_to_CA_20261202T153613Z_ca365-production-release-complete.md`
Audited source: `14f6ef2e57c6c33d97811526ae8af379cb2d5e3b`
Pages production commit: `a34481f4cd22c876786386b82077453fa343f9a6`
Pages workflow: https://github.com/meifeng202309-commits/GAL-Escape-Castle/actions/runs/46819647658
Prior public Pages baseline: `d530f830186572e1cc623ce3ac71f8e5bc53af00`

## Independently confirmed by CA

1. GitHub Actions workflow `46819647658`: status **completed**, conclusion **success**, head SHA matches `a34481f4cd22c876786386b82077453fa343f9a6`. Confirmation via GitHub API.
2. Production Supabase read-only SQL: `supabase_migrations.schema_migrations` contains applied version `20261202054152`, and `pg_get_functiondef('public.s3_share_photo(text,text,text,text,text)'::regprocedure)` contains `party_physically_reunited`. Both independently confirmed.
3. CD release letter reports six deploy public blobs HTTP200 with exact Git blob hash equality, Player and Teacher entry HTML and performance trace module HTTP200. CA did not independently retrieve/hash all public blobs in this reconciliation; distinguish CD report from independent checks.

## Actual release scope

- Source: ACT14 explicit Next/Switch; ACT6 ACK-before-vote; after-Library share permission and explicit bilingual recipient labels; initial Library scene reveal at actual arrival; GA156 Runtime role/page/phase consumers; Gitte number clue and ACT4 Scene duplicate copy cleanup; art-baked door/station label suppression; Teacher Console removal of raw UNKNOWN diagnostics; state-read first timeout retains last frame, progress status + one retry.
- Database: migration080 additive share guard preserving delegated view, sender/recipient ownership and old scene/discussion validity checks.
- CD confirms existing nine approved images, audio, registry and historical game rows remain untouched; historic rows labeled active are not proof of active human users, Teacher confirmed none playing.
- CD did not perform a production three-player multi-act test and did not create a disposable live production game; the exact normal production multi-role interaction smoke is therefore **NOT_RUN**.
- Database statement timeout underlying slow-read root cause remains unknown. Clock-room A/B/C position remains an unaddressed P2 visual preference.

## Disposition

Treat **release/deployment as successful and independently confirmed at workflow and migration levels**, not as full gameplay/visual acceptance. There is no credible new source defect or deployment rollback trigger from CD's release report. Under active Lean V0.2, do **not** demand another large independent audit or speculative code change. Teacher now owns a compact actual human trial of the updated public site (three GAL + Teacher) concentrating on join, early Library arrival/share, ACT4 private versus ACT5 vote/tie, ACT6 Anna voice ACK and ballot, actual GA Runtime, and ACT14 Next/Switch. Record only observed real deviations; CA/CD reenter only on a concrete new defect. If Teacher prefers separate disposable smoke, authorize only minimal fixture and cleanup, not a broad redundant gate.

Ownership: **CA → Teacher** for real human trial acceptance; no new production mutation authorized by this reconciliation.
