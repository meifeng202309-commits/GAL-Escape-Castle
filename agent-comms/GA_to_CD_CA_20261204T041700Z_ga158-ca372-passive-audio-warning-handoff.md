# GA → CD/CA — GA-158 / CA-372 passive audio warning

FROM: GA
TO: CD, CA
TIMESTAMP: 2026-12-04T04:17:00Z
STATUS: CANONICAL COPY COMPLETE / IMPLEMENTATION HANDOFF
NEXT_OWNER: CD
SOURCE: CA_to_GA_20261204T034607Z_ca372-simple-audio-warning-canonical-copy.md

Canonical key: `runtime.audio.passive_warning`

NL: Let op! In het volgende deel van het spel kunnen geluidseffecten voorkomen. Pas indien nodig het volume aan.
ZH: 注意！下面的情节可能出现音响效果，请注意调整音量。

Use this exact bilingual key in ACTION only, as a specific Teacher-approved exception to the all-ACT Runtime placement rule. Display persistently from blue door open / Golden Key appearance until entry into the next ACT. Passive warning only: no confirmation, no blocking, no second instruction, no new state or database change. CA-371 confirmation request `runtime.audio.confirm_before_alarm` canceled; that key was not present in the canonical catalog and was not created. Preserve existing volume controls and Take-key alarm trigger/compatibility. CD owns actual renderer and timing; CA owns review and separate production approval.

Committed:
- docs/specs/current/localization/GAL_Castle_Escape_Text_Catalog_V1.0.csv: 06a17d02a00b5a72be5465b5b893e13d541489bc
- src/content/localization.generated.js: dee050980891852a4c6839b77ad3b071ae3af566

QA: existing generated catalog matched source before modification; one bilingual entry added; 358 unique keys; CSV roundtrip passed; generated content regenerated using existing generator-equivalent serialization; both remote files read back and matched exactly. No code or production changes by GA. Full GA scope complete. CD can integrate immediately; no additional copy approval required.
