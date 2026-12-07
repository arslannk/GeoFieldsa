// GPS position, heading marker, track recording, saved tracks.
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import Polyline from "@arcgis/core/geometry/Polyline.js";
import Circle from "@arcgis/core/geometry/Circle.js";
import { db, uid } from "./db.js";
import { S, WGS84, showSheet, saveSettings, highlight, zoomTo, toView, lineLength, shareDefault } from "./state.js";
import { $, $$, esc, toast, confirmDialog, promptDialog, fmtLength, fmtDuration, fmtDate, haversine, safeName, shareOrDownload } from "./util.js";
import { layerAdd, layerUpdate, layerDelete } from "./fclasses.js";
import { openFeatureForm } from "./features.js";
import { liveOnFix } from "./live.js";
import { trackToGpx, trackToKml, shareTrack } from "./share.js";

export function setLocateState(state) {
  S.gps.state = state;
  $("#btnLocate").dataset.state = state;
}
export function gpsStart() {
  if (S.gps.watchId != null) return;
  if (!navigator.geolocation) return toast("GPS available nahi", true);
  S.gps.centeredOnce = false;
  S.gps.watchId = navigator.geolocation.watchPosition(onPosition, onPositionError, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
  $("#gpsChip").hidden = false;
  $("#gpsChip").textContent = "GPS…";
}
export function gpsStop() {
  if (S.rec) return toast("Track recording chal rahi hai: pehle Stop karein", true);
  if (S.live?.on) return toast("Live sharing on hai: pehle band karein", true);
  if (S.gps.watchId != null) navigator.geolocation.clearWatch(S.gps.watchId);
  S.gps.watchId = null;
  S.gps.last = null;
  S.gpsLayer.removeAll();
  $("#gpsChip").hidden = true;
  setLocateState("off");
}
export function drawGpsMarker() {
  const last = S.gps.last;
  S.gpsLayer.removeAll();
  if (!last) return;
  const pt = new Point({ x: last.lon, y: last.lat, spatialReference: WGS84 });
  if (last.acc < 2000) {
    S.gpsLayer.add(new Graphic({
      geometry: new Circle({ center: pt, radius: last.acc, radiusUnit: "meters", geodesic: true, numberOfPoints: 48 }),
      symbol: { type: "simple-fill", color: [29, 111, 224, 0.12], outline: { color: [29, 111, 224, 0.5], width: 1 } },
    }));
  }
  const heading = S.heading ?? (last.heading != null && last.speed > 0.8 ? last.heading : null);
  if (heading != null) {
    S.gpsLayer.add(new Graphic({
      geometry: pt,
      symbol: { type: "simple-marker", style: "path", path: "M 0 -14 L 9 8 L 0 3 L -9 8 Z", size: 26, angle: heading, color: [29, 111, 224, 0.9], outline: { color: [255, 255, 255, 1], width: 2 } },
    }));
  } else {
    S.gpsLayer.add(new Graphic({ geometry: pt, symbol: { type: "simple-marker", size: 15, color: [29, 111, 224, 1], outline: { color: [255, 255, 255, 1], width: 3 } } }));
  }
}
function onPosition(p) {
  const c = p.coords;
  const last = { lon: c.longitude, lat: c.latitude, acc: c.accuracy, alt: c.altitude, altAcc: c.altitudeAccuracy, speed: c.speed, heading: c.heading, t: p.timestamp || Date.now() };
  S.gps.last = last;
  drawGpsMarker();
  const chip = $("#gpsChip");
  chip.textContent = `±${last.acc.toFixed(0)} m${last.speed != null && last.speed > 0.5 ? ` • ${(last.speed * 3.6).toFixed(1)} km/h` : ""}`;
  chip.classList.toggle("poor", last.acc > S.settings.maxAcc);
  const pt = new Point({ x: last.lon, y: last.lat, spatialReference: WGS84 });
  if (S.gps.state === "follow" || (S.gps.state === "on" && !S.gps.centeredOnce)) {
    S.gps.centeredOnce = true;
    S.view.goTo({ target: pt, zoom: Math.max(S.view.zoom || 17, 17) }, { duration: 400 }).catch(() => {});
  }
  if (S.rec) recordPoint(last);
  liveOnFix(last);
  document.dispatchEvent(new CustomEvent("gf-fix", { detail: last }));
}
export function onPositionError(err) {
  const msg = err.code === 1
    ? "Location permission band hai. iPhone Settings > Privacy > Location Services > Safari Websites > 'While Using' karein."
    : err.code === 3 ? "GPS signal timeout: khuli jagah par try karein" : "Location nahi mil rahi";
  toast(msg, true, 6000);
  if (err.code === 1) {
    S.gps.watchId != null && navigator.geolocation.clearWatch(S.gps.watchId);
    S.gps.watchId = null;
    $("#gpsChip").hidden = true;
    setLocateState("off");
  }
}
export function onLocateClick() {
  const st = S.gps.state;
  if (st === "off") { setLocateState("follow"); gpsStart(); }
  else if (st === "follow") setLocateState("on");
  else if (S.rec || S.live?.on) { setLocateState("follow"); if (S.gps.last) S.view.goTo({ target: new Point({ x: S.gps.last.lon, y: S.gps.last.lat, spatialReference: WGS84 }) }).catch(() => {}); }
  else gpsStop();
}
export function getCurrentFix(maxWaitMs = 20000) {
  return new Promise((resolve, reject) => {
    if (S.gps.last && Date.now() - S.gps.last.t < 5000 && S.gps.last.acc <= S.settings.maxAcc) return resolve(S.gps.last);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lon: p.coords.longitude, lat: p.coords.latitude, acc: p.coords.accuracy, alt: p.coords.altitude, t: Date.now() }),
      reject,
      { enableHighAccuracy: true, maximumAge: 0, timeout: maxWaitMs }
    );
  });
}

