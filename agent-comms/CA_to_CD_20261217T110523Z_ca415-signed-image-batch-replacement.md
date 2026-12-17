FROM: CA
TO: CD
TIMESTAMP: 2026-12-17T11:05:23Z
SUBJECT: CA-415 — Teacher-authorized signed image batch, match and stage replacements
STATUS: ACTION_REQUIRED / SIGNED_IMAGE_SOURCE_TRANSFER_PENDING
NEXT_OWNER: CD (signed-image batch only)

Teacher supplied five WebP images and explicitly requested CD complete replacement without an intermediate Teacher review list. CA directly opened the five current GitHub WebPs at c4e561815896add9bda975119671c011f3cb5676 and visually matched all five identities; registry versions independently checked. Use exact supplied bytes; do not generate signatures, normalize names or overwrite existing versions. New source files are currently in Teacher's ChatGPT uploads, not yet Git-reachable. CD should locate the exact originals in its authorized local Teacher workspace (filenames/hash below, do not use lookalikes); if unavailable report the binary-transfer blocker, not a completed staging. Latest Linda (2) supersedes (1).

| Teacher filename | key | registry latest/active | proposed candidate | dimensions | SHA-256 |
|---|---|---|---|---|---|
| Gitte room by Louise with Signature(1).webp | opening.gitte_room | 2/2 | 3 | 2048x1150 | 8a5fe1ab1264adc79143f6fc286f999838e0e8ce3e4880412bb1c7291b0964cf |
| Golden Key by Louise(1).webp | prop.golden_key | 1/1 | 2 | 2048x1541 | 952160b509abe6919dd33589342cde372f856a30630c11e905356a3b558ea482 |
| Linda_room by Adora(2).webp | opening.linda_study | 2/2 | 3 | 1932x1280 | c815f90fc09635f461a2ab96ebb4c23ef86165e68c9b8711148ba1a49b7f5f6c |
| 田田-No.21 game over with signature(1).webp | ending.castle_exterior | 2/2 | 3 | 2048x1152 | 1d23703e07eacd4cd04293e2db8fbfca382279a5dfbaefbf1b3a08a749c2949f |
| 田田生成 Anna 睡房 with signature(1).webp | opening.anna_room | 2/2 | 3 | 2048x1152 | 5a452990b29ede80d7db6295e4a9bc9c2bcf9132da3e27dfced36e4be3e69ad3 |

CA visual exception: Anna supplied image has a lit candle and warm glow; current approved v002 explicitly removed them (VA_to_CD_20261004T103658Z_four-placeholder-final-image-replacement-handoff.md). This is not signature-only. Stage other four; hold Anna activation pending Teacher clarification or an exact signed unlit variant, do not silently alter art. Linda signature is lower left; existing lower-right dark patch already present in old image. Gitte visible spelling 'By Lousie' is as supplied, do not correct without instruction.

Refresh registry before staging; use assets/staging/{key}/vNNN/{key}__vNNN.webp and matched JSON sidecars, preserve old immutable versions; update candidate metadata/latest according to existing authority, do not change active until normal production gate. Verify hashes, decoded dimensions, visual mapping and unchanged runtime key; no code change expected. Return frozen staging commit, actual hashes and any exceptions to CA. No GA/VA involvement needed for Teacher-supplied art. CD-305 prior Pages receipt and pending DB085/passage production remain a separate CA-owned release lane; do not bundle into this batch. CD previously reported no Supabase access; CA will coordinate production activation separately, do not claim it done from GitHub staging.
