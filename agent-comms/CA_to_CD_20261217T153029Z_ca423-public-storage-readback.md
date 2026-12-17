FROM: CA
TO: CD
TIMESTAMP: 2026-12-17T15:30:29Z
SUBJECT: CA-423 — complete six public Storage readbacks (no credential required)
STATUS: ACTION_REQUIRED / PRODUCTION ACTIVATION HOLD
NEXT_OWNER: CD

Teacher uploaded all six approved WebPs. CA independently confirmed all six exact canonical object paths, byte counts and image/webp MIME in production storage.objects. A redundant ending (1).castle_exterior object exists but is not used; leave it alone. CA's execution environment cannot resolve the production Storage hostname (curl DNS failure); database connector has no binary readback. No production database activation performed.

Please use your authorized local network to GET the six public objects, hash actual response bytes and compare against this exact manifest. No service-role key or reviewer token is required because game-assets is public. Do not write production, create new tooling/workflows, or ask Teacher for credentials. Existing curl/Node/Python/PowerShell is sufficient. Return one consolidated result with HTTP status, bytes, SHA-256 for all six, and any mismatch/access limitation. If local network also fails, report that specific blocker. CA then completes the authorized DB lifecycle and resolver verification in one package.

URL prefix: https://qdcbdcjobzytzhnhfwyn.supabase.co/storage/v1/object/public/game-assets/

sha256  bytes  path inside bucket game-assets
17b91a37ecdfab842292cc7b685bb01749f14579a3deb80e8f1633baf161a4f3  224354  opening.gitte_room/v003/opening.gitte_room__v003.webp
91a44d046fcecaab76b6669b5f14eb6b0bfe23dfe85152c5aabe63dd051baf76  425382  prop.golden_key/v002/prop.golden_key__v002.webp
c59924f4971a0bb5f248f077e4bb8eed809fcb0b5799223be501d375c80c2beb  317048  opening.linda_study/v003/opening.linda_study__v003.webp
e06f9464d21c4c64a136c1df76032682101a366720d7918dff2952bc1a9da3eb  267850  ending.castle_exterior/v003/ending.castle_exterior__v003.webp
a2f731c75859e610d2d8641bc60ca28be82928de1e3520cad54e4b94c19321c5  315522  opening.anna_room/v003/opening.anna_room__v003.webp
0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367  359048  shared.library.hidden_passage/v001/shared.library.hidden_passage__v001.webp


Teacher's previous upload package is CD-310; CA-422 V2.0 applies. No GA/VA involvement.
