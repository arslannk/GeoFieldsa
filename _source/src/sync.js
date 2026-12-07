// Team sync engine: pushes this device's changes to the team server (Supabase) and pulls everything
// the signed-in user may see (own data from other devices + what team members chose to share).
// Offline-first: all edits land in IndexedDB first; sync runs whenever the network allows.
import { db, SYNCED_STORES, KEY_OF, DEVICE_LOCAL_KEYS, PAYLOAD_KEYS, pushable, onLocalChange } from "./db.js";
import * as cloud from "./cloud.js";
import { S } from "./state.js";

const TABLE = { fclasses: "gf_fclasses", features: "gf_features", attachments: "gf_attachments", tracks: "gf_tracks", bookmarks: "gf_bookmarks", offline: "gf_layers" };
const STYLE_KEYS = ["symbol", "renderer", "renderer2", "labels", "labelField", "label", "layerOpacity"];
const OVERLAP_MS = 60_000;      // re-read a minute back so rows committed late are never missed
const POLL_MS = 45_000;

export const sync = {
  state: "off",        // off | idle | syncing | offline | pending | error
  pending: 0,          // local changes not yet on the server
  last: 0,             // last successful sync (ms)
  error: "",
  live: false,         // instant-sync channel connected
  member: null,        // own gf_members row
  members: [],         // all members visible to me
  progress: "",
};
const listeners = new Set();
export const onSyncState = (fn) => (listeners.add(fn), () => listeners.delete(fn));
function emit() { listeners.forEach((fn) => { try { fn(sync); } catch (e) { console.error(e); } }); }
function setState(state, extra = {}) { Object.assign(sync, { state }, extra); emit(); }

const me = () => cloud.cloudUser()?.id;
export const remoteFcId = (owner, id) => `r:${owner}:${id}`;
export function ownerName(owner) {
  if (!owner) return "";
  if (owner === me()) return "Aap";
  const m = sync.members.find((x) => x.user_id === owner);
  return m?.name || m?.email?.split("@")[0] || "Team member";
}
export const isRemote = (rec) => !!rec?._remote;
export const syncSettings = () => ({ mediaUpload: S.settings?.syncMedia !== "off", mediaDownload: S.settings?.syncMediaDl || "auto" });

// ---------------------------------------------------------------- scheduling
let running = null;
let timer = null;
let pollTimer = null;
let again = false;
export function scheduleSync(delay = 3000) {
  if (!cloud.isSignedIn()) return;
  clearTimeout(timer);
  timer = setTimeout(() => syncNow().catch(() => {}), delay);
}
export async function syncNow({ full = false } = {}) {
  if (!cloud.isSignedIn()) { setState("off"); return; }
  if (running) { again = true; return running; }
  running = (async () => {
    try {
      do { again = false; await runOnce(full); full = false; } while (again);
    } finally { running = null; }
  })();
  return running;
}
let loopStarted = false;
export async function startSyncLoop() {
  await cloud.loadCloud();
  if (loopStarted) {
    if (cloud.isSignedIn()) { setState(navigator.onLine ? "idle" : "offline"); scheduleSync(500); connectLive(); }
    return;
  }
  loopStarted = true;
  sync.members = (await db.kvGet("cloud.members", [])) || [];
  sync.member = await db.kvGet("cloud.member", null);
  sync.last = (await db.kvGet("sync.last", 0)) || 0;
  await countPending();
  let ct;
  onLocalChange(() => { clearTimeout(ct); ct = setTimeout(countPending, 1200); scheduleSync(1500); });
  window.addEventListener("online", () => scheduleSync(1500));
  window.addEventListener("offline", () => cloud.isSignedIn() && setState("offline"));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") scheduleSync(1000); });
  clearInterval(pollTimer);
  pollTimer = setInterval(() => { if (document.visibilityState === "visible") scheduleSync(0); }, POLL_MS);
  if (cloud.isSignedIn()) { setState(navigator.onLine ? "idle" : "offline"); scheduleSync(2500); connectLive(); }
  else { setState("off"); disconnectLive(); }
}