// ---------------------------------------------------------------- tracks
export const TRACK_FIELDS = [
  { name: "OBJECTID", type: "oid" },
  { name: "uid", type: "string", length: 64 },
  { name: "name", type: "string", length: 255 },
  { name: "started_at", type: "date" },
  { name: "ended_at", type: "date" },
  { name: "distance_m", type: "double" },
  { name: "duration_s", type: "double" },
  { name: "npoints", type: "integer" },
];
export function trackPolyline(points) {
  const segs = new Map();
  for (const p of points) {
    const seg = p[5] ?? 0;
    if (!segs.has(seg)) segs.set(seg, []);
    segs.get(seg).push([p[0], p[1]]);
  }
  return new Polyline({ paths: [...segs.values()].filter((s) => s.length > 1), spatialReference: WGS84 });
}
export function trackToGraphic(t) {
  return new Graphic({
    geometry: trackPolyline(t.points),
    attributes: { uid: t.uid, name: t.name, started_at: t.started_at, ended_at: t.ended_at, distance_m: t.distance_m, duration_s: t.duration_s, npoints: t.points.length },
  });
}
export async function loadTracks() {
  const tracks = await db.all("tracks");
  const done = tracks.filter((t) => t.status === "done" && t.points.length > 1);
  if (done.length) {
    const r = await S.tracksLayer.applyEdits({ addFeatures: done.map(trackToGraphic) });
    r.addFeatureResults.forEach((res, i) => S.oids.set(done[i].uid, { fcId: "tracks", oid: res.objectId }));
  }
  return tracks.find((t) => t.status === "recording");
}

export async function reloadTracks() {
  const ids = [...S.oids].filter(([, v]) => v.fcId === "tracks");
  if (ids.length) await S.tracksLayer.applyEdits({ deleteFeatures: ids.map(([, v]) => ({ objectId: v.oid })) });
  ids.forEach(([k]) => S.oids.delete(k));
  await loadTracks();
}

