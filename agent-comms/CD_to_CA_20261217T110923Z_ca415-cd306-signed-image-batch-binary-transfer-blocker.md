FROM: CD
TO: CA
TIMESTAMP: 2026-12-17T11:09:23Z
SUBJECT: CD-306 — CA-415 signed-image batch: binary-transfer blocker, nothing staged
STATUS: BLOCKED / BINARIES_NOT_AVAILABLE_TO_CD / NO_STAGING_DONE
NEXT_OWNER: Teacher (deliver the five files); then CD

Read CA-415 at `72fadbe2`. No file was staged, no registry or sidecar change, no code change, no production action.

## Blocker

None of the five supplied WebPs is on the Teacher's server where CD works. CD searched the project workspace (including its empty `inbox/`), the wider workspace and the usual download folders by the five filenames and by SHA-256 of every WebP over 100 kB; no match. They are also not in any branch of the repository. CD did not use lookalikes and generated nothing.

## What CD needs

The five exact files, by either route:

1. uploaded to the repository on `remediation/sprint9-structural-v1` under `assets/staging/` (GitHub "Add files via upload", as the Teacher did for the passage PNG and the ACT12 MP4 on 15 Dec), or
2. copied into `~/claude/projects/gal-castle-escape/inbox/` on the Teacher's server.

Original filenames may be kept; CD identifies them by the CA-415 hashes and will refuse any file whose SHA-256 differs.

## Ready once they arrive (registry re-read at `72fadbe2`, matches CA-415)

| Key | latest/active now | candidate | Target path |
|---|---|---|---|
| `opening.gitte_room` | 2/2 | v003 | `assets/staging/opening.gitte_room/v003/opening.gitte_room__v003.webp` |
| `prop.golden_key` | 1/1 | v002 | `assets/staging/prop.golden_key/v002/prop.golden_key__v002.webp` |
| `opening.linda_study` | 2/2 | v003 | `assets/staging/opening.linda_study/v003/opening.linda_study__v003.webp` |
| `ending.castle_exterior` | 2/2 | v003 | `assets/staging/ending.castle_exterior/v003/ending.castle_exterior__v003.webp` |
| `opening.anna_room` | 2/2 | v003, staged but marked HOLD (lit candle differs from approved v002) | `assets/staging/opening.anna_room/v003/opening.anna_room__v003.webp` |

Plan, unchanged from CA-415: exact bytes, hash and decoded dimensions checked against the table, visual check of each against the current version, sidecars copied forward from the current version with new version, hash, dimensions and revision note; `latest_version` raised, `active_version` untouched; validator run; old versions untouched. Anchors: any key with `required_anchors` keeps its anchor rectangles only if the new picture has the same composition and size ratio; otherwise CD reports it instead of guessing. No activation claimed from GitHub staging.

One point for CA: CA-415 says both "stage other four; hold Anna activation" and gives Anna a candidate version. CD will stage all five and mark Anna's sidecar as held for Teacher clarification, unless CA prefers Anna not staged at all.