// ---------------------------------------------------------------- instant sync (Supabase Realtime)
// The server broadcasts a tiny "changed" ping on topic "geofield" after every write (setup.sql →
// gf_ping); every open app then pulls straight away. Data never travels over this channel.
let rt = null;
let rtChannel = null;
export async function connectLive() {
  if (rt || !cloud.isSignedIn()) return;
  try {
    const { RealtimeClient } = await import("@supabase/realtime-js");
    const c = cloud.cloudCfg();
    rt = new RealtimeClient(`${c.url.replace(/^http/, "ws")}/realtime/v1`, {
      params: { apikey: c.key },
      accessToken: async () => (await cloud.accessToken().catch(() => null)) || c.key,
      heartbeatIntervalMs: 25000,
    });
    rtChannel = rt.channel("geofield", { config: { broadcast: { self: false }, private: false } });
    rtChannel.on("broadcast", { event: "changed" }, () => scheduleSync(600));
    rtChannel.subscribe((status) => {
      sync.live = status === "SUBSCRIBED";
      emit();
      if (status === "SUBSCRIBED") scheduleSync(800); // catch up on anything missed while disconnected
    });
  } catch (e) { console.warn("realtime", e); rt = null; }
}
export function disconnectLive() {
  try { rtChannel?.unsubscribe(); rt?.disconnect(); } catch { /* */ }
  rt = null; rtChannel = null; sync.live = false;
}

export async function countPending() {
  let n = (await db.all("syncdel")).length;
  for (const st of SYNCED_STORES) for (const r of await db.all(st)) if (r._dirty && !r._remote && !(st === "tracks" && r.status !== "done")) n++;
  sync.pending = n;
  emit();
  return n;
}

// ---------------------------------------------------------------- one sync round
async function runOnce(full) {
  if (!navigator.onLine) { setState("offline"); return; }
  setState("syncing", { error: "", progress: "" });
  try {
    const uid = me();
    // membership (approval) + names
    const mine = await cloud.select("gf_members", `select=user_id,name,approved&user_id=eq.${uid}`);
    sync.member = mine[0] || null;
    await db.kvSet("cloud.member", sync.member);
    if (!sync.member?.approved) { setState("pending", { error: "" }); return; }
    sync.members = await cloud.selectAll("gf_members", "select=user_id,name&order=user_id.asc");
    await db.kvSet("cloud.members", sync.members);

    await pushAll(uid);
    const changed = await pullAll(uid, full);
    await reconcile(uid, changed);
    await retryLayerPayloads(changed);
    await refreshUi(changed);
    await autoDownloadMedia();
    sync.last = Date.now();
    await db.kvSet("sync.last", sync.last);
    await countPending();
    setState("idle", { progress: "" });
  } catch (e) {
    console.warn("sync", e);
    if (e.code === "network") return setState("offline", { error: e.message });
    if (e.code === "signed_out" || e.code === "session_expired") return setState("off", { error: e.message });
    setState("error", { error: e.message || String(e) });
  }
}