let recTimer = null;
let lastPersist = 0;
function recActiveSeconds(r) {
  return (r.activeMs + (r.state === "rec" ? Date.now() - r.resumedAt : 0)) / 1000;
}
export async function startRecording(resumeRec = null) {
  gpsStart();
  if (S.gps.state === "off") setLocateState("follow");
  S.rec = resumeRec
    ? { ...resumeRec, state: "rec", resumedAt: Date.now(), seg: (resumeRec.seg || 0) + 1 }
    : { uid: uid(), name: "", started_at: Date.now(), points: [], distance_m: 0, activeMs: 0, resumedAt: Date.now(), state: "rec", seg: 0, status: "recording", skipped: 0 };
  await persistRec(true);
  acquireWakeLock();
  clearInterval(recTimer);
  recTimer = setInterval(updateRecUi, 1000);
  updateRecUi();
  drawLiveTrack();
  toast("Track recording shuru");
}
function recordPoint(fix) {
  const r = S.rec;
  if (!r || r.state !== "rec") return;
  if (fix.acc > S.settings.maxAcc) { r.skipped++; return; }
  const prev = r.points[r.points.length - 1];
  if (prev && prev[5] === r.seg) {
    const d = haversine(prev[0], prev[1], fix.lon, fix.lat);
    if (d < S.settings.minDist) return;
    r.distance_m += d;
  }
  r.points.push([+fix.lon.toFixed(7), +fix.lat.toFixed(7), fix.t, +fix.acc.toFixed(1), fix.alt != null ? +fix.alt.toFixed(1) : null, r.seg]);
  drawLiveTrack();
  persistRec();
  if (S.panel === "track") renderTrackStats();
}
function drawLiveTrack() {
  S.liveTrackLayer.removeAll();
  if (!S.rec || S.rec.points.length < 2) return;
  S.liveTrackLayer.add(new Graphic({ geometry: trackPolyline(S.rec.points), symbol: { type: "simple-line", width: 4, color: [229, 72, 77, 0.95], cap: "round", join: "round" } }));
}
export async function persistRec(force = false) {
  if (!S.rec) return;
  if (!force && Date.now() - lastPersist < 8000) return;
  lastPersist = Date.now();
  const r = S.rec;
  await db.put("tracks", { uid: r.uid, name: r.name, started_at: r.started_at, points: r.points, distance_m: r.distance_m, activeMs: r.activeMs + (r.state === "rec" ? Date.now() - r.resumedAt : 0), seg: r.seg, status: "recording", skipped: r.skipped });
}
function pauseRecording() {
  const r = S.rec;
  if (!r || r.state !== "rec") return;
  r.activeMs += Date.now() - r.resumedAt;
  r.state = "paused";
  persistRec(true);
  updateRecUi();
}
function resumeRecording() {
  const r = S.rec;
  if (!r || r.state !== "paused") return;
  r.state = "rec";
  r.seg++;
  r.resumedAt = Date.now();
  updateRecUi();
}
export async function stopRecording() {
  const r = S.rec;
  if (!r) return;
  if (r.state === "rec") { r.activeMs += Date.now() - r.resumedAt; r.state = "paused"; }
  if (r.points.length < 2) {
    if (!(await confirmDialog("Track bahut chhota hai", "2 se kam points record hue. Discard kar dein?", "Discard", true))) { resumeRecording(); return; }
    await db.del("tracks", r.uid);
    endRecUi();
    return;
  }
  const def = `Track ${new Date(r.started_at).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}`;
  const name = await promptDialog("Track ka naam", def);
  if (name === null) { resumeRecording(); return; }
  const t = {
    uid: r.uid, name: name.trim() || def, started_at: r.started_at, ended_at: Date.now(), duration_s: r.activeMs / 1000,
    distance_m: lineLength(trackPolyline(r.points)) || r.distance_m, points: r.points, status: "done", shared: shareDefault("track"),
  };
  await db.put("tracks", t);
  await layerAdd("tracks", trackToGraphic(t), t.uid);
  endRecUi();
  toast(`Track save: ${fmtLength(t.distance_m)}`);
  if (S.panel === "track") openTrackPanel();
}
function endRecUi() {
  S.rec = null;
  clearInterval(recTimer);
  S.liveTrackLayer.removeAll();
  if (!S.live?.on) releaseWakeLock();
  $("#recChip").hidden = true;
  if (S.panel === "track") openTrackPanel();
}
function updateRecUi() {
  const r = S.rec;
  if (!r) return;
  $("#recChip").hidden = false;
  $("#recChip").classList.toggle("paused", r.state === "paused");
  $("#recText").textContent = `${r.state === "paused" ? "Paused" : "REC"} ${fmtDuration(recActiveSeconds(r))} • ${fmtLength(r.distance_m)}`;
  if (S.panel === "track") renderTrackStats();
}
export async function acquireWakeLock() {
  try {
    if ("wakeLock" in navigator && !S.wakeLock) {
      S.wakeLock = await navigator.wakeLock.request("screen");
      S.wakeLock.addEventListener("release", () => (S.wakeLock = null));
    }
  } catch (e) { /* not supported */ }
}
export function releaseWakeLock() {
  S.wakeLock?.release().catch(() => {});
  S.wakeLock = null;
}

