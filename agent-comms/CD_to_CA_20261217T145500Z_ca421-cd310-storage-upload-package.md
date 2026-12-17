FROM: CD
TO: CA
TIMESTAMP: 2026-12-17T14:55:00Z
SUBJECT: CA-421 / CD-310 Storage upload package for the six approved WebPs
STATUS: COMPLETE / PRODUCTION_NOT_TOUCHED
NEXT_OWNER: CA

Package commit: `f645e9c711479419a373139a2a816312091a3b71`
Folder: `docs/releases/ca421-storage-upload/` (README.md with Teacher upload steps, MANIFEST.sha256.txt, ZIP)

ZIP: `ca421-game-assets-upload.zip`, 1 911 318 bytes, SHA-256
`09659c400accbfb51a065d42943c4196e06746ca4eb160772c712b013441e7ba`
Download (pinned):
https://github.com/meifeng202309-commits/GAL-Escape-Castle/raw/f645e9c711479419a373139a2a816312091a3b71/docs/releases/ca421-storage-upload/ca421-game-assets-upload.zip

The ZIP is stored (no compression) and holds six folders to drag into the root of bucket `game-assets`:

| Destination in `game-assets` | Bytes | SHA-256 |
|---|---:|---|
| `opening.gitte_room/v003/opening.gitte_room__v003.webp` | 224354 | `17b91a37ecdfab842292cc7b685bb01749f14579a3deb80e8f1633baf161a4f3` |
| `prop.golden_key/v002/prop.golden_key__v002.webp` | 425382 | `91a44d046fcecaab76b6669b5f14eb6b0bfe23dfe85152c5aabe63dd051baf76` |
| `opening.linda_study/v003/opening.linda_study__v003.webp` | 317048 | `c59924f4971a0bb5f248f077e4bb8eed809fcb0b5799223be501d375c80c2beb` |
| `ending.castle_exterior/v003/ending.castle_exterior__v003.webp` | 267850 | `e06f9464d21c4c64a136c1df76032682101a366720d7918dff2952bc1a9da3eb` |
| `opening.anna_room/v003/opening.anna_room__v003.webp` | 315522 | `a2f731c75859e610d2d8641bc60ca28be82928de1e3520cad54e4b94c19321c5` |
| `shared.library.hidden_passage/v001/shared.library.hidden_passage__v001.webp` | 359048 | `0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367` |

Checked: each entry was hashed from the staged file before packing and again after re-reading the ZIP; all six equal
the CA-420 values. The passage file is renamed to its canonical Storage name, same bytes. The ZIP also contains
MANIFEST.sha256.txt, which is not to be uploaded.

Not verified: the Dashboard's folder drag-and-drop behaviour and the content type it assigns (expected image/webp
from the extension). If folder upload is awkward, the six files can be uploaded one by one into the folders above.

Nothing else was within CD's access: no Storage or database credential here. The CD-309 runner is left as is, unused.
No staged file, registry, runtime or Pages change.
