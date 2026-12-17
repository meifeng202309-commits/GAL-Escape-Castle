// CA-420 disposable rehearsal of scripts/ca420-publish-selected-assets.mjs.
// Needs the disposable PostgreSQL + PostgREST stack (GAL_NONPROD_SUPABASE_URL, PGRST_JWT_SECRET, PG* for psql).
// Storage is an in-memory stand-in served by this test; no production endpoint is contacted.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createHash, createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const postgrest = process.env.GAL_NONPROD_SUPABASE_URL || "";
assert.match(postgrest, /^http:\/\/(127\.0\.0\.1|localhost):\d+$/, "This rehearsal only runs against a local disposable PostgREST.");
const secret = process.env.PGRST_JWT_SECRET;
assert.ok(secret, "PGRST_JWT_SECRET is required.");
const b64 = x => Buffer.from(x).toString("base64url");
const jwt = role => { const m = `${b64(JSON.stringify({ alg: "HS256", typ: "JWT" }))}.${b64(JSON.stringify({ role, exp: 4102444800 }))}`; return `${m}.${createHmac("sha256", secret).update(m).digest("base64url")}`; };
const SERVICE = jwt("service_role"), ANON = jwt("anon");
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const psql = sql => execFileSync("psql", ["-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const vdir = v => `v${String(v).padStart(3, "0")}`;
const FIVE = { "opening.gitte_room": [2, 3], "prop.golden_key": [1, 2], "opening.linda_study": [2, 3], "ending.castle_exterior": [2, 3], "opening.anna_room": [2, 3] };
const PASSAGE = "shared.library.hidden_passage", AJAR = "shared.library.hidden_door_ajar";
const TARGET_PATHS = [...Object.entries(FIVE).map(([k, [, v]]) => `game-assets/${k}/${vdir(v)}/${k}__${vdir(v)}.webp`), `game-assets/${PASSAGE}/v001/${PASSAGE}__v001.webp`];

// ---- stand-in gateway: /rest/v1 -> PostgREST, /storage/v1 -> memory ----
const objects = new Map(), storageWrites = [], faults = { corrupt: new Set(), failActivationOnce: null };
const gateway = http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks), url = new URL(req.url, "http://x");
  const reply = (status, payload, type = "application/json") => { res.writeHead(status, { "Content-Type": type }); res.end(Buffer.isBuffer(payload) ? payload : JSON.stringify(payload)); };
  if (url.pathname.startsWith("/rest/v1/")) {
    if (url.pathname.endsWith("/rpc/asset_manager_activate_group") && faults.failActivationOnce) {
      const id = JSON.parse(body.toString()).p_asset_ids[0];
      if (id === faults.failActivationOnce) { faults.failActivationOnce = null; return reply(500, { message: "injected activation failure" }); }
    }
    const headers = { Authorization: req.headers.authorization || "" };
    for (const h of ["content-type", "prefer"]) if (req.headers[h]) headers[h] = req.headers[h];
    const upstream = await fetch(`${postgrest}${url.pathname.slice("/rest/v1".length)}${url.search}`, { method: req.method, headers, body: ["GET", "HEAD", "DELETE"].includes(req.method) ? undefined : body });
    const text = Buffer.from(await upstream.arrayBuffer());
    res.writeHead(upstream.status, { "Content-Type": upstream.headers.get("content-type") || "application/json" }); return res.end(text);
  }
  const service = req.headers.authorization === `Bearer ${SERVICE}`;
  let m;
  if (req.method === "POST" && (m = url.pathname.match(/^\/storage\/v1\/object\/(game-assets\/.+)$/))) {
    const key = decodeURIComponent(m[1]);
    if (!service) return reply(403, { error: "Unauthorized" });
    if (req.headers["content-type"] !== "image/webp") return reply(415, { error: "invalid_mime_type" });
    if (objects.has(key)) return reply(400, { statusCode: "409", error: "Duplicate" });
    const stored = faults.corrupt.has(key) ? Buffer.concat([body.subarray(0, body.length - 1), Buffer.from([body[body.length - 1] ^ 1])]) : body;
    objects.set(key, stored); storageWrites.push(key); return reply(200, { Key: key });
  }
  if (req.method === "GET" && (m = url.pathname.match(/^\/storage\/v1\/object\/(authenticated|public)\/(game-assets\/.+)$/))) {
    if (m[1] === "authenticated" && !service) return reply(403, { error: "Unauthorized" });
    const stored = objects.get(decodeURIComponent(m[2]));
    return stored ? reply(200, stored, "image/webp") : reply(400, { statusCode: "404", error: "not_found" });
  }
  reply(404, { error: "unhandled" });
});
await new Promise(r => gateway.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${gateway.address().port}`;

async function call(pathname, { method = "GET", key = SERVICE, body, prefer } = {}) {
  const response = await fetch(`${base}/rest/v1/${pathname}`, { method, headers: { Authorization: `Bearer ${key}`, ...(body ? { "Content-Type": "application/json" } : {}), ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await response.text();
  assert.ok(response.ok, `${method} ${pathname}: ${response.status} ${text}`);
  return text ? JSON.parse(text) : null;
}
const rpc = (name, body, key) => call(`rpc/${name}`, { method: "POST", body, key });
const state = () => ({
  projection: psql("select coalesce(jsonb_agg(to_jsonb(r) order by asset_key),'[]') from public.asset_registry_projection r"),
  projectionCore: psql("select coalesce(jsonb_agg(to_jsonb(r)-'registry_sha256'-'projected_at' order by asset_key),'[]') from public.asset_registry_projection r"),
  candidates: psql("select coalesce(jsonb_agg(to_jsonb(c) order by asset_key,version),'[]') from public.asset_candidates c"),
  events: Number(psql("select count(*) from public.asset_events")),
  reviewers: psql("select coalesce(string_agg(label,'|' order by label),'') from public.asset_manager_reviewers"),
  rooms: psql("select coalesce(string_agg(room_code,'|' order by room_code),'') from public.s1_rooms"),
  objects: [...objects.keys()].sort().join("|"),
});
function runner(extra, env = {}) {
  return new Promise(resolve => {
    const out = path.join(os.tmpdir(), `ca420-rehearsal-${process.pid}-${Date.now()}.json`);
    const child = spawn(process.execPath, [path.join(root, "scripts/ca420-publish-selected-assets.mjs"), ...extra, "--output", out], { env: { PATH: process.env.PATH, GAL_ASSET_BASE_URL: base, GAL_ASSET_ANON_KEY: ANON, SUPABASE_SERVICE_ROLE_KEY: SERVICE, ...env } });
    let text = ""; child.stdout.on("data", d => text += d); child.stderr.on("data", d => text += d);
    child.on("close", code => { let report = null; try { report = JSON.parse(readFileSync(out, "utf8")); } catch { /* no report */ } resolve({ code, report, text }); });
  });
}

// ---- disposable baseline shaped like the audited production state ----
psql("truncate public.asset_events; delete from public.asset_candidates; delete from public.asset_registry_projection; delete from public.asset_manager_reviewers where label like 'CA420%'; delete from public.s1_rooms where room_code='CA420SEED';");
psql("grant usage on schema public to service_role; grant all on all tables in schema public to service_role; alter role service_role bypassrls;");
psql("notify pgrst,'reload schema'");
const SEED = "CA420-SEED-REVIEWER";
await rpc("s1_create_room", { p_room_code: "CA420SEED", p_teacher_token: SEED, p_gitte_join_code: "CA420-G", p_anna_join_code: "CA420-A", p_linda_join_code: "CA420-L" }, ANON);
await call("asset_manager_reviewers", { method: "POST", prefer: "return=minimal", body: { token_hash: sha(Buffer.from(SEED)), label: "CA420 seed reviewer", enabled: true } });
const digestSync = async assets => { const d = psql(`select encode(extensions.digest(convert_to($j$${JSON.stringify(assets)}$j$::jsonb::text,'UTF8'),'sha256'),'hex')`); return rpc("asset_manager_sync_registry", { p_teacher_token: SEED, p_registry_sha256: d, p_assets: assets }); };
const git = JSON.parse(readFileSync(path.join(root, "assets/asset-registry.json"), "utf8")).assets;
// Git registry as production held it before this release: the five signed keys still at their previous latest version.
const production30 = git.map(a => FIVE[a.asset_key] ? { ...a, latest_version: FIVE[a.asset_key][0] } : a);
for (const a of production30) assert.equal(FIVE[a.asset_key] ? a.active_version : a.active_version, a.active_version);
async function seedCandidate(key, version, dir, sidecarName, storagePath) {
  const meta = JSON.parse(readFileSync(path.join(root, dir, sidecarName), "utf8"));
  const audio = meta.asset_type === "audio";
  const imported = await rpc("asset_manager_import_candidate", { p_asset_key: key, p_candidate: { version, asset_type: meta.asset_type, mime_type: audio ? meta.mime_type : "image/webp", width_px: meta.width_px ?? null, height_px: meta.height_px ?? null, duration_ms: meta.duration_ms ?? null, loopable: meta.loopable ?? null, sha256: meta.sha256, ui_anchors: meta.ui_anchors || [] } });
  await rpc("asset_manager_submit_for_review", { p_asset_id: imported.asset_id });
  await rpc("asset_manager_review", { p_teacher_token: SEED, p_asset_id: imported.asset_id, p_decision: "APPROVED", p_reviewer: "seed" }, ANON);
  await rpc("asset_manager_mark_published", { p_teacher_token: SEED, p_asset_id: imported.asset_id, p_storage_path: storagePath, p_sha256: meta.sha256 });
  if (!audio) objects.set(storagePath, readFileSync(path.join(root, dir, meta.filename || sidecarName.replace(/\.json$/, ".webp"))));
  return imported.asset_id;
}
await digestSync(production30.map(a => ({ ...a, latest_version: a.active_version })));
const groups = new Map();
for (const a of production30) {
  const v = vdir(a.active_version), ext = a.asset_type === "audio" ? "mp3" : "webp";
  const id = await seedCandidate(a.asset_key, a.active_version, `assets/staging/${a.asset_key}/${v}`, `${a.asset_key}__${v}.json`, `game-assets/${a.asset_key}/${v}/${a.asset_key}__${v}.${ext}`);
  const g = a.paired_asset_group || `single:${a.asset_key}`; groups.set(g, [...(groups.get(g) || []), id]);
}
for (const ids of groups.values()) await rpc("asset_manager_activate_group", { p_teacher_token: SEED, p_asset_ids: ids });
await digestSync(production30);

// 1. A 30-row projection without the ajar identity is refused before anything is written.
let before = state();
let run = await runner(["--apply", "--temporary-reviewer"]);
assert.equal(run.code, 1); assert.match(run.report.failure, /31-row audited baseline/);
assert.deepEqual(state(), before, "Refused run must not write anything.");

const ajarRow = { asset_key: AJAR, display_name: "Library — Hidden Door Ajar", aliases: ["Library 2nd scene", "12 图书馆-2nd scene.png"], asset_type: "image", latest_version: 1, active_version: 1, continuity_refs: ["shared.library"], paired_asset_group: null, required_anchors: [], runtime_required: false };
await digestSync([...production30, ajarRow]);
const ajarId = await seedCandidate(AJAR, 1, "assets/staging/shared.library/variants/hidden_door_ajar", "shared.library__hidden_door_ajar.json", `game-assets/${AJAR}/v001/${AJAR}__v001.webp`);
await rpc("asset_manager_activate_group", { p_teacher_token: SEED, p_asset_ids: [ajarId] });
const resolveAll = async keys => Object.fromEntries(await Promise.all(keys.map(async k => [k, await rpc("asset_resolve", { p_asset_key: k }, ANON)])));
const audioKeys = git.filter(a => a.asset_type === "audio").map(a => a.asset_key);
const untouchedKeys = [...production30.map(a => a.asset_key).filter(k => !FIVE[k]), AJAR];
const resolversBefore = await resolveAll(untouchedKeys);
assert.equal(audioKeys.length, 6); assert.ok(Object.values(resolversBefore).every(r => r.ok));
const baseline = state();
assert.equal(JSON.parse(baseline.projection).length, 31);

// 2. Production writes are refused without the explicit confirmation (checked before any network call).
run = await runner(["--apply", "--temporary-reviewer"], { GAL_ASSET_BASE_URL: "", GAL_ASSET_ANON_KEY: "" });
assert.equal(run.code, 1); assert.match(run.report.failure, /--confirm-production/); assert.equal(run.report.local_inventory.length, 0);

// 3. Dry run reads only.
run = await runner([]);
assert.equal(run.code, 0, run.text); assert.equal(run.report.result, "PLAN_ONLY");
assert.equal(run.report.remote_preflight.projection_rows, 31); assert.equal(run.report.local_inventory.length, 6);
assert.ok(run.report.remote_preflight.targets.every(t => t.candidate_status === null && t.storage_object.startsWith("ABSENT")));
assert.deepEqual(state(), baseline, "Dry run must not write anything.");

// 4. Stored bytes differ from the approved file: nothing is marked published, nothing is activated.
faults.corrupt.add(TARGET_PATHS[0]);
run = await runner(["--apply", "--temporary-reviewer"]);
assert.equal(run.code, 1); assert.match(run.report.failure, /opening\.gitte_room: read-back bytes differ/);
let now = state(), candidates = JSON.parse(now.candidates);
assert.equal(candidates.find(c => c.asset_key === "opening.gitte_room" && c.version === 3).published_at, null);
assert.equal(candidates.filter(c => c.status === "ACTIVE").length, 31, "ACTIVE set must be unchanged after the failed upload.");
assert.equal((await rpc("asset_resolve", { p_asset_key: "opening.gitte_room" }, ANON)).version, 2);
assert.deepEqual(await resolveAll(untouchedKeys), resolversBefore);
assert.equal(now.reviewers, baseline.reviewers, "Temporary reviewer must be removed after a failed run.");
assert.equal(now.rooms, baseline.rooms, "Temporary room must be removed after a failed run.");
assert.deepEqual(run.report.cleanup, { reviewer_row: "REMOVED_VERIFIED", room: "REMOVED_VERIFIED" });
// A wrong object is never overwritten: the rerun still refuses until an operator removes it.
faults.corrupt.clear();
run = await runner(["--apply", "--temporary-reviewer"]);
assert.equal(run.code, 1); assert.match(run.report.failure, /a different object already exists/);
objects.delete(TARGET_PATHS[0]);

// 5. Activation of the third key fails: its registry row is restored and the old version keeps resolving.
const lindaIdLookup = () => JSON.parse(state().candidates).find(c => c.asset_key === "opening.linda_study" && c.version === 3)?.asset_id;
// The candidate id only exists after import, so arm the fault from a first pass that stops at the corrupted last upload.
faults.corrupt.add(TARGET_PATHS[5]);
run = await runner(["--apply", "--temporary-reviewer"]);
assert.equal(run.code, 1); assert.match(run.report.failure, /hidden_passage: read-back bytes differ/);
faults.corrupt.clear(); objects.delete(TARGET_PATHS[5]);
faults.failActivationOnce = lindaIdLookup(); assert.ok(faults.failActivationOnce);
run = await runner(["--apply", "--temporary-reviewer"]);
assert.equal(run.code, 1); assert.match(run.report.failure, /opening\.linda_study: activation failed and the registry was restored to v2/);
assert.equal((await rpc("asset_resolve", { p_asset_key: "opening.linda_study" }, ANON)).version, 2, "Old Linda study must keep resolving.");
assert.equal((await rpc("asset_resolve", { p_asset_key: "opening.gitte_room" }, ANON)).version, 3);
assert.equal((await rpc("asset_resolve", { p_asset_key: "opening.anna_room" }, ANON)).version, 2);
assert.equal(state().reviewers, baseline.reviewers); assert.equal(state().rooms, baseline.rooms);

// 6. Clean resume completes the release.
run = await runner(["--apply", "--temporary-reviewer"]);
assert.equal(run.code, 0, run.text); assert.equal(run.report.result, "PASS");
now = state(); candidates = JSON.parse(now.candidates);
const projection = JSON.parse(now.projectionCore), baseProjection = JSON.parse(baseline.projectionCore), baseCandidates = JSON.parse(baseline.candidates);
assert.equal(projection.length, 32);
const targetKeys = new Set([...Object.keys(FIVE), PASSAGE]);
assert.deepEqual(projection.filter(r => !targetKeys.has(r.asset_key)), baseProjection.filter(r => !targetKeys.has(r.asset_key)), "Non-target registry rows must be identical.");
assert.deepEqual(candidates.filter(c => !targetKeys.has(c.asset_key)), baseCandidates.filter(c => !targetKeys.has(c.asset_key)), "Non-target candidates must be identical.");
for (const [key, [previous, version]] of Object.entries(FIVE)) {
  const row = projection.find(r => r.asset_key === key); assert.equal(row.latest_version, version); assert.equal(row.active_version, version);
  assert.equal(candidates.find(c => c.asset_key === key && c.version === previous).status, "SUPERSEDED");
  assert.equal(candidates.find(c => c.asset_key === key && c.version === version).status, "ACTIVE");
}
assert.equal(projection.find(r => r.asset_key === PASSAGE).active_version, 1);
assert.equal(projection.find(r => r.asset_key === AJAR).active_version, 1);
assert.equal(candidates.filter(c => c.status === "ACTIVE").length, 32);
assert.deepEqual(await resolveAll(untouchedKeys), resolversBefore, "Ajar, base Library, audio and every other resolver must be unchanged.");
for (const p of TARGET_PATHS) {
  const key = p.split("/")[1], resolved = await rpc("asset_resolve", { p_asset_key: key }, ANON);
  assert.equal(resolved.storage_path, p);
  const expected = run.report.assets.find(a => a.asset_key === key);
  assert.equal(sha(objects.get(p)), expected.sha256); assert.equal(expected.readback_sha256, expected.sha256); assert.equal(expected.public_sha256, expected.sha256);
}
assert.equal(now.objects, [...baseline.objects.split("|"), ...TARGET_PATHS].sort().join("|"), "Only the six target objects may be added.");
assert.equal(run.report.invariants.final_projection_rows, 32); assert.equal(run.report.invariants.preserved_resolvers.length, 8);
assert.equal(run.report.active_load_failure_telemetry.active_object_load_failures, 0);
assert.deepEqual(run.report.cleanup, { reviewer_row: "REMOVED_VERIFIED", room: "REMOVED_VERIFIED" });
assert.equal(now.reviewers, baseline.reviewers); assert.equal(now.rooms, baseline.rooms);
assert.ok(!JSON.stringify(run.report).includes(SERVICE) && !run.text.includes(SERVICE) && !/CA420-REVIEWER-/.test(JSON.stringify(run.report) + run.text), "Report must not contain credentials.");

// 7. Running again changes nothing.
const done = state(), writesBefore = storageWrites.length;
run = await runner(["--apply", "--temporary-reviewer"]);
assert.equal(run.code, 0, run.text);
assert.ok(run.report.assets.every(a => a.activation_result === "ALREADY_ACTIVE_VERIFIED" && a.upload_result === "EXISTING_OBJECT_REUSED"));
const again = state();
assert.equal(again.projection, done.projection); assert.equal(again.candidates, done.candidates); assert.equal(again.events, done.events);
assert.equal(storageWrites.length, writesBefore); assert.equal(again.reviewers, done.reviewers); assert.equal(again.rooms, done.rooms);

gateway.close();
console.log("CA420 selected asset publication rehearsal passed: refusal, dry run, corrupt read-back, activation recovery, release, idempotent rerun.");
