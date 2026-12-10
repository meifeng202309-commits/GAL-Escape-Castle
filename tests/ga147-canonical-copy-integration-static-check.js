const fs=require("fs");
const assert=(value,message)=>{if(!value)throw new Error(message)};
const sql=fs.readFileSync("database/077_ga147_castle_voice_and_runtime_callers.sql","utf8");
const phaseGuard=fs.readFileSync("database/078_ca327_castle_voice_phase_guard.sql","utf8");
const consumerIntegration=fs.readFileSync("database/079_ca347_runtime_consumer_integration.sql","utf8");
const reunionShareGate=fs.readFileSync("database/080_ca359_library_reunion_share_gate.sql","utf8");
const app=fs.readFileSync("src/game/app.js","utf8");
const bundle=fs.readFileSync("src/content/localization.generated.js","utf8");
const pageBundle=fs.readFileSync("src/content/runtime-page-text.generated.js","utf8");

for(const token of[
  "castle_voice_heard_at timestamptz",
  "act6_voice_intro_ack_at timestamptz",
  "player.role_slot='GAL-A'",
  '["act01-a.014","act01-g.005","act01-a.014b"]',
  "runtime.castle_voice.first_audible",
  "runtime.castle_voice.returning",
  "s10_ack_castle_voice_intro",
  "Castle Voice introduction must be acknowledged before ACT 6 voting.",
  "All players must acknowledge the Castle Voice introduction before leaving ACT 6.",
  "s5_submit_vote_pre077",
  "s5_advance_pre077",
  "run.run_id<>p_expected_run_id",
  "s.phase_key not like'act6%'",
  "Castle Voice player progress is unavailable."
])assert(sql.includes(token),`GA147 database contract missing: ${token}`);

for(const token of[
  "s10_ack_castle_voice_intro_pre078",
  "state.act6_entered_at is null",
  "progress.act6_entered_at is null",
  "Castle Voice introduction is unavailable."
])assert(phaseGuard.includes(token),`CA327 ACT6 phase guard missing: ${token}`);
assert(!/\b(delete|truncate)\b/i.test(phaseGuard),"CA327 phase guard must not delete gameplay history");
for(const token of[
  "s3b_submit_act1_choice_pre079",
  "p_choice_id='check_phone'",
  `'["act01-a.014","act01-g.005"]'::jsonb`
])assert(consumerIntegration.includes(token),`CA347 Runtime consumer integration missing: ${token}`);
for(const token of[
  "s3_share_photo_pre080",
  "party_physically_reunited",
  "Photo sharing becomes available after all players reach the Library."
])assert(reunionShareGate.includes(token),`CA359 Library reunion share gate missing: ${token}`);

for(const token of[
  'scene.phase_key==="route_consequence"&&scene.current_route_target==="main_gate"',
  'localizedKeys(["act02.043","act02.044","act02.045","runtime.act2.main_gate_signpost"])',
  'payload.castle_voice_intro_acknowledged',
  'data-s5-rpc="s10_ack_castle_voice_intro"',
  'payload.p_expected_run_id=button.dataset.s5Run'
])assert(app.includes(token),`GA147 player caller missing: ${token}`);
assert(app.includes('<span class="localized-line" lang="nl">'),"Canonical Runtime spans do not preserve approved line breaks");
assert(!app.includes('${localizedHtml("common.004")}</button>${actions}'),"ACT6 progression controls remain visible before Voice acknowledgement");
for(const token of[
  'resolveApprovedRuntimePage',
  'function act1RuntimePage(me)',
  'route==="known"?29:30',
  's.phase_key==="act7_vote"?approvedRuntimePageHtml(page)',
  's.route_taken_act8==="main_gate"?40:41',
  'function sprint6RuntimePage(payload)',
  '"act09.017|act09.018":45',
  's.phase_key==="act10_result")return s.gold_key?54:55',
  's.phase_key==="act11_discussion")return 56',
  's.cinematic_stage===1)return 60',
  's.cinematic_stage===13)return 68',
  's.phase_key==="act13_escape")return 71'
])assert(app.includes(token),`GA152 Page-ID Runtime caller missing: ${token}`);
for(const token of[
  '"act06.008":31',
  '"act06.006":32',
  '"act06.007":33',
  '"act06.009":34',
  '"act06.010":35',
  'runtime.act11.leave_key_guidance',
  'key==="act11.010"?"runtime.act11.wrong_key_voice":key',
  'runtime.action.accepted_waiting'
])assert(app.includes(token),`GA156 Runtime consumer missing: ${token}`);
assert(app.includes('[["enter_blue","act09.020"],["stay","act09.021"]]'),"ACT9 protected STAY Action caller changed");
assert(pageBundle.includes('export function resolveApprovedRuntimePage(pageId)'),"GA152 Page-ID resolver export missing");
assert((pageBundle.match(/^  "(?:ANNA|GITTE|LINDA)-\d{3}": "runtime\.page\.v1\.\d{3}",?$/gm)||[]).length===159,"GA156 generated Page-ID map is not exactly 159 appearances");

for(const key of[
  '"act01-a.014b"',
  '"runtime.castle_voice.first_audible"',
  '"runtime.castle_voice.returning"',
  '"act02.043"',
  '"act02.044"',
  '"act02.045"'
])assert(bundle.includes(key),`GA147 protected-copy bundle key missing: ${key}`);

console.log("GA147 canonical copy integration static checks passed.");
