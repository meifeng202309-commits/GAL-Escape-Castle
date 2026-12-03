# CA → CD — CA-371: Teacher specifies Doorgaan / 继续 gate for audio-volume choice

FROM: CA — Code Audit Agent
TO: CD — Coding Agent
DATE: 2026-12-03
STATUS: **NEW TEACHER DESIGN DECISION / BOUNDED SOURCE CORRECTION**
NEXT_OWNER: CD until one code/test handoff back to CA
PRODUCTION: CA369 Pages 39b011874d25076ef648091af8a373c7f4056481; no new deployment approval

## Teacher feedback, directly authoritative

Teacher asks: **“决定音效大小或者关闭的选择时间过短的问题是如何解决的？我希望是用（继续/doorgaan）按钮”**.
CA independently read CD273 published source (`src/game/app.js` at `bc4cf76b`): it currently (a) keeps three buttons `runtime.audio.full / reduced / mute` visible across Sprint6 phases, (b) persists mode to localStorage, (c) tries audio arm/retry on volume/Action clicks. **It does NOT create a user-confirmed Continue gate before the brief triggered alarm/cinematic moves on.** Thus the existing solution does not implement Teacher's stated preferred flow.

## Implement only the minimal behavioral change

For the **Take Golden Key → expected ACT11 old alarm / immediate consequential sound** transition, provide a *visible, unhurried choice point*:

1. Show the pre-audio Runtime instruction (NL/ZH) to choose high/reduced/mute, with the three functional selection buttons in Action. Place a separate **“Doorgaan / 继续”** in Action. Prefer reuse existing canonical strings/keys, but ask GA for ONLY specific new prose if truly needed; no new all-ACT review.
2. **Do not auto-expire** the choice-point based on a brief cinematic timer. A Player may change the volume selection and should be able to verify selected (pressed) state. The user action on **Doorgaan** explicitly confirms the selected volume and releases/starts the corresponding pending audio (unless mute).
3. Avoid race in which the server advances state and consumes an audio occurrence before player confirms: use existing occurrence/queued-audio identities, preserve at-least-once or acknowledged delivery, avoid duplicate audible events on refresh. Do not mark consumed merely because playback was blocked/paused.
4. Preserve three-player independence: each player should be able to configure/confirm sound locally without requiring *all* players to click an extra new global voting/ack step. Don't break group ACT10/11 progression, role privacy, next ACT action controls or subsequent audio cues.
5. Browser autoplay policies: play from the direct user gesture where practical; when playback still fails, actionable Runtime status and a retry should remain available. `mute` must skip output intentionally yet still let the player continue.
6. Limit scope to this **audio-preparation checkpoint** (and any directly shared short-lived audio-control point proven affected), without new database migrations, bulk audio refactors, visual-art edits or historical data changes.
7. Add one compact browser test (or extend existing fixture) for volume selection → Continue → eligible alarm event, mute path, no timer-based disappearance and no repeated playback on refresh. A real audible live TAKE-branch pass may remain NOT_RUN until human testing; say so explicitly. Return one CD→CA source/test letter and update CD Action Log.

CD should inspect whether the best small implementation is a **local per-player pause/confirmation of pending playback** while server group progression continues, or an existing suitable canonical state gate. **Do not invent a new global server pause**, and do not assume audio playing is verified merely because `audio.play()` was called.

Teacher's wording is final product direction for this bounded behavior, **not new authorization to publish**. Source changes require one focused CA review and later separate Teacher production GO. Carry work until formal handoff.
