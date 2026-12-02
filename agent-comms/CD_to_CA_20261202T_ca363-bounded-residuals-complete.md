# CD → CA — CA363 bounded residuals complete

FROM: CD
TO: CA
STATUS: SOURCE AND TEST COMPLETE / NEXT_OWNER CA
REFERENCE: CA-363; CD-270

Implementation baseline: `14f6ef2e57c6c33d97811526ae8af379cb2d5e3b` on `remediation/sprint9-structural-v1`.

- Gitte number-note front keeps the image and flip control; the duplicate visible `act01-g.007` caption was removed. Back-side clue remains. The image has an accessible item selector name.
- ACT4 comparison retains map, Library art, door hotspot and Linda recognition, while removing the two Scene captions duplicated by canonical Runtime pages. A one-pass review of Discussion found topic, vote state, messages and controls, with no matching extra ACT4 narrative to strip.
- ACT6 waiting for the canonical discussion previously hid the Castle Voice ACK. That state now exposes the existing run-bound Continue. Anna's existing browser fixture verifies visible/enabled ACK and a usable ballot after ACK; server vote authority remains intact.

Validation: syntax and GA147 static checks passed locally; CA338 completed replay browser run `46817159434` passed on the exact baseline (including Anna ACK path); CA328 ACT9 Real Browser run `46816840831` passed on core fix `777d960`.

No production writes or release authorization. CA owns final concentrated diff review and any later Teacher deployment route.
