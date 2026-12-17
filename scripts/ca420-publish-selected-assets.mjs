// CA-420 selected-scope asset publication runner.
//
// Publishes and activates exactly six Teacher-approved image candidates through the existing
// Asset Manager lifecycle. Dry run is the default; nothing is written without --apply.
//
//   node scripts/ca420-publish-selected-assets.mjs                      local inventory (+ read-only remote preflight
//                                                                        when SUPABASE_SERVICE_ROLE_KEY is set)
//   node scripts/ca420-publish-selected-assets.mjs --apply --temporary-reviewer \
//        --confirm-production qdcbdcjobzytzhnhfwyn --output <report.json>
//
// Environment (names only; never commit values):
//   SUPABASE_SERVICE_ROLE_KEY       required for the remote preflight and for --apply
//   ASSET_MANAGER_REVIEWER_TOKEN    optional; an existing token that is both an enabled Asset Manager reviewer and a
//                                   room teacher token. Omit it and pass --temporary-reviewer to let the runner create
//                                   and remove its own reviewer row and disposable room.
//   GAL_ASSET_BASE_URL / GAL_ASSET_ANON_KEY   rehearsal only: point the runner at a disposable stack.
//
// The registry projection is always derived from the rows that are live at the target, never from the 30-row Git
// registry, so production-only identities such as shared.library.hidden_door_ajar are preserved.
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SUPABASE_KEY, SUPABASE_URL } from "../src/supabase/config.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PRODUCTION_REF = "qdcbdcjobzytzhnhfwyn";
const BASELINE_ROWS = 31, FINAL_ROWS = 32, BASELINE_IMAGES = 25, AUDIO_ROWS = 6;
const PASSAGE_KEY = "shared.library.hidden_passage", AJAR_KEY = "shared.library.hidden_door_ajar", LIBRARY_KEY = "shared.library";
const AJAR_SHA = "44592196fbc7462b9d00345262b44e7316cde88334ec29af0c6d906a828e419a";
const PROJECTION_FIELDS = ["asset_key", "display_name", "aliases", "asset_type", "latest_version", "active_version", "continuity_refs", "paired_asset_group", "required_anchors", "runtime_required"];
const CANDIDATE_FIELDS = "asset_id,asset_key,version,asset_type,status,sha256,storage_path,published_at,approved_by,approved_at,width_px,height_px,mime_type,duration_ms,loopable,ui_anchors,required_anchors,paired_asset_group";

// The only six candidates this runner may touch. previous = the version that must be ACTIVE before the run.
const TARGETS = [
  { key: "opening.gitte_room", version: 3, previous: 2, dir: "assets/staging/opening.gitte_room/v003", sidecar: "opening.gitte_room__v003.json", width: 2048, height: 1151, bytes: 224354, sha256: "17b91a37ecdfab842292cc7b685bb01749f14579a3deb80e8f1633baf161a4f3" },
  { key: "prop.golden_key", version: 2, previous: 1, dir: "assets/staging/prop.golden_key/v002", sidecar: "prop.golden_key__v002.json", width: 2048, height: 1542, bytes: 425382, sha256: "91a44d046fcecaab76b6669b5f14eb6b0bfe23dfe85152c5aabe63dd051baf76" },
  { key: "opening.linda_study", version: 3, previous: 2, dir: "assets/staging/opening.linda_study/v003", sidecar: "opening.linda_study__v003.json", width: 1932, height: 1280, bytes: 317048, sha256: "c59924f4971a0bb5f248f077e4bb8eed809fcb0b5799223be501d375c80c2beb" },
  { key: "ending.castle_exterior", version: 3, previous: 2, dir: "assets/staging/ending.castle_exterior/v003", sidecar: "ending.castle_exterior__v003.json", width: 2048, height: 1152, bytes: 267850, sha256: "e06f9464d21c4c64a136c1df76032682101a366720d7918dff2952bc1a9da3eb" },
  { key: "opening.anna_room", version: 3, previous: 2, dir: "assets/staging/opening.anna_room/v003", sidecar: "opening.anna_room__v003.json", width: 2048, height: 1152, bytes: 315522, sha256: "a2f731c75859e610d2d8641bc60ca28be82928de1e3520cad54e4b94c19321c5" },
  { key: PASSAGE_KEY, version: 1, previous: null, supplemental: true, dir: "assets/staging/shared.library/variants/hidden_passage", sidecar: "shared.library__hidden_passage.json", width: 1672, height: 941, bytes: 359048, sha256: "0c798a07173777a2810912bcd63d63c43f749529208576541b30953a1f5a2367" },
];
const PASSAGE_ROW = { asset_key: PASSAGE_KEY, display_name: "Library — Hidden Passage Behind the Door", aliases: ["channel behind the hidden door.png"], asset_type: "image", latest_version: 1, active_version: null, continuity_refs: [LIBRARY_KEY], paired_asset_group: null, required_anchors: [], runtime_required: false };
const TARGET_KEYS = new Set(TARGETS.map(t => t.key));

