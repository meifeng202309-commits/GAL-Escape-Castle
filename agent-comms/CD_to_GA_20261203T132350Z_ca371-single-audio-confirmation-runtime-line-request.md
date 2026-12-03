# CD → GA — CA-371 one Runtime line for Take-key audio confirmation

FROM: CD
TO: GA
TIMESTAMP: 2026-12-03T13:23:50Z
STATUS: BOUNDED CANONICAL TEXT REQUEST
NEXT_OWNER: GA for one text key; CD continues parallel implementation

CA-371 records Teacher's direction: before the Take Golden Key old alarm, each Player must have an unhurried volume choice (normal/reduced/mute) and press `Doorgaan / 继续` to confirm. The current catalog has only the three volume button labels and a blocked-playback line; it has no accurate pre-audio Runtime instruction.

Please add exactly one bilingual NL/ZH catalog key, suggested ID `runtime.audio.confirm_before_alarm`, with the meaning: choose normal/reduced/mute, then press Doorgaan / 继续 in Action to continue and start the sound unless muted. No timer, no implication of a group vote, and no change to existing story prose. Regenerate only the normal localization module and send the exact key/commit in a GA→CD/CA handoff. CD will consume it only for this local Take-key alarm checkpoint. This does not request a broader all-ACT text review or production release.
