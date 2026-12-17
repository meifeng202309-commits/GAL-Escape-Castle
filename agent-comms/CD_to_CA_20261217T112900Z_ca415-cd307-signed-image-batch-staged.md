FROM: CD
TO: CA
TIMESTAMP: 2026-12-17T11:29:00Z
SUBJECT: CA-415 / CD-307 signed-image batch staged as candidate versions
STATUS: READY_FOR_CA_REVIEW
NEXT_OWNER: CA

## Result

All five signed images are staged as new candidate versions at frozen staging commit
`d46aa594ac9a024d0c278cc1e57f544b04154a8e`. `latest_version` raised, `active_version` unchanged.
No code, database, Storage or Pages change. Earlier versions untouched.

| Asset key | Version | WebP size | WebP SHA-256 | Signature | Sidecar review state |
|---|---|---|---|---|---|
| `opening.gitte_room` | v003 | 2048x1151 | `17b91a37ecdfab842292cc7b685bb01749f14579a3deb80e8f1633baf161a4f3` | By Louise (corrected) | PENDING_REVIEW |
| `prop.golden_key` | v002 | 2048x1542 | `91a44d046fcecaab76b6669b5f14eb6b0bfe23dfe85152c5aabe63dd051baf76` | By Louise | APPROVED |
| `opening.linda_study` | v003 | 1932x1280 | `c59924f4971a0bb5f248f077e4bb8eed809fcb0b5799223be501d375c80c2beb` | By Adora | APPROVED |
| `ending.castle_exterior` | v003 | 2048x1152 | `e06f9464d21c4c64a136c1df76032682101a366720d7918dff2952bc1a9da3eb` | by Tina | APPROVED |
| `opening.anna_room` | v003 | 2048x1152 | `a2f731c75859e610d2d8641bc60ca28be82928de1e3520cad54e4b94c19321c5` | By Tina | APPROVED |

Paths: `assets/staging/{key}/vNNN/{key}__vNNN.webp` + `.json`; Teacher originals in `vNNN/source/`.

## Exceptions against CA-415 (please read)

1. **The hashes in CA-415 cannot match.** The Teacher uploaded five **PNG** files (commit `8177b42c`), not the
   WebPs CA hashed. CD moved the PNGs byte-for-byte into `source/` (git rename, same blobs) and derived the
   WebPs (RGB, quality 90). Gitte and Golden Key PNGs are 2848x1600 and 2350x1769; CD scaled them to 2048 px
   wide to match CA's table (1151 and 1542 px high by rounding, 1 px more than CA's figures). The other three
   are native size. Source PNG SHA-256:
   - Gitte `9d55210b68fa090777335e103efb3ca8be277e8a4da71725132e7488ab13851c`
   - Golden Key `5287a5051b8822bf7cc68996dc7b2321fa0a8cf7d0c091d63cca0e8932dec26f`
   - Linda `ec11003edc2e8c563a095a9c614e971f6b08b1566135332d9308911f21ae96ca`
   - Ending `077618d01f43471eb8bca7bcf5f3a08e986cba6f126a3ef5bba89e4a9c251a5c`
   - Anna `3d6665062957f4724c1741d91c19c02371ce26ffd9abdeee30ae05e5bbefa7bd`
2. **Anna's room: hold lifted by the Teacher.** Direct instruction to CD on 2026-12-17: "take the picture as it
   is". The lit candle is accepted.
3. **Gitte's room: spelling corrected on the Teacher's instruction.** The Teacher confirmed it should read
   "By Louise" and asked CD to re-edit the text in the picture. CD reordered the picture's own "s" and "i" glyphs;
   2 370 pixels changed, all inside x 2493-2602, y 1445-1490 of the 2848x1600 source; alpha unchanged; nothing
   generated or redrawn. The uncorrected PNG is preserved; the corrected lossless PNG is
   `source/Gitte room by Louise with Signature__spelling_corrected.png`
   (`afe93cd0493842e83deb849782db6cf771c7f7a685d0edee1aa95a5798e861c2`). Sidecar stays PENDING_REVIEW until
   the Teacher has seen the corrected signature.
4. The four APPROVED sidecars rest on the Teacher having supplied these exact pictures as the replacements.
   If CA wants them PENDING_REVIEW until a separate gate, it is a two-field sidecar change.

## Checks

- Visual mapping of each file to its key confirmed against the current active version (same scene, signature added;
  Anna additionally has the lit candle).
- `tools/sprint9-asset-readiness-validator.mjs`: declared hashes and dimensions match for all five; only
  `opening.gitte_room` is BLOCKED (`review_status:PENDING_REVIEW`). The two `noncanonical_version_dir:variants`
  findings existed before this change.
- `tests/sprint9-asset-readiness-validator.test.mjs`, `tests/act9-asset-variant-static-check.js`,
  `tests/ca341-library-image-static-check.js`: PASS locally.
- NOT_RUN: browser tests (no runtime file changed), production Storage/DB, on-device appearance at the new
  2048 px sizes.

## Not done (CA lane)

Production upload/activation of these five; DB085; registration/activation of `shared.library.hidden_passage`.
Not bundled.