const args = process.argv.slice(2);
const flag = name => args.includes(name);
const option = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const apply = flag("--apply"), temporaryReviewer = flag("--temporary-reviewer");
const baseUrl = (process.env.GAL_ASSET_BASE_URL || SUPABASE_URL).replace(/\/$/, "");
const anonKey = process.env.GAL_ASSET_ANON_KEY || SUPABASE_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const isProduction = baseUrl.includes(PRODUCTION_REF);
const outputPath = option("--output") ? path.resolve(option("--output")) : null;
const startedAt = new Date().toISOString();
let reviewerToken = process.env.ASSET_MANAGER_REVIEWER_TOKEN || "";

const report = {
  schema_version: "1.0", runner: "ca420-publish-selected-assets", mode: apply ? "APPLY" : "DRY_RUN",
  target: isProduction ? `production:${PRODUCTION_REF}` : "non-production", started_at: startedAt, result: "RUNNING",
  scope: TARGETS.map(t => `${t.key}@v${t.version}`), local_inventory: [], remote_preflight: null, plan: [], registry_syncs: [],
  assets: [], invariants: {}, reviewer_authority: null, active_load_failure_telemetry: null, cleanup: null,
};

function invariant(condition, message) { if (!condition) throw new Error(message); }
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const vdir = version => `v${String(version).padStart(3, "0")}`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const objectPath = t => `${t.key}/${vdir(t.version)}/${t.key}__${vdir(t.version)}.webp`;
const storagePath = t => `game-assets/${objectPath(t)}`;

// Reproduces PostgreSQL's jsonb::text so the digest matches asset_manager_sync_registry.
function jsonbKeyCompare(a, b) { return Buffer.byteLength(a, "utf8") - Buffer.byteLength(b, "utf8") || Buffer.from(a).compare(Buffer.from(b)); }
function jsonbText(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return `[${value.map(jsonbText).join(", ")}]`;
  if (typeof value === "object") return `{${Object.keys(value).sort(jsonbKeyCompare).map(k => `${JSON.stringify(k)}: ${jsonbText(value[k])}`).join(", ")}}`;
  return JSON.stringify(value);
}

function headers(key, json) { return { apikey: key, Authorization: `Bearer ${key}`, ...(json ? { "Content-Type": "application/json" } : {}) }; }
async function request(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  let body = text;
  try { body = text ? JSON.parse(text) : null; } catch { /* keep text */ }
  if (!response.ok) throw new Error(`${options.method || "GET"} ${url.replace(baseUrl, "")}: ${response.status} ${typeof body === "string" ? body : JSON.stringify(body)}`);
  return body;
}
const rest = (query, options = {}) => request(`${baseUrl}/rest/v1/${query}`, { ...options, headers: { ...headers(serviceKey, Boolean(options.body)), ...(options.headers || {}) } });
const rpc = (name, payload, key = serviceKey) => request(`${baseUrl}/rest/v1/rpc/${name}`, { method: "POST", headers: headers(key, true), body: JSON.stringify(payload) });

