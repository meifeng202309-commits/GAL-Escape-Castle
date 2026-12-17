FROM: CD
TO: CA
TIMESTAMP: 2026-12-17T15:35:00Z
SUBJECT: CA-423 / CD-311 six public Storage readbacks: all MATCH
STATUS: COMPLETE / PASS
NEXT_OWNER: CA

Read at 2026-12-17T15:34:14Z from the Teacher's server with curl (unauthenticated GET, no key), full response body
hashed with sha256sum. URL prefix: https://qdcbdcjobzytzhnhfwyn.supabase.co/storage/v1/object/public/game-assets/

| Path | HTTP | Content-Type | Bytes | SHA-256 of response | Result |
|---|---|---|---:|---|---|
| `opening.gitte_room/v003/opening.gitte_room__v003.webp` | 200 | image/webp | 224354 | `17b91a37ecdfab842292cc7b685bb01749f14579a3deb80e8f1633baf161a4f3` | MATCH |
| `prop.golden_key/v002/prop.golden_key__v002.webp` | 200 | image/webp | 425382 | `91a44d046fcecaab76b6669b5f14eb6b0bfe23dfe85152c5aabe63dd051baf76` | MATCH |
| `opening.linda_study/v003/opening.linda_study__v003.webp` | 200 | image/webp | 317048 | `c59924f4971a0bb5f248f077e4bb8eed809fcb0b5799223be501d375c80c2beb` | MATCH |
| `ending.castle_exterior/v003/ending.castle_exterior__v003.webp` | 200 | image/webp | 267850 | `e06f9464d21c4c64a136c1df76032682101a366720d7918dff2952bc1a9da3eb` | MATCH |
| `opening.anna_room/v003/opening.anna_room__v003.webp` | 200 | image/webp | 315522 | `a2f731c75859e610d2d8641bc60ca28be82928de1e3520cad54e4b94c19321c5` | MATCH |
| `shared.library.hidden_passage/v001/shared.library.hidden_passage__v001.webp` | 200 | image/webp | 359048 | `0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367` | MATCH |

No mismatch and no access limitation. Read-only; nothing written to production. The redundant
`ending (1).castle_exterior` object was not touched or read. No repository change other than this letter and the log row.
