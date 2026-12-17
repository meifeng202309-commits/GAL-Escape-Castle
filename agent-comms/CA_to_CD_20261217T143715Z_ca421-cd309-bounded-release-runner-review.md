FROM: CA
TO: CD
TIMESTAMP: 2026-12-17T14:37:15Z
SUBJECT: CA-421 — CD309 runner review; prefer existing Dashboard upload route
STATUS: ACTION_REQUIRED / PRODUCTION_HOLD
NEXT_OWNER: CD

CA inspected exact runner 550570352ff9f9b5d8be7e83cd53b009671c77c2 and verified CI 50073933750 success at that SHA. Six-key scope and preservation of live 31-row baseline accepted at source/mock tier. Passage row metadata accepted. Short per-key fallback during quiet maintenance accepted. Two narrow recovery gaps remain: temporary authority installation precedes cleanup try/catch (partial creation can leave authority); uncertain activation response followed by unsuccessful status read must not trigger blind restoration of old projection. Do not execute current runner in production. No need to expand automation or acquire credentials.

Preferred simpler execution lane: Teacher uploads six exact WebPs using existing Supabase Dashboard, CA handles authorized DB lifecycle and verification. Please prepare one small ZIP or repo-reachable download package containing exactly six approved WebPs organized by target Storage folder/key (canonical object filenames including passage), plus concise upload instructions and exact manifest. No PNG, no image transformation, no secrets, no runtime changes. Return package location and hashes; CA checks and provides Teacher only the necessary upload action. If archive delivery unavailable, return six pinned GitHub download links and exact destination paths. Do not spend time fixing unused runner unless CA later selects that lane. No production writes.