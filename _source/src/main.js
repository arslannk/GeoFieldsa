// GeoField — offline-first field data collection PWA (ArcGIS Maps SDK for JavaScript 5.2).
// All collected data is stored on the device in WGS 1984 (WKID 4326).
import "./config.js";
import "./style.css";
import "@arcgis/core/assets/esri/themes/light/view.css";
import "@arcgis/map-components/components/arcgis-map";

import esriConfig from "@arcgis/core/config.js";
import EsriMap from "@arcgis/core/Map.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import TileInfo from "@arcgis/core/layers/support/TileInfo.js";
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils.js";
import * as geodeticLengthOperator from "@arcgis/core/geometry/operators/geodeticLengthOperator.js";
import * as geodeticAreaOperator from "@arcgis/core/geometry/operators/geodeticAreaOperator.js";
import * as projectOperator from "@arcgis/core/geometry/operators/projectOperator.js";

import { db } from "./db.js";
import { S, WGS84, DEFAULT_SETTINGS, showSheet, closeSheet, highlight, zoomTo, toGeo, toView, geomCenter, coordText } from "./state.js";
import { $, $$, esc, toast, confirmDialog, fmtDate, fmtLength } from "./util.js";
import { loadAllFcs, fcOfLayer } from "./fclasses.js";
import { setupSketch, exitMode, openDrawPanel, openFeatureDetail, addPointAt } from "./features.js";
import { TRACK_FIELDS, loadTracks, startRecording, stopRecording, persistRec, onLocateClick, setLocateState, openTrackPanel, openTrackDetail, acquireWakeLock } from "./gps.js";
import { orderLayers, refreshSnapping, addExternal, addOfflineLayer, openToc } from "./layers.js";
import { loadPacks } from "./tiles.js";
import { openToolsPanel, onElevationTap, setCenterMode, updateCenterText } from "./tools.js";
import { openQueryPanel, setFilter } from "./query.js";
import { openMorePanel } from "./more.js";
import { onMapCompassClick, updateMapCompassNeedle, openCompass } from "./compass.js";
import { restoreAuth } from "./auth.js";
import { resumeLiveIfOn, addTeamLayer } from "./live.js";

// ------------------------------------------------------------------------------------------------
export function openExternalInfo(graphic, layer, onBack = null) {
  const L = layer || graphic.layer;
  const a = graphic.attributes || {};
  const fields = L?.fields || [];
  const rows = Object.keys(a).filter((k) => !k.startsWith("__")).map((k) => {
    const f = fields.find((x) => x.name === k);
    let v = a[k];
    if (f?.type === "date" && v != null) v = fmtDate(v);
    if (f?.domain?.type === "coded-value") v = f.domain.codedValues.find((c) => c.code === a[k])?.name ?? v;
    return `<dt>${esc(f?.alias || k)}</dt><dd>${esc(v ?? "—")}</dd>`;
  }).join("");
  const c = geomCenter(toGeo(graphic.geometry));
  showSheet({
    title: L?.title || "Feature",
    onBack,
    tall: true,
    html: `<dl class="kv">${rows || "<dt>Info</dt><dd>Attributes available nahi</dd>"}${c ? `<dt>Location</dt><dd>${esc(coordText(c.y, c.x))}</dd>` : ""}</dl>
      <div class="grid2" style="margin-top:12px"><button class="btn" id="xZoom">Zoom</button>
      <button class="btn" id="xNav">Compass se jayein</button>
      ${graphic.geometry?.type === "polyline" ? `<button class="btn" id="xProf">Elevation profile</button>` : ""}</div>`,
    bind: () => {
      $("#xZoom").onclick = () => zoomTo(toView(graphic.geometry));
      $("#xNav").onclick = () => openCompass({ target: { lon: c.x, lat: c.y, name: L?.title || "Feature" } });
      $("#xProf") && ($("#xProf").onclick = async () => { const { openProfile } = await import("./elevation.js"); openProfile(toGeo(graphic.geometry), L?.title || "Line"); });
    },
  });
}