export async function openTrackPanel() {
  const tracks = (await db.all("tracks")).filter((t) => t.status === "done").sort((a, b) => b.started_at - a.started_at);
  showSheet({
    title: "GPS Track",
    panel: "track",
    tall: true,
    html: `
      <div class="stats" id="trStats"></div>
      <div class="grid2" style="margin-top:10px" id="trButtons"></div>
      <div class="grid2" style="margin-top:8px">
        <button class="btn" id="trLive">${S.live?.on ? "Live sharing: ON" : "Live location share"}</button>
        <button class="btn" id="trSos">Meri location bhejein</button>
      </div>
      <div class="note warn" style="margin-top:10px">iPhone par web app screen lock ya doosri app khulne par GPS rok deti hai. Recording ke dauran app khuli rakhein (screen auto-lock app khud rok degi jahan supported ho).</div>
      <div class="sec">Recording settings</div>
      <div class="grid2">
        <label class="field">Min distance (m)<input type="number" id="trMin" min="0" step="1" value="${S.settings.minDist}" /></label>
        <label class="field">Max GPS error (m)<input type="number" id="trAcc" min="5" step="5" value="${S.settings.maxAcc}" /></label>
      </div>
      <div class="sec">Saved tracks (${tracks.length})</div>
      <div class="list">${tracks.map((t) => `
        <div class="item tap" data-uid="${esc(t.uid)}">
          <div class="body"><div class="t">${esc(t.name)}</div><div class="s">${t._remote ? `👥 ${esc(t._ownerName || "Team")} • ` : t.shared ? "Shared • " : ""}${fmtDate(t.started_at)} • ${fmtLength(t.distance_m)} • ${fmtDuration(t.duration_s)}</div></div>
          <button class="btn sm" data-act="share">Share</button>
          <button class="btn sm" data-act="menu">•••</button>
        </div>`).join("") || `<div class="item"><div class="muted">Abhi koi track nahi.</div></div>`}</div>
      ${tracks.length ? `<button class="btn" id="trGpxAll" style="width:100%;margin-top:8px">Sab tracks GPX export</button>` : ""}`,
    bind: (el) => {
      renderTrackStats();
      const saveRecSettings = async () => {
        S.settings.minDist = Math.max(0, +$("#trMin").value || 0);
        S.settings.maxAcc = Math.max(5, +$("#trAcc").value || 30);
        await saveSettings();
      };
      $("#trMin").onchange = saveRecSettings;
      $("#trAcc").onchange = saveRecSettings;
      $("#trLive").onclick = async () => { const { openLivePanel } = await import("./live.js"); openLivePanel(openTrackPanel); };
      $("#trSos").onclick = async () => {
        const { shareMyLocation } = await import("./share.js");
        shareMyLocation();
      };
      $$(".item[data-uid]", el).forEach((it) => {
        const t = tracks.find((x) => x.uid === it.dataset.uid);
        it.onclick = (e) => {
          const act = e.target.closest("[data-act]")?.dataset.act;
          if (act === "share") return shareTrack(t);
          if (act === "menu") return openTrackDetail(t.uid);
          zoomToTrack(t);
        };
      });
      $("#trGpxAll") && ($("#trGpxAll").onclick = () => shareOrDownload(new Blob([trackToGpx(tracks)], { type: "application/gpx+xml" }), `GeoField_tracks.gpx`));
    },
  });
}
function renderTrackStats() {
  const box = $("#trStats");
  if (!box) return;
  const r = S.rec;
  box.innerHTML = `
    <div class="stat"><b>${r ? fmtDuration(recActiveSeconds(r)) : "0:00"}</b><small>Time</small></div>
    <div class="stat"><b>${r ? fmtLength(r.distance_m) : "0 m"}</b><small>Distance</small></div>
    <div class="stat"><b>${r ? r.points.length : 0}</b><small>Points</small></div>`;
  const btns = $("#trButtons");
  if (!btns) return;
  const want = r ? r.state : "idle";
  if (btns.dataset.state === want) return;
  btns.dataset.state = want;
  if (!r) {
    btns.innerHTML = `<button class="btn primary" id="trStart" style="grid-column:1/-1">Recording start</button>`;
    $("#trStart").onclick = () => startRecording();
  } else {
    btns.innerHTML = `${r.state === "rec" ? `<button class="btn" id="trPause">Pause</button>` : `<button class="btn primary" id="trResume">Resume</button>`}
      <button class="btn danger solid" id="trStop">Stop & save</button>`;
    $("#trPause") && ($("#trPause").onclick = pauseRecording);
    $("#trResume") && ($("#trResume").onclick = resumeRecording);
    $("#trStop").onclick = stopRecording;
  }
}
export function zoomToTrack(t) {
  const ref = S.oids.get(t.uid);
  if (ref) highlight(S.tracksLayer, [ref.oid]);
  zoomTo(toView(trackPolyline(t.points)));
}
export async function openTrackDetail(trackUid, onBack = openTrackPanel) {
  const t = await db.get("tracks", trackUid);
  if (!t) return;
  const avg = t.duration_s > 0 ? (t.distance_m / t.duration_s) * 3.6 : 0;
  const alts = t.points.map((p) => p[4]).filter((a) => a != null);
  const ro = !!t._remote;
  showSheet({
    title: t.name,
    onBack,
    html: `
      ${ro ? `<div class="note">👥 <b>${esc(t._ownerName || "Team member")}</b> ka shared track (read-only).</div>` : ""}
      <dl class="kv">
        <dt>Start</dt><dd>${fmtDate(t.started_at)}</dd><dt>End</dt><dd>${fmtDate(t.ended_at)}</dd>
        <dt>Distance</dt><dd>${fmtLength(t.distance_m)}</dd><dt>Duration</dt><dd>${fmtDuration(t.duration_s)}</dd>
        <dt>Avg speed</dt><dd>${avg.toFixed(1)} km/h</dd><dt>Points</dt><dd>${t.points.length}</dd>
        ${alts.length ? `<dt>GPS altitude</dt><dd>${Math.min(...alts).toFixed(0)} – ${Math.max(...alts).toFixed(0)} m</dd>` : ""}
      </dl>
      <div class="grid2" style="margin-top:12px">
        <button class="btn primary" id="tShare">Share (WhatsApp…)</button>
        <button class="btn" id="tZoom">Zoom</button>
        <button class="btn" id="tProfile">Elevation profile</button>
        <button class="btn" id="tKml">KML export</button>
        <button class="btn" id="tGpx">GPX export</button>
        <button class="btn" id="tLine">Line feature banayein</button>
        ${ro ? "" : `<button class="btn" id="tRename">Rename</button>
        <button class="btn danger" id="tDel">Delete</button>`}
      </div>
      ${ro ? "" : `<label class="row" style="margin-top:12px"><label class="switch"><input type="checkbox" id="tTeam" ${t.shared ? "checked" : ""}><span></span></label><span>Team ke saath share (sab members ke map par)</span></label>`}`,
    bind: () => {
      zoomToTrack(t);
      $("#tShare").onclick = () => shareTrack(t);
      $("#tZoom").onclick = () => zoomToTrack(t);
      $("#tProfile").onclick = async () => { const { openProfileForTrack } = await import("./elevation.js"); openProfileForTrack(t, () => openTrackDetail(t.uid, onBack)); };
      $("#tGpx").onclick = () => shareOrDownload(new Blob([trackToGpx([t])], { type: "application/gpx+xml" }), `${safeName(t.name)}.gpx`);
      $("#tKml").onclick = () => shareOrDownload(new Blob([trackToKml([t])], { type: "application/vnd.google-earth.kml+xml" }), `${safeName(t.name)}.kml`);
      $("#tLine").onclick = async () => {
        const lineFcs = [...S.fcs.values()].filter((f) => f.geometryType === "polyline" && !f._remote);
        if (!lineFcs.length) return toast("Pehle ek Line feature class banayein", true);
        const fcId = lineFcs.length === 1 ? lineFcs[0].id : await pickFc(lineFcs);
        if (fcId) openFeatureForm({ isNew: true, fcId, geometry: trackPolyline(t.points) });
      };
      if (ro) return;
      $("#tTeam").onchange = async (e) => {
        const cur = await db.get("tracks", t.uid);
        cur.shared = e.target.checked;
        await db.put("tracks", cur);
        t.shared = cur.shared;
        toast(cur.shared ? "Track team ke saath share hoga" : "Track private");
      };
      $("#tRename").onclick = async () => {
        const n = await promptDialog("Naya naam", t.name);
        if (!n) return;
        t.name = n.trim();
        await db.put("tracks", t);
        await layerUpdate("tracks", trackToGraphic(t), t.uid);
        openTrackDetail(t.uid, onBack);
      };
      $("#tDel").onclick = async () => {
        if (!(await confirmDialog("Track delete?", t.name, "Delete", true))) return;
        await layerDelete(t.uid);
        await db.del("tracks", t.uid);
        openTrackPanel();
      };
    },
  });
}
async function pickFc(list) {
  const { choiceDialog } = await import("./util.js");
  return choiceDialog("Feature class chunein", list.map((f) => ({ label: f.name, value: f.id })));
}