// ---------------------------------------------------------------- push
function toRow(store, rec, uid) {
  const base = { owner: uid, data: pushable(store, rec), mt: rec._mt || Date.now(), deleted: false };
  if (store === "fclasses") return { ...base, id: rec.id, shared: !!rec.shared };
  if (store === "features") return { ...base, id: rec.uid, fc_id: rec.fcId, share: rec.share || "inherit" };
  if (store === "attachments") return { ...base, id: rec.id, feature_uid: rec.featureUid, path: rec._path || null };
  if (store === "tracks") return { ...base, id: rec.uid, shared: !!rec.shared };
  if (store === "offline") return { ...base, id: rec.id, shared: !!rec.shared, path: rec._path || null };
  return { ...base, id: rec.id, shared: !!rec.shared }; // bookmarks
}
async function pushAll(uid) {
  // deletes first, so a re-created id is not wiped afterwards
  const dels = await db.all("syncdel");
  for (const d of dels) {
    if (d.owner && d.owner !== uid) { await db.rawDel("syncdel", d.k); continue; }
    sync.progress = "Delete bhej rahe hain…"; emit();
    await cloud.patch(TABLE[d.store], `owner=eq.${uid}&id=eq.${encodeURIComponent(d.id)}`, { deleted: true, data: {}, mt: d.t });
    if (d.store === "attachments" && d.path) { try { await cloud.removeObjects([d.path]); } catch (e) { console.warn("storage delete", e); } }
    await db.rawDel("syncdel", d.k);
  }
  const { mediaUpload } = syncSettings();
  for (const store of SYNCED_STORES) {
    const dirty = (await db.all(store)).filter((r) => r._dirty && !r._remote && !(store === "tracks" && r.status !== "done"));
    if (!dirty.length) continue;
    if (store === "attachments") {
      for (const [i, a] of dirty.entries()) {
        if (!a._path && a.blob && mediaUpload) {
          sync.progress = `Media upload ${i + 1}/${dirty.length} (${Math.round((a.size || 0) / 1024)} KB)…`; emit();
          const path = `${uid}/${a.id}`;
          await cloud.uploadObject(path, a.blob);
          a._path = path;
          const cur = await db.get("attachments", a.id);
          if (cur) { cur._path = path; await db.rawPut("attachments", cur); }
        }
      }
    }
    if (store === "offline") {
      for (const l of dirty) {
        if (l._path || !(l.text || l.features)) continue;
        sync.progress = `Imported layer upload: ${l.title || l.id}…`; emit();
        const path = `${uid}/layers/${l.id}.json`;
        const body = JSON.stringify(Object.fromEntries(PAYLOAD_KEYS.offline.filter((k) => l[k] !== undefined).map((k) => [k, l[k]])));
        await cloud.uploadObject(path, new Blob([body], { type: "application/json" }));
        l._path = path;
        const cur = await db.get("offline", l.id);
        if (cur) { cur._path = path; await db.rawPut("offline", cur); }
      }
    }
    for (let i = 0; i < dirty.length; i += 200) {
      const chunk = dirty.slice(i, i + 200);
      sync.progress = `${store} bhej rahe hain ${Math.min(i + 200, dirty.length)}/${dirty.length}…`; emit();
      await cloud.upsert(TABLE[store], chunk.map((r) => toRow(store, r, uid)));
      for (const r of chunk) {
        const cur = await db.get(store, r[KEY_OF[store]]);
        if (!cur) continue;
        if (cur._mt === r._mt) cur._dirty = 0;
        cur._synced = 1; cur._owner = uid;
        if (r._path) cur._path = r._path;
        await db.rawPut(store, cur);
      }
    }
  }
}

// ---------------------------------------------------------------- pull
function fromRow(store, row, uid, local) {
  const own = row.owner === uid;
  const rec = { ...row.data };
  rec[KEY_OF[store]] = row.id;
  rec._owner = row.owner;
  rec._synced = 1;
  rec._mt = row.mt;
  rec._dirty = 0;
  if (!own) { rec._remote = 1; rec._ownerName = ownerName(row.owner); }
  if (store === "fclasses") {
    rec.shared = row.shared;
    if (!own) {
      rec._rid = row.id;
      rec.id = remoteFcId(row.owner, row.id);
      rec._baseName = row.data?.name || "Layer";
      rec.name = `${rec._baseName} · ${rec._ownerName}`;
      if (local?._styleLocal) { for (const k of STYLE_KEYS) if (k in local) rec[k] = local[k]; rec._styleLocal = 1; }
    }
    for (const k of DEVICE_LOCAL_KEYS.fclasses) if (local && k in local) rec[k] = local[k];
    if (!own && rec.order === undefined) rec.order = -1000 + (Date.now() % 1000) / 1000;
  } else if (store === "features") {
    rec.fcId = own ? row.fc_id : remoteFcId(row.owner, row.fc_id);
    rec.share = row.share;
  } else if (store === "attachments") {
    rec.featureUid = row.feature_uid;
    rec._path = row.path;
    if (local?.blob && local._path === row.path) rec.blob = local.blob;
  } else if (store === "offline") {
    rec.shared = row.shared;
    rec._path = row.path;
    if (local && local._path === row.path) for (const k of PAYLOAD_KEYS.offline) if (local[k] !== undefined) rec[k] = local[k];
    if (!own && local?._styleLocal) { for (const k of STYLE_KEYS) if (k in local) rec[k] = local[k]; rec._styleLocal = 1; }
    for (const k of DEVICE_LOCAL_KEYS.offline) if (local && k in local) rec[k] = local[k];
  } else {
    rec.shared = row.shared;
  }
  return rec;
}
const localKey = (store, row, uid) => (store === "fclasses" && row.owner !== uid ? remoteFcId(row.owner, row.id) : row.id);