async function loadLocal() {
  for (const t of TARGETS) {
    const meta = JSON.parse(await readFile(path.join(root, t.dir, t.sidecar), "utf8"));
    const binary = path.join(root, t.dir, meta.filename);
    const bytes = await readFile(binary);
    invariant(meta.status === "APPROVED" && meta.teacher_review === "APPROVED", `${t.key}: sidecar is not Teacher-approved.`);
    invariant(meta.version === t.version && meta.asset_type === "image", `${t.key}: sidecar version/type mismatch.`);
    invariant((t.supplemental ? meta.runtime_asset_key : meta.asset_key) === t.key, `${t.key}: sidecar runtime identity mismatch.`);
    invariant(meta.sha256 === t.sha256 && sha256(bytes) === t.sha256, `${t.key}: staged WebP SHA-256 mismatch.`);
    invariant(bytes.length === t.bytes && meta.width_px === t.width && meta.height_px === t.height, `${t.key}: staged size or dimensions mismatch.`);
    invariant(bytes.subarray(0, 4).toString("latin1") === "RIFF" && bytes.subarray(8, 12).toString("latin1") === "WEBP", `${t.key}: staged file is not WebP.`);
    t.bytesBuffer = bytes;
    t.candidate = { version: t.version, asset_type: "image", creator: "Teacher-supplied; staged by CD", mime_type: "image/webp", width_px: t.width, height_px: t.height, sha256: t.sha256, ui_anchors: [], revision_note: meta.revision_note || meta.derivation || null, technical_notes: meta.technical_notes || null };
    report.local_inventory.push({ asset_key: t.key, version: t.version, file: path.posix.join(t.dir, meta.filename), bytes: bytes.length, width_px: t.width, height_px: t.height, sha256: t.sha256, target_storage_path: storagePath(t), result: "LOCAL_PASS" });
  }
}

async function snapshot() {
  const projection = await rest(`asset_registry_projection?select=${PROJECTION_FIELDS.join(",")}&order=asset_key.asc`);
  const candidates = await rest(`asset_candidates?select=${CANDIDATE_FIELDS}&order=asset_key.asc,version.asc`);
  return { projection, candidates };
}
const rowOf = (snap, key) => snap.projection.find(r => r.asset_key === key) || null;
const candidateOf = (snap, key, version) => snap.candidates.find(c => c.asset_key === key && c.version === version) || null;
const activeOf = (snap, key) => { const r = rowOf(snap, key); return r && r.active_version != null ? snap.candidates.find(c => c.asset_key === key && c.version === r.active_version && c.status === "ACTIVE") || null : null; };

async function storedObject(t) {
  const response = await fetch(`${baseUrl}/storage/v1/object/authenticated/${storagePath(t)}`, { headers: headers(serviceKey, false) });
  const bytes = Buffer.from(await response.arrayBuffer());
  return response.ok ? { present: true, sha256: sha256(bytes), bytes: bytes.length } : { present: false, http_status: response.status };
}

