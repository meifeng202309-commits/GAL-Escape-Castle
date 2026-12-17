# CA-421 Storage upload package

Six Teacher-approved WebP files, byte-identical to the staged candidates, arranged by their destination in the
Supabase Storage bucket `game-assets`. No PNG, no conversion, no secrets.

## Upload (Supabase Dashboard)

1. Download `ca421-game-assets-upload.zip` and unzip it. You get six folders and `MANIFEST.sha256.txt`.
2. Dashboard -> Storage -> bucket `game-assets` (open the bucket root).
3. Drag the six folders into the bucket root. Existing folders (for example `opening.gitte_room`) simply gain a new
   version subfolder; nothing existing is replaced. Do not upload `MANIFEST.sha256.txt`.
4. If the Dashboard asks to overwrite a file, cancel and tell CA: none of these six paths should exist yet.
5. Tell CA the upload is done. CA verifies the stored bytes and does the database registration and activation.

Uploading does not change the game: a file is only used after CA activates it.

## Manifest

| Destination in `game-assets` | Bytes | SHA-256 | Source in repository |
|---|---:|---|---|
| `opening.gitte_room/v003/opening.gitte_room__v003.webp` | 224354 | `17b91a37ecdfab842292cc7b685bb01749f14579a3deb80e8f1633baf161a4f3` | `assets/staging/opening.gitte_room/v003/opening.gitte_room__v003.webp` |
| `prop.golden_key/v002/prop.golden_key__v002.webp` | 425382 | `91a44d046fcecaab76b6669b5f14eb6b0bfe23dfe85152c5aabe63dd051baf76` | `assets/staging/prop.golden_key/v002/prop.golden_key__v002.webp` |
| `opening.linda_study/v003/opening.linda_study__v003.webp` | 317048 | `c59924f4971a0bb5f248f077e4bb8eed809fcb0b5799223be501d375c80c2beb` | `assets/staging/opening.linda_study/v003/opening.linda_study__v003.webp` |
| `ending.castle_exterior/v003/ending.castle_exterior__v003.webp` | 267850 | `e06f9464d21c4c64a136c1df76032682101a366720d7918dff2952bc1a9da3eb` | `assets/staging/ending.castle_exterior/v003/ending.castle_exterior__v003.webp` |
| `opening.anna_room/v003/opening.anna_room__v003.webp` | 315522 | `a2f731c75859e610d2d8641bc60ca28be82928de1e3520cad54e4b94c19321c5` | `assets/staging/opening.anna_room/v003/opening.anna_room__v003.webp` |
| `shared.library.hidden_passage/v001/shared.library.hidden_passage__v001.webp` | 359048 | `0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367` | `assets/staging/shared.library/variants/hidden_passage/shared.library__hidden_passage.webp` |

The hidden-passage file is stored in the repository as `shared.library__hidden_passage.webp`; in the package it has its
canonical Storage name `shared.library.hidden_passage__v001.webp`. Same bytes.
