// Shared app state + core helpers used by every module.
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils.js";
import * as geodeticLengthOperator from "@arcgis/core/geometry/operators/geodeticLengthOperator.js";
import * as geodeticAreaOperator from "@arcgis/core/geometry/operators/geodeticAreaOperator.js";
import * as projectOperator from "@arcgis/core/geometry/operators/projectOperator.js";
import * as labelPointOperator from "@arcgis/core/geometry/operators/labelPointOperator.js";
import Polyline from "@arcgis/core/geometry/Polyline.js";
import { $, $$, fmtCoord } from "./util.js";
import { db, DEFAULT_CATEGORIES, DEFAULT_STATUSES } from "./db.js";

export const APP_VERSION = "4.0.0";
export const WGS84 = { wkid: 4326 };

export const S = {
  map: null, view: null, mapView: null, sceneView: null, svm: null,
  fcs: new Map(),          // fcId -> feature class definition
  fcLayers: new Map(),     // fcId -> client-side FeatureLayer
  tracksLayer: null,
  sketchLayer: null, measureLayer: null, gpsLayer: null, liveTrackLayer: null, toolLayer: null,
  mode: null, editing: null,
  oids: new Map(),         // feature/track uid -> { fcId|'tracks', oid }
  settings: null,
  gps: { watchId: null, last: null, state: "off", centeredOnce: false },
  heading: null,           // device compass heading (deg, true north if declination set)
  rec: null, wakeLock: null,
  ext: [], offline: [], packs: [],
  hl: null, panel: null,
  q: { key: null, where: "", inExtent: false, lastField: null },
  filters: new Map(),
  objectUrls: [], pendingUrls: [],
  lastValues: new Map(),   // fcId -> last entered attributes
  is3D: false,
};
window.GeoField = S; // handy for debugging from Safari Web Inspector

export const DEFAULT_SETTINGS = {
  coordFormat: "dd",
  minDist: 3,
  maxAcc: 30,
  apiKey: "",
  portalUrl: "https://www.arcgis.com",
  categories: [...DEFAULT_CATEGORIES],
  statuses: [...DEFAULT_STATUSES],
  labels: true,
  declination: 0,
  liveUrl: "",
  liveName: "",
  liveInterval: 30,
  exportUrl: "https://tiledbasemaps.arcgis.com/arcgis/rest/services/World_Imagery/MapServer",
  syncMedia: "auto",
  syncMediaDl: "auto",
  shareDefaults: { fc: false, track: false, bookmark: false, layer: false },
};

// team-sharing default for newly created things (Team sync → Default sharing)
export const shareDefault = (kind) => !!S.settings?.shareDefaults?.[kind];

export async function saveSettings() {
  await db.kvSet("settings", S.settings);
}