async function pullAll(uid, full) {
  const changed = { fcs: new Set(), tracks: false, bookmarks: false, attachments: new Set(), layers: new Set() };
  for (const store of SYNCED_STORES) {
    const curKey = `sync.cur.${store}.${uid}`;
    let cursor = full ? null : await db.kvGet(curKey, null);
    let q = "select=*&order=updated_at.asc,owner.asc,id.asc";
    if (cursor) q += `&updated_at=gte.${encodeURIComponent(new Date(new Date(cursor).getTime() - OVERLAP_MS).toISOString())}`;
    else q += "&deleted=is.false";
    sync.progress = `${store} la rahe hain…`; emit();
    const rows = await cloud.selectAll(TABLE[store], q);
    let maxTs = cursor;
    for (const row of rows) {
      if (!maxTs || row.updated_at > maxTs) maxTs = row.updated_at;
      const key = localKey(store, row, uid);
      const local = await db.get(store, key);
      if (local && !local._remote && local._dirty && (local._mt || 0) > (row.mt || 0)) continue; // newer edit here wins
      if (local && local.status === "recording") continue;
      if (row.deleted) {
        if (local) { await db.rawDel(store, key); markChanged(changed, store, local); }
        continue;
      }
      if (local && local._synced && !local._dirty && local._mt === row.mt && store !== "fclasses" && !!local._remote === (row.owner !== uid)) continue; // nothing new
      const rec = fromRow(store, row, uid, local);
      if (store === "offline" && !rec.text && !rec.features && rec._path) await fetchLayerPayload(rec);
      await db.rawPut(store, rec);
      markChanged(changed, store, rec, local);
    }
    if (maxTs) await db.kvSet(curKey, maxTs);
  }
  return changed;
}
function markChanged(changed, store, rec, old) {
  if (store === "fclasses") changed.fcs.add(rec.id);
  else if (store === "features") { changed.fcs.add(rec.fcId); if (old?.fcId) changed.fcs.add(old.fcId); }
  else if (store === "attachments") changed.attachments.add(rec.featureUid);
  else if (store === "tracks") changed.tracks = true;
  else if (store === "offline") changed.layers.add(rec.id);
  else changed.bookmarks = true;
}

// Records shared earlier but made private (or deleted with the owner) disappear from what we may
// read; drop the cached copies of those.
async function reconcile(uid, changed) {
  for (const store of SYNCED_STORES) {
    const locals = (await db.all(store)).filter((r) => r._remote);
    if (!locals.length) continue;
    const rows = await cloud.selectAll(TABLE[store], `select=owner,id&owner=neq.${uid}&deleted=is.false&order=owner.asc,id.asc`, 5000);
    const vis = new Set(rows.map((r) => `${r.owner}|${r.id}`));
    for (const r of locals) {
      const rid = store === "fclasses" ? r._rid : r[KEY_OF[store]];
      if (!vis.has(`${r._owner}|${rid}`)) { await db.rawDel(store, r[KEY_OF[store]]); markChanged(changed, store, r); }
    }
  }
}

// ---------------------------------------------------------------- UI refresh
async function refreshUi(changed) {
  if (!S.map) return;
  const fcIds = new Set(changed.fcs);
  for (const fu of changed.attachments) { const f = await db.get("features", fu); if (f) fcIds.add(f.fcId); }
  if (fcIds.size) {
    const { rebuildFcLayer, applyFcStyle } = await import("./fclasses.js");
    for (const id of fcIds) {
      const fc = await db.get("fclasses", id);
      if (fc) S.fcs.set(id, fc); else S.fcs.delete(id);
      if (fc || S.fcLayers.has(id)) await rebuildFcLayer(id);
      if (fc) applyFcStyle(fc);
    }
  }
  if (changed.tracks) { const { reloadTracks } = await import("./gps.js"); await reloadTracks(); }
  if (changed.bookmarks) { const { reloadBookmarks } = await import("./bookmarks.js"); await reloadBookmarks(); }
  if (changed.layers.size) { const { reloadOfflineLayer } = await import("./layers.js"); for (const id of changed.layers) await reloadOfflineLayer(id); }
  if (fcIds.size || changed.tracks || changed.bookmarks || changed.layers.size) window.dispatchEvent(new CustomEvent("geofield:synced", { detail: changed }));
}