// ------------------------------------------------------------------------------------------------
async function init() {
  S.settings = { ...DEFAULT_SETTINGS, ...(await db.kvGet("settings", {})) };
  if (S.settings.apiKey) esriConfig.apiKey = S.settings.apiKey;
  await restoreAuth();

  const savedBm = await db.kvGet("basemap", "satellite");
  S.currentBasemap = savedBm;
  const vp = await db.kvGet("viewpoint", { center: [46.6753, 24.7136], zoom: 11 });

  S.map = new EsriMap({ basemap: savedBm === "none" ? null : savedBm });
  const mapEl = $("#map");
  mapEl.map = S.map;
  mapEl.spatialReference = { wkid: 3857 };
  mapEl.center = vp.center;
  mapEl.zoom = vp.zoom;
  // Explicit Web Mercator LODs so zoom works even with no basemap (offline / Blank).
  mapEl.constraints = { lods: TileInfo.create({ spatialReference: { wkid: 3857 }, numLODs: 24 }).lods, snapToZoom: false, minZoom: 2, maxZoom: 23 };
  mapEl.popupDisabled = true;
  mapEl.attributionMode = "light";
  mapEl.background = { color: [238, 241, 236, 1] };
  await Promise.race([mapEl.viewOnReady(), new Promise((r) => setTimeout(r, 12000))]).catch((e) => console.warn("view", e));
  S.mapView = mapEl.view;
  S.view = S.mapView;

  await Promise.all([geodeticLengthOperator.geodeticLengthLoad(), geodeticAreaOperator.geodeticAreaLoad(), projectOperator.projectLoad()]).catch((e) => console.warn("operators", e));

  S.tracksLayer = new FeatureLayer({
    id: "my-tracks", title: "My Tracks", source: [], fields: TRACK_FIELDS, objectIdField: "OBJECTID", geometryType: "polyline",
    spatialReference: WGS84, outFields: ["*"], popupEnabled: false,
    renderer: { type: "simple", symbol: { type: "simple-line", width: 3, color: [192, 38, 211, 0.9], style: "short-dash" } },
  });
  S.map.add(S.tracksLayer);
  setupSketch();

  let pendingTrack = null;
  try {
    await loadAllFcs();
    pendingTrack = await loadTracks();
  } catch (e) { console.error(e); toast("Local data load error", true); }
  refreshSnapping();
  await loadPacks().catch((e) => console.warn(e));
  db.all("offline").then((recs) => recs.forEach((r) => addOfflineLayer(r).catch((e) => console.warn(e))));
  db.all("layers").then((cfgs) => cfgs.forEach((c) => addExternal(c, { persist: false, zoom: false })));
  orderLayers();

  bindUi();
  bindViewEvents(S.mapView);
  $("#splash").classList.add("hide");
  setTimeout(() => $("#splash").remove(), 400);

  // follow link: ?live=<layer url>&follow=<name>
  const qp = new URLSearchParams(location.search);
  if (qp.get("live")) {
    addTeamLayer(qp.get("live"), qp.get("follow")).catch((e) => toast(`Live link error: ${e.message}`, true, 6000));
    history.replaceState(null, "", location.pathname);
  }

  if (pendingTrack && pendingTrack.points?.length) {
    const ok = await confirmDialog("Adhoori track mili", `"${fmtLength(pendingTrack.distance_m)}" ki recording beech mein band ho gayi thi. Resume karein?`, "Resume");
    if (ok) startRecording({ ...pendingTrack, activeMs: pendingTrack.activeMs || 0 });
    else if (pendingTrack.points.length < 2) await db.del("tracks", pendingTrack.uid);
    else {
      S.rec = { ...pendingTrack, activeMs: pendingTrack.activeMs || 0, state: "paused", resumedAt: Date.now() };
      await stopRecording();
      if (S.rec) { await persistRec(true); S.rec = null; }
    }
  }
  resumeLiveIfOn();

  if ("serviceWorker" in navigator && import.meta.env.PROD) {
    navigator.serviceWorker.register("sw.js").catch((e) => console.warn("SW", e));
  }
}

function bindViewEvents(v) {
  v.on("click", async (e) => {
    if (S.mode === "elev-point") return onElevationTap(e.mapPoint);
    if (S.mode) return;
    const internal = new Set([S.sketchLayer, S.measureLayer, S.gpsLayer, S.liveTrackLayer, S.toolLayer]);
    try {
      const res = await v.hitTest(e);
      const hit = res.results.find((r) => r.type === "graphic" && r.graphic?.layer && !internal.has(r.graphic.layer));
      if (!hit) return;
      const g = hit.graphic;
      if (fcOfLayer(g.layer)) return openFeatureDetail(g.attributes.uid);
      if (g.layer === S.tracksLayer) return openTrackDetail(g.attributes.uid, null);
      const oidF = g.layer.objectIdField;
      if (oidF && g.attributes?.[oidF] != null) highlight(g.layer, [g.attributes[oidF]]);
      openExternalInfo(g, g.layer);
    } catch (err) { console.warn(err); }
  });
  v.on("drag", () => { if (S.gps.state === "follow") setLocateState("on"); });
  reactiveUtils.watch(() => v.center, updateCenterText);
  reactiveUtils.watch(() => (v.type === "3d" ? -(v.camera?.heading || 0) : v.rotation || 0), (r) => updateMapCompassNeedle(r || 0));
  let vpTimer;
  reactiveUtils.watch(() => v.stationary, (st) => {
    if (!st || S.is3D) return;
    clearTimeout(vpTimer);
    vpTimer = setTimeout(() => { const c = toGeo(v.center); db.kvSet("viewpoint", { center: [c.x, c.y], zoom: v.zoom }); }, 800);
  });
}