// ---------------- geometry ----------------
export function toGeo(g) {
  if (!g) return g;
  if (g.spatialReference?.isWGS84) return g;
  if (g.spatialReference?.isWebMercator) return webMercatorUtils.webMercatorToGeographic(g);
  return projectOperator.projectExecute(g, WGS84);
}
export function toView(g) {
  const sr = S.view.spatialReference;
  if (!g || g.spatialReference?.equals(sr)) return g;
  if (sr.isWebMercator && g.spatialReference?.isWGS84) return webMercatorUtils.geographicToWebMercator(g);
  if (sr.isWGS84 && g.spatialReference?.isWebMercator) return webMercatorUtils.webMercatorToGeographic(g);
  return projectOperator.projectExecute(g, sr);
}
export function measureOf(geoGeom) {
  const out = { length_m: null, area_m2: null };
  if (!geoGeom) return out;
  try {
    if (geoGeom.type === "polyline") out.length_m = geodeticLengthOperator.geodeticLengthExecute(geoGeom, { unit: "meters" });
    if (geoGeom.type === "polygon") {
      out.area_m2 = Math.abs(geodeticAreaOperator.geodeticAreaExecute(geoGeom, { unit: "square-meters" }));
      const ring = new Polyline({ paths: geoGeom.rings, spatialReference: geoGeom.spatialReference });
      out.length_m = geodeticLengthOperator.geodeticLengthExecute(ring, { unit: "meters" });
    }
  } catch (e) {
    console.warn("measure failed", e);
  }
  return out;
}
export function lineLength(geoLine) {
  try { return geodeticLengthOperator.geodeticLengthExecute(geoLine, { unit: "meters" }); } catch (e) { return 0; }
}
export function geomCenter(g) {
  if (!g) return null;
  if (g.type === "point") return g;
  if (g.type === "polygon") {
    try { return labelPointOperator.labelPointExecute(g); } catch (e) { return g.extent?.center || null; }
  }
  if (g.type === "polyline" && g.paths?.[0]?.length) {
    const p = g.paths[0][Math.floor(g.paths[0].length / 2)];
    return g.getPoint(0, Math.floor(g.paths[0].length / 2)) || g.extent?.center || { x: p[0], y: p[1] };
  }
  return g.extent?.center || null;
}
export async function zoomTo(target, zoomForPoint = 18) {
  try {
    if (!target) return;
    if (target.type === "point") await S.view.goTo({ target, zoom: Math.max(S.view.zoom, zoomForPoint) });
    else {
      const ext = target.extent || target;
      if (ext.width === 0 && ext.height === 0) await S.view.goTo({ target: ext.center, zoom: zoomForPoint });
      else await S.view.goTo(ext.clone().expand(1.4));
    }
  } catch (e) {
    if (e?.name !== "AbortError" && e?.name !== "view:goto-interrupted") console.warn(e);
  }
}
export function coordText(lat, lon) {
  return fmtCoord(lat, lon, S.settings.coordFormat);
}

// ---------------- bottom sheet ----------------
let onSheetClose = [];
export function showSheet({ title, html, bind, tall = false, panel = null, onBack = null }) {
  revokeObjectUrls();
  S.objectUrls = S.pendingUrls;
  S.pendingUrls = [];
  runSheetCloseHooks();
  $("#sheetTitle").textContent = title;
  $("#sheetBody").innerHTML = html;
  $("#sheet").classList.toggle("tall", tall);
  $("#sheet").classList.add("open");
  $("#sheet").setAttribute("aria-hidden", "false");
  $("#sheetBack").hidden = !onBack;
  $("#sheetBack").onclick = onBack;
  $("#sheetBody").scrollTop = 0;
  S.panel = panel;
  $$("#bottomnav button").forEach((b) => b.classList.toggle("on", b.dataset.panel === panel));
  bind && bind($("#sheetBody"));
}
export function onNextSheetClose(fn) {
  onSheetClose.push(fn);
}
function runSheetCloseHooks() {
  const hooks = onSheetClose;
  onSheetClose = [];
  hooks.forEach((f) => { try { f(); } catch (e) { console.warn(e); } });
}
export function closeSheet() {
  $("#sheet").classList.remove("open");
  $("#sheet").setAttribute("aria-hidden", "true");
  S.panel = null;
  $$("#bottomnav button").forEach((b) => b.classList.remove("on"));
  clearHighlight();
  revokeObjectUrls();
  S.pendingUrls.forEach((u) => URL.revokeObjectURL(u));
  S.pendingUrls = [];
  runSheetCloseHooks();
}
function revokeObjectUrls() {
  S.objectUrls.forEach((u) => URL.revokeObjectURL(u));
  S.objectUrls = [];
}
export function objUrl(blob) {
  const u = URL.createObjectURL(blob);
  S.pendingUrls.push(u);
  return u;
}

// ---------------- highlight ----------------
export function clearHighlight() {
  S.hl?.remove();
  S.hl = null;
}
export async function highlight(layer, oids) {
  clearHighlight();
  try {
    const lv = await S.view.whenLayerView(layer);
    S.hl = lv.highlight(oids);
  } catch (e) { /* layer view not available */ }
}

export function stamp() {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
}

export async function requestPersist() {
  try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch (e) { /* */ }
}