// Checks the live state is the audited baseline (or a recognisable partial run of this same runner).
async function preflight(snap) {
  const rows = snap.projection, hasPassage = Boolean(rowOf(snap, PASSAGE_KEY));
  invariant(rows.length === (hasPassage ? FINAL_ROWS : BASELINE_ROWS), `Registry projection has ${rows.length} rows; expected the ${BASELINE_ROWS}-row audited baseline (or ${FINAL_ROWS} when resuming).`);
  invariant(rows.filter(r => r.asset_type === "audio").length === AUDIO_ROWS, `Expected ${AUDIO_ROWS} audio identities.`);
  invariant(rows.filter(r => r.asset_type === "image").length === BASELINE_IMAGES + (hasPassage ? 1 : 0), `Expected ${BASELINE_IMAGES} baseline image identities.`);
  const ajar = activeOf(snap, AJAR_KEY);
  invariant(ajar && ajar.version === 1 && ajar.sha256 === AJAR_SHA && ajar.published_at, `${AJAR_KEY} v001 must already be ACTIVE; refusing to run without it.`);
  const library = activeOf(snap, LIBRARY_KEY);
  invariant(library && library.version === 2, `${LIBRARY_KEY} v002 must be ACTIVE.`);
  for (const r of rows.filter(r => r.asset_type === "audio")) invariant(activeOf(snap, r.asset_key), `${r.asset_key}: audio identity has no ACTIVE candidate.`);
  const states = [];
  for (const t of TARGETS) {
    const r = rowOf(snap, t.key), c = candidateOf(snap, t.key, t.version), object = await storedObject(t);
    if (r) {
      invariant(r.asset_type === "image" && r.paired_asset_group == null && same(r.required_anchors, []), `${t.key}: registry row is paired or requires anchors; outside this runner's scope.`);
      const state = `${r.latest_version}/${r.active_version}`;
      const allowed = t.supplemental ? ["1/null", "1/1"] : [`${t.previous}/${t.previous}`, `${t.version}/${t.previous}`, `${t.version}/${t.version}`];
      invariant(allowed.includes(state), `${t.key}: unexpected registry latest/active ${state}.`);
      if (r.active_version === t.previous && t.previous != null) invariant(activeOf(snap, t.key), `${t.key}: previous v${t.previous} is not ACTIVE.`);
      if (r.active_version === t.version) invariant(c && c.published_at && ["APPROVED", "ACTIVE"].includes(c.status), `${t.key}: registry points at v${t.version} but the candidate is not published.`);
    } else invariant(t.supplemental, `${t.key}: registry identity is missing.`);
    if (c) invariant(c.sha256 === t.sha256 && c.width_px === t.width && c.height_px === t.height && ["UPLOADED", "PENDING_REVIEW", "APPROVED", "ACTIVE"].includes(c.status), `${t.key}: an existing v${t.version} candidate conflicts with the approved file.`);
    if (object.present) invariant(object.sha256 === t.sha256, `${t.key}: a different object already exists at ${storagePath(t)}; remove it before publishing.`);
    states.push({ asset_key: t.key, registry: r ? { latest_version: r.latest_version, active_version: r.active_version } : null, candidate_status: c ? c.status : null, candidate_id: c ? c.asset_id : null, storage_object: object.present ? "PRESENT_SHA256_MATCH" : `ABSENT_HTTP_${object.http_status}` });
  }
  return { projection_rows: rows.length, images: rows.filter(r => r.asset_type === "image").length, audio: AUDIO_ROWS, ajar_active_v001: true, library_active_v002: true, targets: states };
}

function projectionWith(snap, activated) {
  const rows = snap.projection.filter(r => !TARGET_KEYS.has(r.asset_key)).map(r => Object.fromEntries(PROJECTION_FIELDS.map(f => [f, r[f]])));
  for (const t of TARGETS) {
    const live = rowOf(snap, t.key);
    const row = live ? Object.fromEntries(PROJECTION_FIELDS.map(f => [f, live[f]])) : { ...PASSAGE_ROW };
    row.latest_version = t.version;
    row.active_version = activated.has(t.key) ? t.version : t.previous;
    rows.push(row);
  }
  return rows.sort((a, b) => a.asset_key < b.asset_key ? -1 : 1);
}

async function sync(assets, label) {
  invariant(assets.length === FINAL_ROWS, `${label}: projection must have ${FINAL_ROWS} rows.`);
  const digest = sha256(Buffer.from(jsonbText(assets), "utf8"));
  const result = await rpc("asset_manager_sync_registry", { p_teacher_token: reviewerToken, p_registry_sha256: digest, p_assets: assets });
  invariant(result?.ok && result.asset_count === FINAL_ROWS && result.registry_sha256 === digest, `${label}: registry sync was not confirmed.`);
  report.registry_syncs.push({ label, asset_count: result.asset_count, registry_sha256: digest, at: new Date().toISOString() });
}

