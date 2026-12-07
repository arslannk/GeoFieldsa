// Live location sharing through an ArcGIS feature service you own (ArcGIS Online / Enterprise).
// Positions are queued on the phone and uploaded whenever there is network, so a trip through
// an area without coverage is filled in as soon as the phone reconnects.
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import { db, uid } from "./db.js";
import { S, WGS84, showSheet, saveSettings, zoomTo, toView } from "./state.js";
import { $, esc, toast, fmtDate, sqlTimestamp } from "./util.js";
import { gpsStart, setLocateState, acquireWakeLock, releaseWakeLock } from "./gps.js";
import { registerFor, authStatusHtml, openSignIn } from "./auth.js";
import { shareText } from "./share.js";
import { orderLayers } from "./layers.js";

export const LIVE_FIELDS = [
  ["user_name", "String (100)", "Share karne wale ka naam"],
  ["track_id", "String (64)", "Har live session ka ID"],
  ["captured_at", "Date", "GPS time"],
  ["accuracy", "Double", "GPS accuracy (m)"],
  ["speed", "Double", "Speed (m/s)"],
  ["altitude", "Double", "GPS altitude (m)"],
  ["heading", "Double", "Direction (deg)"],
];

let uploadLayer = null;
let uploadUrl = null;
let flushing = false;
let flushTimer = null;

function viewerLink(url, name) {
  const base = `${location.origin}${location.pathname}`;
  return `${base}?live=${encodeURIComponent(url)}&follow=${encodeURIComponent(name)}`;
}
async function getUploadLayer() {
  const url = S.settings.liveUrl;
  if (!uploadLayer || uploadUrl !== url) {
    registerFor(url);
    uploadLayer = new FeatureLayer({ url });
    uploadUrl = url;
  }
  await uploadLayer.load();
  return uploadLayer;
}
export async function testLiveService() {
  const L = await getUploadLayer();
  const names = L.fields.map((f) => f.name.toLowerCase());
  const missing = LIVE_FIELDS.map((f) => f[0]).filter((n) => !names.includes(n));
  if (L.geometryType !== "point") throw new Error("Layer point type honi chahiye");
  if (!L.capabilities?.operations?.supportsAdd) throw new Error("Layer par 'Add' (create) editing on nahi");
  return { title: L.title, missing };
}
export function liveOnFix(fix) {
  const live = S.live;
  if (!live?.on) return;
  if (fix.acc > Math.max(50, S.settings.maxAcc * 2)) return;
  if (Date.now() - (live.lastQueued || 0) < (S.settings.liveInterval || 30) * 1000) return;
  live.lastQueued = Date.now();
  db.add("livequeue", { lon: fix.lon, lat: fix.lat, t: fix.t || Date.now(), acc: fix.acc, alt: fix.alt, speed: fix.speed, heading: fix.heading, track: live.trackId, user: S.settings.liveName })
    .then(() => { live.queued = (live.queued || 0) + 1; flushLive(); });
}
export async function flushLive() {
  if (flushing || !navigator.onLine || !S.settings.liveUrl) return;
  flushing = true;
  try {
    const entries = (await db.entries("livequeue")).slice(0, 200);
    if (!entries.length) return;
    const L = await getUploadLayer();
    const names = new Set(L.fields.map((f) => f.name));
    const pick = (a) => Object.fromEntries(Object.entries(a).filter(([k]) => names.has(k)));
    const feats = entries.map(([, p]) => new Graphic({
      geometry: new Point({ x: p.lon, y: p.lat, spatialReference: WGS84 }),
      attributes: pick({ user_name: p.user, track_id: p.track, captured_at: p.t, accuracy: p.acc, speed: p.speed, altitude: p.alt, heading: p.heading }),
    }));
    const r = await L.applyEdits({ addFeatures: feats });
    const okKeys = entries.filter((_, i) => !r.addFeatureResults[i]?.error).map(([k]) => k);
    for (const k of okKeys) await db.del("livequeue", k);
    if (S.live) { S.live.sent = (S.live.sent || 0) + okKeys.length; S.live.lastSent = Date.now(); S.live.error = null; }
    if (entries.length === 200) setTimeout(flushLive, 500);
  } catch (e) {
    if (S.live) S.live.error = e.message;
    console.warn("live upload", e);
  } finally {
    flushing = false;
    updateLiveChip();
  }
}
function updateLiveChip() {
  const chip = $("#liveChip");
  if (!chip) return;
  chip.hidden = !S.live?.on;
  if (S.live?.on) chip.textContent = `LIVE${S.live.error ? " ⚠" : ""}`;
}
export async function startLive() {
  if (!S.settings.liveUrl || !S.settings.liveName) return toast("Service URL aur apna naam likhein", true);
  S.live = { on: true, trackId: uid().slice(0, 12), sent: 0, queued: 0, lastQueued: 0, viewerLink: viewerLink(S.settings.liveUrl, S.settings.liveName) };
  await db.kvSet("liveState", { on: true, trackId: S.live.trackId });
  gpsStart();
  if (S.gps.state === "off") setLocateState("on");
  acquireWakeLock();
  clearInterval(flushTimer);
  flushTimer = setInterval(flushLive, 20000);
  updateLiveChip();
  toast("Live sharing shuru");
}
export async function stopLive() {
  if (S.live) S.live.on = false;
  clearInterval(flushTimer);
  await db.kvSet("liveState", { on: false });
  await flushLive();
  if (!S.rec) releaseWakeLock();
  updateLiveChip();
  toast("Live sharing band");
}
export async function resumeLiveIfOn() {
  const st = await db.kvGet("liveState", null);
  if (st?.on && S.settings.liveUrl && S.settings.liveName) {
    S.live = { on: true, trackId: st.trackId, sent: 0, queued: 0, lastQueued: 0, viewerLink: viewerLink(S.settings.liveUrl, S.settings.liveName) };
    gpsStart();
    clearInterval(flushTimer);
    flushTimer = setInterval(flushLive, 20000);
    updateLiveChip();
  }
  window.addEventListener("online", flushLive);
}

