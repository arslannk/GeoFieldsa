// ArcGIS sign-in (ArcGIS Online or your ArcGIS Enterprise portal) via generateToken.
// The password is only sent to the portal; only the token is kept on the phone.
import IdentityManager from "@arcgis/core/identity/IdentityManager.js";
import { db } from "./db.js";
import { S, showSheet } from "./state.js";
import { $, esc, toast, fmtDate } from "./util.js";

export let auth = null; // { portal, username, token, expires }

// Accepts whatever the user pastes (".../home", ".../home/index.html", ".../sharing/rest", an org
// URL, an Enterprise portal page) and returns the portal root that /sharing/rest hangs off.
export function cleanPortal(p) {
  let u = String(p || "https://www.arcgis.com").trim();
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
  let url;
  try { url = new URL(u); } catch { return "https://www.arcgis.com"; }
  url.protocol = "https:";
  // ArcGIS Online (www.arcgis.com, <org>.maps.arcgis.com, arcgis.com): the root is always the host
  if (/(^|\.)arcgis\.com$/i.test(url.hostname)) return `https://${url.hostname === "arcgis.com" ? "www.arcgis.com" : url.hostname}`;
  // ArcGIS Enterprise: keep the web-adaptor path, drop /home…, /sharing…, /apps…, /webadaptor pages
  const path = url.pathname.replace(/\/(home|sharing|apps|portaladmin|login)(\/.*)?$/i, "").replace(/\/+$/, "");
  return `${url.origin}${path}`;
}
export function serverRoot(url) {
  const m = String(url).match(/^(https?:\/\/[^?#]+?\/rest\/services)/i);
  return m ? m[1] : String(url).replace(/\/[^/]*$/, "");
}
export function registerFor(url) {
  if (!auth || auth.expires < Date.now()) return;
  try {
    IdentityManager.registerToken({ server: serverRoot(url), token: auth.token, expires: auth.expires, userId: auth.username, ssl: true });
  } catch (e) { /* already registered */ }
}
function registerPortal() {
  if (!auth) return;
  try {
    IdentityManager.registerToken({ server: `${auth.portal}/sharing/rest`, token: auth.token, expires: auth.expires, userId: auth.username, ssl: true });
  } catch (e) { /* */ }
}
export async function restoreAuth() {
  const a = await db.kvGet("auth", null);
  if (a && a.expires > Date.now() + 60000) { auth = a; registerPortal(); }
}
export function tokenFor(url) {
  if (!auth || auth.expires < Date.now()) return null;
  registerFor(url);
  return auth.token;
}
async function generateToken(portal, username, password) {
  const body = new URLSearchParams({ f: "json", username, password, client: "referer", referer: location.origin, expiration: String(14 * 24 * 60) });
  let r;
  try {
    r = await fetch(`${portal}/sharing/rest/generateToken`, { method: "POST", body, headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  } catch (e) {
    throw new Error(`${portal.replace(/^https:\/\//, "")} tak pohanch nahi sake — Portal URL ya internet/firewall check karein`);
  }
  let j;
  try { j = await r.json(); } catch { throw new Error(`Portal ne ghalat jawab diya (HTTP ${r.status}) — Portal URL check karein`); }
  return j;
}
// ArcGIS usernames are case-sensitive for sign-in ("arslanFkhan" ≠ "arslanfkhan"); the public
// profile lookup is not, and returns the exact spelling.
async function canonicalUsername(portal, username) {
  try {
    const r = await fetch(`${portal}/sharing/rest/community/users/${encodeURIComponent(username)}?f=json`);
    const j = await r.json();
    return j?.username && j.username !== username && j.username.toLowerCase() === username.toLowerCase() ? j.username : null;
  } catch { return null; }
}
export async function signIn(portal, username, password) {
  portal = cleanPortal(portal);
  username = String(username || "").trim();
  if (!username || !password) throw new Error("Username aur password dono likhein");
  let j = await generateToken(portal, username, password);
  if (!j.token && /invalid username or password/i.test(JSON.stringify(j.error || ""))) {
    const exact = await canonicalUsername(portal, username);
    if (exact) {
      j = await generateToken(portal, exact, password);
      if (j.token) username = exact;
    }
  }
  if (j.error || !j.token) {
    const msg = j.error?.details?.[0] || j.error?.message || "Sign-in fail";
    if (/invalid username or password/i.test(msg)) throw new Error("Username ya password ghalat (username mein capital/small letters ka farq bhi hota hai). Google/Microsoft/Apple se login karne wale accounts ka ArcGIS password nahi hota.");
    throw new Error(msg);
  }
  auth = { portal, username, token: j.token, expires: j.expires || Date.now() + 14 * 864e5 };
  await db.kvSet("auth", auth);
  registerPortal();
  return auth;
}
export async function signOut() {
  auth = null;
  await db.kvSet("auth", null);
  try { IdentityManager.destroyCredentials(); } catch (e) { /* */ }
}
export function authStatusHtml() {
  return auth && auth.expires > Date.now()
    ? `Signed in: <b>${esc(auth.username)}</b> @ ${esc(auth.portal.replace(/^https?:\/\//, ""))} (token ${fmtDate(auth.expires)} tak)`
    : "Signed in nahi";
}
export function openSignIn(onDone, onBack = null) {
  showSheet({
    title: "ArcGIS sign-in",
    onBack,
    html: `
      <div class="note">${authStatusHtml()}</div>
      <div class="stack" style="margin-top:10px">
        <label class="field">Portal URL<input type="url" id="siPortal" value="${esc(auth?.portal || S.settings.portalUrl || "https://www.arcgis.com")}" autocapitalize="off" autocorrect="off" /></label>
        <div class="muted">ArcGIS Online ke liye https://www.arcgis.com (ya apna org URL), Enterprise ke liye apna portal (e.g. https://gis.example.com/portal). ".../home" waghera khud theek ho jata hai.</div>
        <label class="field">Username<input type="text" id="siUser" value="${esc(auth?.username || "")}" autocapitalize="off" autocorrect="off" autocomplete="username" /></label>
        <label class="field">Password<input type="password" id="siPass" autocomplete="current-password" /></label>
        <button class="btn primary" id="siGo">Sign in</button>
        ${auth ? `<button class="btn danger" id="siOut">Sign out</button>` : ""}
        <div class="muted">Password sirf portal ko bheja jata hai, phone par sirf token save hota hai (14 din).</div>
      </div>`,
    bind: () => {
      $("#siGo").onclick = async () => {
        const btn = $("#siGo");
        btn.disabled = true;
        try {
          $("#siPortal").value = cleanPortal($("#siPortal").value);
          await signIn($("#siPortal").value, $("#siUser").value.trim(), $("#siPass").value);
          toast(`Signed in: ${auth.username}`);
          onDone ? onDone() : openSignIn(onDone, onBack);
        } catch (e) {
          toast(`Sign-in error: ${e.message}`, true, 6000);
          btn.disabled = false;
        }
      };
      $("#siOut") && ($("#siOut").onclick = async () => { await signOut(); toast("Signed out"); openSignIn(onDone, onBack); });
    },
  });
}