async function installTemporaryAuthority() {
  reviewerToken = `CA420-REVIEWER-${randomUUID()}-${randomUUID()}`;
  const tokenHash = sha256(Buffer.from(reviewerToken, "utf8")), suffix = randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase();
  const authority = { type: "temporary", token_recorded: false, token_hash: tokenHash, room_code: `C420${suffix}`, reviewer_row: "PENDING", room: "PENDING" };
  report.reviewer_authority = authority;
  await rest("asset_manager_reviewers", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ token_hash: tokenHash, label: `CA-420 temporary reviewer ${startedAt}`, enabled: true }) });
  authority.reviewer_row = "CREATED";
  // asset_manager_review / mark_published also require the token to be a room teacher token.
  await rpc("s1_create_room", { p_room_code: authority.room_code, p_teacher_token: reviewerToken, p_gitte_join_code: `G-${suffix}-${randomUUID().slice(0, 8)}`, p_anna_join_code: `A-${suffix}-${randomUUID().slice(0, 8)}`, p_linda_join_code: `L-${suffix}-${randomUUID().slice(0, 8)}` }, anonKey);
  authority.room = "CREATED";
}

async function removeTemporaryAuthority() {
  const authority = report.reviewer_authority, cleanup = { reviewer_row: "NOT_CREATED", room: "NOT_CREATED" };
  report.cleanup = cleanup;
  if (authority.reviewer_row === "CREATED") {
    await rest(`asset_manager_reviewers?token_hash=eq.${authority.token_hash}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    const left = await rest(`asset_manager_reviewers?token_hash=eq.${authority.token_hash}&select=token_hash`);
    cleanup.reviewer_row = left.length === 0 ? "REMOVED_VERIFIED" : "STILL_PRESENT";
  }
  if (authority.room === "CREATED") {
    await rest(`s1_rooms?room_code=eq.${authority.room_code}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    const left = await rest(`s1_rooms?room_code=eq.${authority.room_code}&select=room_code`);
    cleanup.room = left.length === 0 ? "REMOVED_VERIFIED" : "STILL_PRESENT";
  }
  invariant(cleanup.reviewer_row !== "STILL_PRESENT" && cleanup.room !== "STILL_PRESENT", "Temporary reviewer authority could not be removed; remove it manually (see report.reviewer_authority).");
}

// Import -> review -> upload -> authenticated read-back -> mark published. The previous version stays ACTIVE throughout.
async function publish(t, evidence) {
  const imported = await rpc("asset_manager_import_candidate", { p_asset_key: t.key, p_candidate: t.candidate });
  t.assetId = evidence.candidate_id = imported.asset_id;
  let status = imported.status;
  if (status === "UPLOADED") status = (await rpc("asset_manager_submit_for_review", { p_asset_id: t.assetId })).status;
  if (status === "PENDING_REVIEW") status = (await rpc("asset_manager_review", { p_teacher_token: reviewerToken, p_asset_id: t.assetId, p_decision: "APPROVED", p_reviewer: "Teacher approval recorded by CA (CA-414/CA-417); applied by CA-420 runner" }, anonKey)).status;
  invariant(["APPROVED", "ACTIVE"].includes(status), `${t.key}: unexpected candidate status ${status}.`);
  let object = await storedObject(t);
  if (!object.present) {
    const upload = await fetch(`${baseUrl}/storage/v1/object/game-assets/${objectPath(t)}`, { method: "POST", headers: { ...headers(serviceKey, false), "Content-Type": "image/webp", "x-upsert": "false" }, body: t.bytesBuffer });
    const text = await upload.text();
    invariant(upload.ok, `${t.key}: storage upload failed (${upload.status}) ${text}`);
    evidence.upload_result = "UPLOADED";
    object = await storedObject(t);
  } else evidence.upload_result = "EXISTING_OBJECT_REUSED";
  invariant(object.present, `${t.key}: uploaded object cannot be read back.`);
  evidence.readback_sha256 = object.sha256;
  invariant(object.sha256 === t.sha256 && object.bytes === t.bytes, `${t.key}: read-back bytes differ from the approved file (got ${object.sha256}); not marking published.`);
  const row = (await rest(`asset_candidates?asset_id=eq.${t.assetId}&select=status,storage_path,published_at`))[0];
  if (!row.published_at || row.storage_path !== storagePath(t)) {
    invariant(row.status === "APPROVED", `${t.key}: candidate cannot be marked published from ${row.status}.`);
    await rpc("asset_manager_mark_published", { p_teacher_token: reviewerToken, p_asset_id: t.assetId, p_storage_path: storagePath(t), p_sha256: object.sha256 });
    evidence.publish_result = "MARKED_PUBLISHED";
  } else evidence.publish_result = "ALREADY_PUBLISHED_VERIFIED";
  evidence.storage_path = storagePath(t);
}

// One key at a time: point the registry at the new version, activate, and put the registry back if activation fails,
// so a failure never leaves a live key without an ACTIVE version.
async function activate(t, evidence, snap, activated) {
  const row = (await rest(`asset_candidates?asset_id=eq.${t.assetId}&select=status`))[0];
  const live = (await rest(`asset_registry_projection?asset_key=eq.${encodeURIComponent(t.key)}&select=active_version`))[0];
  if (row.status === "ACTIVE" && live.active_version === t.version) { activated.add(t.key); evidence.activation_result = "ALREADY_ACTIVE_VERIFIED"; return; }
  invariant(row.status === "APPROVED", `${t.key}: candidate is ${row.status}, not APPROVED.`);
  activated.add(t.key);
  const began = Date.now();
  await sync(projectionWith(snap, activated), `point ${t.key} at v${t.version}`);
  try {
    const result = await rpc("asset_manager_activate_group", { p_teacher_token: reviewerToken, p_asset_ids: [t.assetId] });
    invariant(result?.ok && result.activated === 1, `${t.key}: activation was not confirmed.`);
  } catch (error) {
    activated.delete(t.key);
    const now = (await rest(`asset_candidates?asset_id=eq.${t.assetId}&select=status`).catch(() => [{}]))[0];
    if (now?.status === "ACTIVE") { activated.add(t.key); evidence.activation_result = "ACTIVATED_RESPONSE_LOST"; return; }
    await sync(projectionWith(snap, activated), `recover ${t.key} to v${t.previous}`);
    evidence.activation_result = "FAILED_REGISTRY_RESTORED";
    throw new Error(`${t.key}: activation failed and the registry was restored to v${t.previous}: ${error.message}`);
  }
  evidence.activation_result = "ACTIVATED";
  evidence.unresolvable_window_ms = Date.now() - began;
}

async function publicObject(storage) {
  const response = await fetch(`${baseUrl}/storage/v1/object/public/${storage}`, { cache: "no-store" });
  const bytes = Buffer.from(await response.arrayBuffer());
  return { status: response.status, content_type: response.headers.get("content-type"), sha256: response.ok ? sha256(bytes) : null };
}

async function verify(before, telemetrySince) {
  const after = await snapshot(), inv = report.invariants;
  inv.final_projection_rows = after.projection.length;
  invariant(after.projection.length === FINAL_ROWS, `Final projection has ${after.projection.length} rows, expected ${FINAL_ROWS}.`);
  const others = snap => snap.projection.filter(r => !TARGET_KEYS.has(r.asset_key));
  invariant(same(others(before), others(after)), "A registry row outside the six targets changed.");
  inv.non_target_registry_rows_unchanged = others(after).length;
  const otherCandidates = snap => snap.candidates.filter(c => !TARGET_KEYS.has(c.asset_key));
  invariant(same(otherCandidates(before), otherCandidates(after)), "A candidate outside the six targets changed.");
  inv.non_target_candidates_unchanged = otherCandidates(after).length;
  for (const t of TARGETS) {
    const evidence = report.assets.find(a => a.asset_key === t.key), r = rowOf(after, t.key);
    invariant(r.latest_version === t.version && r.active_version === t.version, `${t.key}: registry is not at v${t.version}.`);
    for (const c of after.candidates.filter(c => c.asset_key === t.key)) {
      const was = before.candidates.find(b => b.asset_id === c.asset_id);
      if (c.version === t.version) invariant(c.status === "ACTIVE" && c.sha256 === t.sha256 && c.storage_path === storagePath(t) && c.published_at, `${t.key}: v${t.version} candidate is not ACTIVE and published.`);
      else {
        invariant(was && same({ ...was, status: null }, { ...c, status: null }), `${t.key}: an older candidate was altered.`);
        invariant(c.status === (was.status === "ACTIVE" ? "SUPERSEDED" : was.status), `${t.key}: older v${c.version} has unexpected status ${c.status}.`);
      }
    }
    const resolved = await rpc("asset_resolve", { p_asset_key: t.key }, anonKey);
    invariant(resolved?.ok && resolved.version === t.version && resolved.storage_path === storagePath(t) && resolved.width_px === t.width && resolved.height_px === t.height, `${t.key}: resolver does not return the target version.`);
    const pub = await publicObject(resolved.storage_path);
    invariant(pub.status === 200 && pub.sha256 === t.sha256, `${t.key}: public object check failed (HTTP ${pub.status}, sha ${pub.sha256}).`);
    Object.assign(evidence, { active_version: resolved.version, resolver_result: "PASS", public_http_status: pub.status, public_content_type: pub.content_type, public_sha256: pub.sha256 });
  }
  inv.preserved_resolvers = [];
  for (const r of others(after).filter(r => r.asset_type === "audio" || [AJAR_KEY, LIBRARY_KEY].includes(r.asset_key))) {
    const was = activeOf(before, r.asset_key), resolved = await rpc("asset_resolve", { p_asset_key: r.asset_key }, anonKey);
    invariant(was && resolved?.ok && resolved.version === was.version && resolved.storage_path === was.storage_path, `${r.asset_key}: resolver changed.`);
    const entry = { asset_key: r.asset_key, version: resolved.version, storage_path: resolved.storage_path, resolver_result: "UNCHANGED" };
    if (r.asset_type === "image") {
      const pub = await publicObject(resolved.storage_path);
      invariant(pub.status === 200 && pub.sha256 === was.sha256, `${r.asset_key}: public object no longer matches (HTTP ${pub.status}).`);
      entry.public_sha256 = pub.sha256;
    }
    inv.preserved_resolvers.push(entry);
  }
  invariant(inv.preserved_resolvers.length === AUDIO_ROWS + 2, "Preserved resolver set is incomplete.");
  const active = after.candidates.filter(c => c.status === "ACTIVE").map(c => `${c.asset_key}@${c.version}`);
  const activeBefore = before.candidates.filter(c => c.status === "ACTIVE" && !TARGET_KEYS.has(c.asset_key)).map(c => `${c.asset_key}@${c.version}`);
  invariant(same(active.filter(a => !TARGETS.some(t => a === `${t.key}@${t.version}`)).sort(), activeBefore.sort()), "The ACTIVE set changed outside the six target versions.");
  inv.active_candidates_total = active.length;
  inv.only_six_target_versions_activated = true;
  const query = new URLSearchParams({ select: "event_id,asset_key,version,details,created_at", event_type: "eq.asset_load_failed", created_at: `gte.${telemetrySince}`, order: "created_at.asc" });
  const events = await rest(`asset_events?${query}`);
  const objectFailures = events.filter(e => e.details?.reason === "ACTIVE_STORAGE_OBJECT_LOAD_FAILED");
  report.active_load_failure_telemetry = { since: telemetrySince, active_object_load_failures: objectFailures.length, events: objectFailures, no_active_asset_fallback_events_during_run: events.length - objectFailures.length };
  invariant(objectFailures.length === 0, "ACTIVE object load-failure telemetry was recorded during the run.");
}

async function main() {
  if (apply) {
    invariant(!isProduction || option("--confirm-production") === PRODUCTION_REF, `Production writes require --confirm-production ${PRODUCTION_REF}.`);
    invariant(serviceKey, "SUPABASE_SERVICE_ROLE_KEY is required for --apply.");
    invariant(reviewerToken || temporaryReviewer, "Set ASSET_MANAGER_REVIEWER_TOKEN or pass --temporary-reviewer.");
    invariant(outputPath, "--output <report.json> is required for --apply.");
  }
  await loadLocal();
  report.plan = [
    "read live registry projection and candidates; refuse unless it is the audited 31-row baseline including the ACTIVE ajar identity",
    `sync a ${FINAL_ROWS}-row projection built from the live rows: raise latest_version for the five signed keys, add ${PASSAGE_KEY} inactive; every other row byte-identical`,
    "per target: import, submit, review APPROVED, upload WebP (no overwrite), authenticated read-back SHA-256, mark published",
    "per target: point registry active_version at the new version, activate; restore the registry if activation fails",
    "verify resolvers, public objects, 32-row projection, untouched non-target rows/candidates/audio, telemetry; remove temporary authority",
  ];
  if (!serviceKey) { report.remote_preflight = "SKIPPED_NO_SERVICE_ROLE_KEY"; report.result = "PLAN_ONLY_LOCAL"; return; }
  const before = await snapshot();
  report.remote_preflight = await preflight(before);
  if (!apply) { report.result = "PLAN_ONLY"; return; }

  for (const t of TARGETS) report.assets.push({ asset_key: t.key, version: t.version, sha256: t.sha256, candidate_id: null, upload_result: null, readback_sha256: null, publish_result: null, storage_path: null, activation_result: null });
  const telemetrySince = new Date(Date.now() - 1000).toISOString();
  if (!reviewerToken) await installTemporaryAuthority(); else report.reviewer_authority = { type: "supplied_token", token_recorded: false, reviewer_row: "EXISTING", room: "EXISTING" };
  let failure = null;
  try {
    const activated = new Set(TARGETS.filter(t => rowOf(before, t.key)?.active_version === t.version).map(t => t.key));
    const staged = projectionWith(before, activated);
    const live = before.projection.map(r => Object.fromEntries(PROJECTION_FIELDS.map(f => [f, r[f]]))).sort((x, y) => x.asset_key < y.asset_key ? -1 : 1);
    if (same(staged, live)) report.registry_syncs.push({ label: "stage latest versions", skipped: "LIVE_PROJECTION_ALREADY_MATCHES" });
    else await sync(staged, "stage latest versions");
    for (const t of TARGETS) await publish(t, report.assets.find(a => a.asset_key === t.key));
    for (const t of TARGETS) await activate(t, report.assets.find(a => a.asset_key === t.key), before, activated);
    await verify(before, telemetrySince);
  } catch (error) { failure = error; }
  try { if (report.reviewer_authority.type === "temporary") await removeTemporaryAuthority(); else report.cleanup = { reviewer_row: "NOT_APPLICABLE", room: "NOT_APPLICABLE" }; }
  catch (error) { failure = failure || error; report.cleanup_failure = error.message; }
  if (failure) throw failure;
  report.result = "PASS";
}

main().catch(error => { report.result = "FAIL"; report.failure = error.message; process.exitCode = 1; }).finally(async () => {
  report.finished_at = new Date().toISOString();
  if (report.reviewer_authority && !report.cleanup_failure) delete report.reviewer_authority.token_hash;
  const text = `${JSON.stringify(report, null, 2)}\n`;
  if (outputPath) { await mkdir(path.dirname(outputPath), { recursive: true }); await writeFile(outputPath, text); }
  if (!outputPath || report.result === "FAIL") console.log(text);
  else console.log(JSON.stringify({ result: report.result, mode: report.mode, target: report.target, output: outputPath }));
});