// ---------------------------------------------------------------- team view (followers)
export async function addTeamLayer(url, follow = null, zoom = true) {
  registerFor(url);
  const existing = S.ext.find((e) => e.cfg.kind === "team" && e.cfg.url === url);
  const where = `captured_at >= ${sqlTimestamp(new Date(Date.now() - 48 * 3600e3))}` + (follow ? ` AND user_name = '${String(follow).replace(/'/g, "''")}'` : "");
  if (existing?.layer) { existing.layer.definitionExpression = where; if (zoom) zoomTeam(existing.layer); return existing; }
  const layer = new FeatureLayer({
    url, title: follow ? `Live: ${follow}` : "Team live", outFields: ["*"], popupEnabled: false, refreshInterval: 0.5,
    definitionExpression: where,
    orderBy: [{ field: "captured_at", order: "ascending" }],
    renderer: {
      type: "simple",
      symbol: { type: "simple-marker", size: 8, color: [229, 72, 77, 0.85], outline: { color: [255, 255, 255, 1], width: 1.2 } },
      visualVariables: [{ type: "opacity", field: "captured_at", stops: [{ value: Date.now() - 6 * 3600e3, opacity: 0.25 }, { value: Date.now(), opacity: 1 }] }],
    },
    labelingInfo: [{ labelExpressionInfo: { expression: "$feature.user_name + TextFormatting.NewLine + Text($feature.captured_at, 'HH:mm')" }, symbol: { type: "text", color: [120, 20, 20, 1], haloColor: [255, 255, 255, 1], haloSize: 1.5, font: { size: 10, weight: "bold" } }, minScale: 100000 }],
  });
  const entry = { cfg: { id: `team-${uid().slice(0, 6)}`, kind: "team", url, title: layer.title, category: "data", follow }, layer, error: null };
  S.ext.push(entry);
  S.map.add(layer);
  orderLayers();
  await db.put("layers", entry.cfg);
  if (zoom) zoomTeam(layer);
  return entry;
}
async function zoomTeam(layer) {
  try {
    await layer.load();
    const q = layer.createQuery();
    q.orderByFields = ["captured_at DESC"]; q.num = 1; q.returnGeometry = true; q.outSpatialReference = WGS84;
    const r = await layer.queryFeatures(q);
    if (r.features[0]) {
      zoomTo(toView(r.features[0].geometry), 15);
      toast(`Aakhri location: ${fmtDate(r.features[0].attributes.captured_at)}`, false, 4000);
    }
  } catch (e) { toast(`Live layer error: ${e.message}`, true, 5000); }
}

