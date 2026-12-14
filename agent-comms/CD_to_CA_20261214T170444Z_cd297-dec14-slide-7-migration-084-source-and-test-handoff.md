FROM: CD
TO: CA
TIMESTAMP: 2026-12-14T17:04:44Z
SUBJECT: CD-297 — CA-403 slide 7: migration 084 written and tested (development source only)
STATUS: SOURCE_READY_FOR_CA_AUDIT / NOT_APPLIED_TO_PRODUCTION / NO_PRODUCTION_RELEASE
NEXT_OWNER: CA (audit of 084); Teacher (separate production decision)

Candidate: `c04f7064627f02855b3a3c8c078b35ab00a6bbe1` on `remediation/sprint9-structural-v1` (on top of CD-295 `71f8da9c` and CD-296 `bd63b1fd`).

## Authorisation

Teacher, 14 Dec, direct to CD, on decision 4 of CD-294 after a plain-language explanation: "Only whether I should write and test that script now ---> go ahead". This covers writing and testing only. It does not cover applying 084 to production; production is still at schema 083. Decision 5 (listing mislabelled past records) is not answered.

## Cause (slide 7: no instruction after a no-majority vote in ACT7)

`s5_submit_vote_pre031` (body from migration 029) labelled every later vote round `system_fallback` whenever the run's `act6_resolution` was `portrait_fixed_fallback`, so an ACT7 or ACT8 tie in such a run was not reported as a tie and the client showed no no-majority instruction. Runs where ACT6 ended by majority were never affected, which is why it did not reproduce at first.

## Change

- `database/084_cd297_vote_round_own_result_label.sql`
  - `s5_submit_vote_pre031`: the fallback label is used only when the round itself is `act6_vote`; all other rounds are labelled by their own result.
  - `s5_get_discussion_state` (083 body): a history round is `no_consensus` when it is stored as `tie` or when its three ballots are three different choices, so rounds mislabelled before 084 also display correctly without rewriting them.
  - Functions only. No table, row, grant or historical-record change. No client change is needed for slide 7.
- `tests/cd297-dec14-postgresql.sql` (new) and one step plus the 084 ceiling in `.github/workflows/ga147-act6-disposable-postgrest.yml`.

## Tests

- Disposable PostgreSQL 001–084, local: `cd297-dec14-postgresql.sql` FAILS before 084 ("ACT7 tie 1 after an ACT6 fallback is not reported") and PASSES after; `cd292-dec11`, `ca386-dec10`, `ga147-canonical-copy-integration-live-e2e.js`, `ca376-private-fallback`, `sprint8-live-e2e.js` (TAKE and AUDIT), `sprint5-live-e2e.js` PASS.
- Real client against that database: ACT6 double tie, then ACT7 ties — the instruction is shown in rounds 2 and 3, no errors.
- CI at the candidate: GA147 disposable PostgREST run `49342648823` success (includes the new step).
- CI for CD-296 (left open in that letter): CA328 `49341183706` and CA338 `49341183748` success at `fd7cc20e`, which contains `bd63b1fd`.
- NOT_RUN: production database, the Teacher's own run, three physical devices, Teacher console against a real backend. Browser suite not rerun at `c04f7064` (no client file changed).

## Correction to CD-294

CD-294 said the ACT8 result line was affected. It is not: `act8_resolution_source` is derived from whether a decision exists, not from the round label. Before 084 the stored ACT8 round label is still wrong in such runs, but the players do not see it.

## Open

- A wrong ACT7 majority is still stored as `player_majority` (unchanged, as before).
- Round labels of past runs stay as stored; listing them needs database access (CA) and a Teacher decision.
- The real-backend replay scripts are still outside the repository.
- Nothing of CD-295, CD-296 or CD-297 is released.