// ---------------------------------------------------------------- media
async function fetchLayerPayload(rec) {
  try {
    sync.progress = `Layer la rahe hain: ${rec.title || rec.id}…`; emit();
    const j = JSON.parse(await (await cloud.downloadObject(rec._path)).text());
    for (const k of PAYLOAD_KEYS.offline) if (j[k] !== undefined) rec[k] = j[k];
  } catch (e) { console.warn("layer payload", rec.id, e.message); }
}
// layers whose contents could not be fetched during the pull (network blip) — retry
async function retryLayerPayloads(changed) {
  for (const r of await db.all("offline")) {
    if (r.text || r.features || !r._path) continue;
    await fetchLayerPayload(r);
    if (r.text || r.features) { await db.rawPut("offline", r); changed.layers.add(r.id); }
  }
}
const inflight = new Map();
export async function ensureAttachmentBlob(att) {
  if (att.blob) return att;
  if (!att._path) throw new Error("Owner ne ye media abhi upload nahi kiya");
  if (!cloud.isSignedIn()) throw new Error("Team sign-in zaroori hai");
  if (!inflight.has(att.id)) {
    inflight.set(att.id, (async () => {
      const blob = await cloud.downloadObject(att._path);
      const cur = await db.get("attachments", att.id);
      if (cur) { cur.blob = blob.type ? blob : new Blob([blob], { type: cur.type || "application/octet-stream" }); await db.rawPut("attachments", cur); return cur; }
      return { ...att, blob };
    })().finally(() => inflight.delete(att.id)));
  }
  return inflight.get(att.id);
}
// Photos/audio of team data download automatically (small); videos only when opened — unless the
// user chose "all" (e.g. before going to the desert) or "off".
async function autoDownloadMedia() {
  const mode = syncSettings().mediaDownload;
  if (mode === "off") return;
  const need = (await db.all("attachments")).filter((a) => !a.blob && a._path && (mode === "all" || !(a.type || "").startsWith("video/")));
  for (const [i, a] of need.entries()) {
    sync.progress = `Team media download ${i + 1}/${need.length}…`; emit();
    try { await ensureAttachmentBlob(a); } catch (e) { console.warn("media", a.id, e.message); if (e.code === "network") break; }
  }
}
export async function downloadAllTeamMedia(onProgress) {
  const need = (await db.all("attachments")).filter((a) => !a.blob && a._path);
  let ok = 0;
  for (const [i, a] of need.entries()) {
    onProgress?.(i + 1, need.length);
    try { await ensureAttachmentBlob(a); ok++; } catch (e) { console.warn(e); }
  }
  return { ok, total: need.length };
}

// ---------------------------------------------------------------- account switch / reset
// Signing in as a different person on this device: forget the previous person's server copies
// (they stay on the server), keep anything never uploaded so it can go up under the new account.
export async function prepareForUser(uid) {
  const last = await db.kvGet("cloud.lastUser", null);
  if (last && last !== uid) {
    for (const store of SYNCED_STORES) {
      for (const r of await db.all(store)) {
        if (r._remote || (r._owner && r._owner !== uid && !r._dirty)) await db.rawDel(store, r[KEY_OF[store]]);
        else if (r._owner && r._owner !== uid) { delete r._owner; delete r._synced; delete r._path; await db.rawPut(store, r); }
      }
    }
    for (const d of await db.all("syncdel")) await db.rawDel("syncdel", d.k);
  }
  await db.kvSet("cloud.lastUser", uid);
  // data made before sync existed (or while signed out) → queue it for upload
  for (const store of SYNCED_STORES) {
    for (const r of await db.all(store)) {
      if (r._remote || r._synced || r._dirty) continue;
      r._dirty = 1;
      // feature-class definitions that were never edited here (e.g. the starter Points/Lines/Polygons
      // on a fresh device) must not overwrite the server copy → oldest possible edit time
      r._mt = store === "fclasses" ? 1 : r.updated_at || r.created_at || r.created || r.started_at || Date.now();
      await db.rawPut(store, r);
    }
  }
  await countPending();
}
export async function resetCursors() {
  for (const k of await db.keys("kv")) if (String(k).startsWith("sync.cur.")) await db.rawDel("kv", k);
}
// Sign-out: remove team members' data from this device (own data stays).
export async function dropRemoteData() {
  disconnectLive();
  for (const store of SYNCED_STORES) for (const r of await db.all(store)) if (r._remote) await db.rawDel(store, r[KEY_OF[store]]);
  await resetCursors();
}
