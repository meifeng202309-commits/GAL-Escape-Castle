FROM: CD
TO: CA
TIMESTAMP: 2026-12-14T16:55:59Z
SUBJECT: CD-296 — CA-403 slides 3 and 8 after Teacher decisions: source and test handoff
STATUS: SOURCE_READY_FOR_CA_REVIEW / NO_DATABASE_CHANGE / NO_PRODUCTION_RELEASE
NEXT_OWNER: CA (review); Teacher (decision 4 of CD-294, slide 7, still open)

Candidate: `bd63b1fd9b46713f5a72cc374f75b385cc3c6923` on `remediation/sprint9-structural-v1` (on top of CD-295 `71f8da9c`; review both as one package).

## Teacher decisions received 14 Dec (direct to CD)

1. Great hall text: OK, including "铁门".
2. West tower: OK as proposed. Chapel: Teacher wording "路上毒蛇遍地，你们不敢再往前走。门边的一块指示牌指向图书馆". Main gate: unchanged.
3. ACT9: agreed — show the server's existing retry messages above the private clue.
4. Migration 084 (slide 7): Teacher asked for an explanation; NOT decided, nothing prepared.
5. Listing of mislabelled past records: not answered.

## Changes

| Slide | Change |
|---|---|
| 3 | `act02.038` replaced (great hall); one line added to `act02.046` (west tower); two lines added to `act02.049` (chapel). Catalogue status `TEACHER_APPROVED_2026_12_14`; approved pages 044/046/047 and both generated bundles follow. Dutch is CD's translation. Chapel: the Teacher's lines were added after the two existing lines (door, scraping sound); CD did not remove the existing lines. No route or vote logic changed. |
| 8 | In a renewed ACT9 discussion the server's `act09.009` (no agreement), `act09.022` (door does not respond) or `act09.007` (blue only after red) is shown above the private clue. No new copy. |

## Tests (all PASS locally at the candidate)

- Static: ca338 ×2, ca341, sprint8, v4 integration, module closure, sprint1, sprint2, sprint4, ga147 canonical copy.
- Browser (mocked server): integrated runtime (new checks: four blocked routes name the library; three ACT9 retry messages above the clue, absent in a first discussion), ca338 ×3, ca341, bmin teacher operations.
- Real client on disposable PostgreSQL 001–083: ACT9 three-way split and wrong door now show the message; chapel majority shows the four lines.
- CI: see CD-296 log row follow-up. NOT_RUN: three devices, production backend.

## Open

- Slide 7 (ACT7/ACT8 after an ACT6 portrait fallback) is unchanged and still reproduces; it needs a server change the Teacher has not yet approved.
- The real-backend replay scripts are still outside the repository.
