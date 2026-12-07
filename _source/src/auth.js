// ArcGIS sign-in (ArcGIS Online or your ArcGIS Enterprise portal) via generateToken.
// The password is only sent to the portal; only the token is kept on the phone.
import IdentityManager from "@arcgis/core/identity/IdentityManager.js";
import { db } from "./db.js";
import { S, showSheet } from "./state.js";
import { $, esc, toast, fmtDate } from "./util.js";

export let auth = null; // { portal, username, token, expires }

function cleanPortal(p) {
  let u = String(p || "https://www.arcgis.com").trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
  return u.replace(/\/sharing(\/rest)?$/i, "");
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
export async function signIn(portal, username, password) {
  portal = cleanPortal(portal);
  const body = new URLSearchParams({ f: "json", username, password, client: "referer", referer: location.origin, expiration: String(14 * 24 * 60) });
  const r = await fetch(`${portal}/sharing/rest/generateToken`, { method: "POST", body, headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  const j = await r.json();
  if (j.error || !j.token) throw new Error(j.error?.details?.[0] || j.error?.message || "Sign-in fail");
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
        <div class="muted">ArcGIS Online ke liye https://www.arcgis.com, Enterprise ke liye apna portal (e.g. https://gis.example.com/portal).</div>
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
