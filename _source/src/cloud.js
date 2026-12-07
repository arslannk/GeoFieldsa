// Thin Supabase client (Auth + REST + Storage) — no SDK, so it stays small and works offline-first.
import { db } from "./db.js";
import { CLOUD_DEFAULT } from "./cloud-config.js";

export const BUCKET = "geofield";
let cfg = null;      // { url, key }
let session = null;  // { access_token, refresh_token, expires_at, user:{id,email,user_metadata} }
let refreshing = null;

export class CloudError extends Error {
  constructor(message, status = 0, code = "") { super(message); this.status = status; this.code = code; }
}

export async function loadCloud() {
  cfg = (await db.kvGet("cloud.cfg", null)) || (CLOUD_DEFAULT.url ? { ...CLOUD_DEFAULT } : null);
  session = await db.kvGet("cloud.session", null);
  return { cfg, session };
}
export const cloudCfg = () => cfg;
export const cloudUser = () => session?.user || null;
export const isConfigured = () => !!(cfg?.url && cfg?.key);
export const isSignedIn = () => !!(isConfigured() && session?.access_token);

export function normalizeUrl(u) {
  u = (u || "").trim().replace(/\/+$/, "");
  if (u && !/^https?:\/\//i.test(u)) u = "https://" + u;
  return u.replace(/\/(rest|auth|storage)\/v1.*$/i, "");
}
export async function setCloudCfg(url, key) {
  const n = { url: normalizeUrl(url), key: (key || "").trim() };
  const changed = !cfg || cfg.url !== n.url || cfg.key !== n.key;
  cfg = n;
  await db.kvSet("cloud.cfg", cfg);
  if (changed && session) await setSession(null);
  return changed;
}

async function setSession(s) {
  session = s;
  await db.kvSet("cloud.session", s);
}

function errText(j, fallback) {
  return j?.msg || j?.message || j?.error_description || (typeof j?.error === "string" ? j.error : "") || j?.hint || fallback;
}
async function parse(r) {
  const t = await r.text();
  try { return t ? JSON.parse(t) : null; } catch { return t; }
}
async function raw(path, { method = "GET", body, headers = {}, auth = true, timeout = 30000 } = {}) {
  if (!isConfigured()) throw new CloudError("Team server set nahi", 0, "not_configured");
  const h = { apikey: cfg.key, ...headers };
  if (auth) {
    const tok = await accessToken();
    if (!tok) throw new CloudError("Sign in zaroori hai", 401, "signed_out");
    h.Authorization = `Bearer ${tok}`;
  }
  if (body !== undefined && !(body instanceof Blob) && typeof body !== "string") { h["Content-Type"] = "application/json"; body = JSON.stringify(body); }
  const ctl = new AbortController();
  const tm = setTimeout(() => ctl.abort(), timeout);
  let r;
  try {
    r = await fetch(cfg.url + path, { method, headers: h, body, signal: ctl.signal, cache: "no-store" });
  } catch (e) {
    throw new CloudError(e.name === "AbortError" ? "Server ne jawab nahi diya (timeout)" : "Network nahi mila", 0, "network");
  } finally { clearTimeout(tm); }
  return r;
}

// ---------------------------------------------------------------- auth
function sessionFrom(j) {
  if (!j?.access_token) return null;
  return {
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
    user: { id: j.user?.id, email: j.user?.email, name: j.user?.user_metadata?.name || "" },
  };
}
export async function signUp(email, password, name) {
  const r = await raw("/auth/v1/signup", { method: "POST", auth: false, body: { email, password, data: { name } } });
  const j = await parse(r);
  if (!r.ok) throw new CloudError(errText(j, `Sign up fail (${r.status})`), r.status, j?.error_code || j?.code);
  const s = sessionFrom(j);
  if (s) { await setSession(s); return { session: s }; }
  return { confirmEmail: true }; // project requires email confirmation
}
export async function signIn(email, password) {
  const r = await raw("/auth/v1/token?grant_type=password", { method: "POST", auth: false, body: { email, password } });
  const j = await parse(r);
  if (!r.ok) throw new CloudError(errText(j, `Sign in fail (${r.status})`), r.status, j?.error_code || j?.code);
  const s = sessionFrom(j);
  await setSession(s);
  return s;
}
export async function signOut() {
  try { if (session) await raw("/auth/v1/logout", { method: "POST", timeout: 8000 }); } catch {}
  await setSession(null);
}
async function doRefresh() {
  const r = await raw("/auth/v1/token?grant_type=refresh_token", { method: "POST", auth: false, body: { refresh_token: session.refresh_token } });
  const j = await parse(r);
  if (!r.ok) {
    if (r.status >= 400 && r.status < 500) { await setSession(null); throw new CloudError("Session khatam — dobara sign in karein", 401, "session_expired"); }
    throw new CloudError(errText(j, "Refresh fail"), r.status);
  }
  const s = sessionFrom(j);
  s.user = { ...session.user, ...s.user, name: session.user?.name || s.user.name };
  await setSession(s);
}
export async function accessToken() {
  if (!session) return null;
  if (session.expires_at - 90 < Date.now() / 1000) {
    refreshing = refreshing || doRefresh().finally(() => (refreshing = null));
    await refreshing;
  }
  return session?.access_token || null;
}

// ---------------------------------------------------------------- REST (PostgREST)
async function rest(path, opts = {}) {
  let r = await raw("/rest/v1/" + path, opts);
  if (r.status === 401 && session) {          // token may have been revoked/expired early
    session.expires_at = 0;
    r = await raw("/rest/v1/" + path, opts);
  }
  const j = await parse(r);
  if (!r.ok) {
    let msg = errText(j, `HTTP ${r.status}`);
    if (j?.code === "42P01" || /relation .* does not exist|Could not find the table/i.test(msg)) msg = "Server par GeoField tables nahi — setup SQL chalayein";
    if (j?.code === "42501" || /row-level security/i.test(msg)) msg = "Ijazat nahi (admin approval?)";
    throw new CloudError(msg, r.status, j?.code || "");
  }
  return j;
}
export const select = (table, query) => rest(`${table}?${query}`);
export async function selectAll(table, query, page = 1000) {
  const out = [];
  for (let off = 0; ; off += page) {
    const rows = await rest(`${table}?${query}&limit=${page}&offset=${off}`);
    out.push(...rows);
    if (rows.length < page) return out;
  }
}
export const upsert = (table, rows, onConflict = "owner,id") =>
  rest(`${table}?on_conflict=${onConflict}`, { method: "POST", body: rows, headers: { Prefer: "resolution=merge-duplicates,return=minimal" } });
export const patch = (table, query, body) =>
  rest(`${table}?${query}`, { method: "PATCH", body, headers: { Prefer: "return=minimal" } });
export const remove = (table, query) => rest(`${table}?${query}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });

// ---------------------------------------------------------------- storage
const encPath = (p) => p.split("/").map(encodeURIComponent).join("/");
export async function uploadObject(path, blob) {
  const r = await raw(`/storage/v1/object/${BUCKET}/${encPath(path)}`, {
    method: "POST", body: blob, timeout: 10 * 60 * 1000,
    headers: { "Content-Type": blob.type || "application/octet-stream", "x-upsert": "true", "cache-control": "max-age=3600" },
  });
  if (!r.ok) { const j = await parse(r); throw new CloudError(errText(j, `Upload fail (${r.status})`), r.status); }
}
export async function downloadObject(path) {
  const r = await raw(`/storage/v1/object/${BUCKET}/${encPath(path)}`, { timeout: 10 * 60 * 1000 });
  if (!r.ok) { const j = await parse(r); throw new CloudError(errText(j, `Download fail (${r.status})`), r.status); }
  return r.blob();
}
export async function removeObjects(paths) {
  if (!paths.length) return;
  const r = await raw(`/storage/v1/object/${BUCKET}`, { method: "DELETE", body: { prefixes: paths } });
  if (!r.ok && r.status !== 404) { const j = await parse(r); throw new CloudError(errText(j, `Delete fail (${r.status})`), r.status); }
}