export function openLivePanel(onBack = null) {
  const st = S.settings;
  const live = S.live;
  showSheet({
    title: "Live location sharing",
    tall: true,
    onBack,
    html: `
      <div class="note">WhatsApp ki tarah live location: aap ki GPS positions aap ki apni ArcGIS feature layer mein upload hoti hain. Network na ho to phone mein jama hoti hain aur network milte hi upload ho jati hain. Doston ko link bhejein, wo map par aap ka rasta dekh sakte hain.</div>
      ${live?.on ? `<div class="stats" style="margin-top:10px">
          <div class="stat"><b>${live.sent || 0}</b><small>Uploaded</small></div>
          <div class="stat"><b id="lvQ">…</b><small>Queue</small></div>
          <div class="stat"><b>${live.lastSent ? new Date(live.lastSent).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "—"}</b><small>Last sent</small></div></div>
          ${live.error ? `<div class="note warn" style="margin-top:8px">Upload error: ${esc(live.error)}</div>` : ""}` : ""}
      <div class="stack" style="margin-top:10px">
        <label class="field">Aap ka naam (doston ko yahi dikhega)<input type="text" id="lvName" value="${esc(st.liveName)}" placeholder="e.g. Arslan" /></label>
        <label class="field">Live feature layer URL<input type="url" id="lvUrl" value="${esc(st.liveUrl)}" placeholder="https://services.arcgis.com/…/FeatureServer/0" autocapitalize="off" autocorrect="off" /></label>
        <label class="field">Har kitne second baad position<select id="lvInt">${[10, 15, 30, 60, 120, 300].map((s) => `<option value="${s}" ${s === (st.liveInterval || 30) ? "selected" : ""}>${s < 60 ? `${s} sec` : `${s / 60} min`}</option>`).join("")}</select></label>
        <div class="note">${authStatusHtml()} <button class="btn sm" id="lvSign">Sign in</button></div>
        <div class="grid2">
          <button class="btn" id="lvTest">Service test</button>
          ${live?.on ? `<button class="btn danger solid" id="lvStop">Sharing band</button>` : `<button class="btn primary" id="lvStart">Sharing shuru</button>`}
        </div>
        <button class="btn" id="lvLink">Doston ko link bhejein (WhatsApp)</button>
        <button class="btn" id="lvTeam">Team ko map par dekhein</button>
      </div>
      <div class="sec">Layer kaise banayein (ek dafa)</div>
      <div class="muted">ArcGIS Online / Portal mein ek <b>hosted point feature layer</b> banayein (WGS 1984), editing ON (Add), aur apne doston/group ke saath share karein. Ye fields rakhein:</div>
      <table class="tbl" style="margin-top:6px"><thead><tr><th>Field</th><th>Type</th><th>Kya hai</th></tr></thead><tbody>${LIVE_FIELDS.map((f) => `<tr><td>${f[0]}</td><td>${f[1]}</td><td>${f[2]}</td></tr>`).join("")}</tbody></table>
      <div class="muted" style="margin-top:6px">Link sirf unhein kaam karega jinke paas is layer ka access ho (public layer, ya aap ke group/org ke log).</div>`,
    bind: async () => {
      const save = async () => {
        st.liveName = $("#lvName").value.trim();
        st.liveUrl = $("#lvUrl").value.trim().replace(/\/$/, "");
        st.liveInterval = +$("#lvInt").value;
        uploadLayer = null;
        await saveSettings();
      };
      ["#lvName", "#lvUrl", "#lvInt"].forEach((id) => ($(id).onchange = save));
      if ($("#lvQ")) $("#lvQ").textContent = (await db.keys("livequeue")).length;
      $("#lvSign").onclick = () => openSignIn(() => openLivePanel(onBack), () => openLivePanel(onBack));
      $("#lvTest").onclick = async () => {
        await save();
        if (!st.liveUrl) return toast("URL likhein", true);
        try {
          const r = await testLiveService();
          toast(r.missing.length ? `"${r.title}" mili, lekin ye fields nahi: ${r.missing.join(", ")}` : `"${r.title}" theek hai ✓`, !!r.missing.length, 6000);
        } catch (e) { toast(`Service error: ${e.message}`, true, 6000); }
      };
      $("#lvStart") && ($("#lvStart").onclick = async () => { await save(); await startLive(); openLivePanel(onBack); });
      $("#lvStop") && ($("#lvStop").onclick = async () => { await stopLive(); openLivePanel(onBack); });
      $("#lvLink").onclick = async () => {
        await save();
        if (!st.liveUrl || !st.liveName) return toast("Pehle naam aur URL likhein", true);
        const link = viewerLink(st.liveUrl, st.liveName);
        shareText(`🛰️ ${st.liveName} ki live location / track (GeoField):\n${link}\n\nLink kholne par map par mera rasta aur aakhri location dikhegi.`, "Live location");
      };
      $("#lvTeam").onclick = async () => {
        await save();
        if (!st.liveUrl) return toast("URL likhein", true);
        await addTeamLayer(st.liveUrl, null);
      };
    },
  });
}