function bindUi() {
  $$("#bottomnav button").forEach((b) => (b.onclick = () => {
    const p = b.dataset.panel;
    if (S.mode) exitMode();
    if (S.panel === p) return closeSheet();
    ({ draw: openDrawPanel, tools: () => openToolsPanel(), track: openTrackPanel, layers: openToc, query: openQueryPanel, more: openMorePanel })[p]();
  }));
  $("#sheetClose").onclick = closeSheet;
  const zoomBy = (d) => S.view.goTo({ zoom: S.view.zoom + d }, { duration: 250 }).catch(() => {});
  $("#btnZoomIn").onclick = () => zoomBy(1);
  $("#btnZoomOut").onclick = () => zoomBy(-1);
  $("#btnLocate").onclick = onLocateClick;
  $("#btnCenter").onclick = () => setCenterMode($("#centerBox").hidden);
  $("#btnCompass").onclick = onMapCompassClick;
  $("#btnAddData").onclick = async () => { const { openAddData } = await import("./importers.js"); openAddData(); };
  $("#btnHome").onclick = async () => {
    const exts = [];
    for (const L of [...S.fcLayers.values(), S.tracksLayer]) {
      try { const r = await L.queryExtent(); if (r.count) exts.push(r.extent); } catch (e) { /* */ }
    }
    if (!exts.length) return toast("Abhi koi data nahi");
    zoomTo(exts.reduce((a, b) => a.union(b)));
  };
  $("#btnCopyCenter").onclick = async () => {
    try { await navigator.clipboard.writeText($("#centerText").textContent); toast("Copy ho gaya"); } catch (e) { toast("Copy nahi hua", true); }
  };
  $("#btnPointAtCenter").onclick = () => {
    const c = toGeo(S.view.center);
    setCenterMode(false);
    const pts = [...S.fcs.values()].filter((f) => f.geometryType === "point");
    if (!pts.length) return toast("Pehle ek Point feature class banayein", true);
    const fcId = S.lastPointFc && S.fcs.has(S.lastPointFc) ? S.lastPointFc : pts[0].id;
    addPointAt(fcId, c.x, c.y);
  };
  $("#btnUndo").onclick = () => S.svm.undo();
  $("#btnRedo").onclick = () => S.svm.redo();
  $("#btnCancelAction").onclick = () => {
    if (S.mode === "elev-point") { S.mode = null; $("#actionbar").hidden = true; return; }
    exitMode(true);
  };
  $("#btnFinish").onclick = () => S.svm.complete();
  $("#filterChip").onclick = () => { [...S.filters.keys()].forEach((l) => setFilter(l, null)); toast("Sab filters hat gaye"); };
  $("#liveChip").onclick = async () => { const { openLivePanel } = await import("./live.js"); openLivePanel(); };
  $("#btn3d").onclick = async () => {
    const { toggle3D } = await import("./elevation.js");
    if (S.mode) exitMode();
    closeSheet();
    toggle3D();
  };
  document.addEventListener("gf-viewchange", () => {
    if (S.is3D && S.sceneView && !S.sceneView.__gfBound) { S.sceneView.__gfBound = true; bindViewEvents(S.sceneView); }
    $("#btn3d").classList.toggle("active", S.is3D);
    $("#btn3d").textContent = S.is3D ? "2D" : "3D";
  });

  const net = () => ($("#netChip").hidden = navigator.onLine);
  window.addEventListener("online", net);
  window.addEventListener("offline", net);
  net();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && (S.rec || S.live?.on)) acquireWakeLock();
    if (document.visibilityState === "hidden" && S.rec) persistRec(true);
  });
  window.addEventListener("pagehide", () => S.rec && persistRec(true));
}

init().catch((e) => {
  console.error(e);
  const t = document.querySelector("#splash .splash-text");
  if (t) t.textContent = `Start error: ${e.message}`;
});
