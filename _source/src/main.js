// GeoField — offline-first field data collection PWA (ArcGIS Maps SDK for JavaScript 5.2).
// All collected data is stored on the device in WGS 1984 (WKID 4326).
import "./config.js";
import "./style.css";
import "@arcgis/core/assets/esri/themes/light/view.css";

import esriConfig from "@arcgis/core/config.js";
import EsriMap from "@arcgis/core/Map.js";
import "@arcgis/map-components/components/arcgis-map";
import Graphic from "@arcgis/core/Graphic.js";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import GeoJSONLayer from "@arcgis/core/layers/GeoJSONLayer.js";
import Layer from "@arcgis/core/layers/Layer.js";
import TileLayer from "@arcgis/core/layers/TileLayer.js";
import ImageryLayer from "@arcgis/core/layers/ImageryLayer.js";
import WMTSLayer from "@arcgis/core/layers/WMTSLayer.js";
import WMSLayer from "@arcgis/core/layers/WMSLayer.js";
import Field from "@arcgis/core/layers/support/Field.js";
import RasterFunction from "@arcgis/core/layers/support/RasterFunction.js";
import * as rendererJsonUtils from "@arcgis/core/renderers/support/jsonUtils.js";
import SketchViewModel from "@arcgis/core/widgets/Sketch/SketchViewModel.js";
import Point from "@arcgis/core/geometry/Point.js";
import Polyline from "@arcgis/core/geometry/Polyline.js";
import Circle from "@arcgis/core/geometry/Circle.js";
import Extent from "@arcgis/core/geometry/Extent.js";
import * as geomJsonUtils from "@arcgis/core/geometry/support/jsonUtils.js";
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils.js";
import * as geodeticLengthOperator from "@arcgis/core/geometry/operators/geodeticLengthOperator.js";
import * as geodeticAreaOperator from "@arcgis/core/geometry/operators/geodeticAreaOperator.js";
import * as projectOperator from "@arcgis/core/geometry/operators/projectOperator.js";
import * as labelPointOperator from "@arcgis/core/geometry/operators/labelPointOperator.js";
import TileInfo from "@arcgis/core/layers/support/TileInfo.js";
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils.js";
import JSZip from "jszip";

import { db, uid } from "./db.js";
import {
  $, $$, esc, toast, confirmDialog, promptDialog, infoDialog, fmtLength, fmtArea, fmtDuration, fmtDate, fmtBytes,
  fmtCoord, haversine, sqlTimestamp, safeName, extFromMime, shareOrDownload,
} from "./util.js";

const APP_VERSION = "1.0.0";
const WGS84 = { wkid: 4326 };

// ------------------------------------------------------------------------------------------------
// State
// ------------------------------------------------------------------------------------------------
const S = {
  map: null, view: null, svm: null,
  my: {},               // point / polyline / polygon / tracks client-side FeatureLayers
  sketchLayer: null, measureLayer: null, gpsLayer: null, liveTrackLayer: null,
  mode: null,           // draw-point | draw-polyline | draw-polygon | measure-distance | measure-area | edit-geom
  editing: null,        // { uid } when editing a feature's shape
  oids: new Map(),      // feature/track uid -> { key, oid }
  settings: null,
  gps: { watchId: null, last: null, state: "off", centeredOnce: false },
  rec: null,            // active track recording
  wakeLock: null,
  ext: [],              // external ArcGIS layers: { cfg, layer, error }
  offline: [],          // offline copies / imported GeoJSON: { rec, layer }
  hl: null,             // highlight handle
  panel: null,
  q: { key: "point", where: "", inExtent: false, lastField: null },
  filters: new Map(),   // layer -> where
  objectUrls: [],
  pendingUrls: [],
};

const DEFAULT_SETTINGS = {
  coordFormat: "dd",
  minDist: 3,
  maxAcc: 30,
  apiKey: "",
  portalUrl: "https://www.arcgis.com",
  categories: ["Building", "Road", "Utility", "Landmark", "Boundary", "Other"],
  statuses: ["New", "Pending", "Verified", "Issue"],
  labels: true,
};

const BASEMAPS = [
  { id: "satellite", name: "Imagery", sw: "linear-gradient(135deg,#4b5a3a,#8a7f5c 55%,#33402c)" },
  { id: "hybrid", name: "Hybrid", sw: "linear-gradient(135deg,#4b5a3a,#8a7f5c),repeating-linear-gradient(45deg,transparent 0 9px,#fff6 9px 11px)" },
  { id: "topo-vector", name: "Topographic", sw: "linear-gradient(135deg,#e9efd9,#cfe0b8 60%,#f3e6c8)" },
  { id: "streets-vector", name: "Streets", sw: "linear-gradient(135deg,#f4f1ea,#fde3a7 50%,#f4f1ea)" },
  { id: "streets-navigation-vector", name: "Navigation", sw: "linear-gradient(135deg,#eef2f6,#ffd27a 50%,#eef2f6)" },
  { id: "gray-vector", name: "Light gray", sw: "linear-gradient(135deg,#f2f2f2,#d6d6d6)" },
  { id: "dark-gray-vector", name: "Dark gray", sw: "linear-gradient(135deg,#3a3a3a,#1f1f1f)" },
  { id: "osm", name: "OpenStreetMap", sw: "linear-gradient(135deg,#f2efe9,#aad3df 60%,#cdebb0)" },
  { id: "terrain", name: "Terrain", sw: "linear-gradient(135deg,#d8d2c4,#a59c88)" },
  { id: "none", name: "Blank", sw: "repeating-linear-gradient(45deg,#fff 0 8px,#eee 8px 16px)" },
];

const IMAGERY_PRESETS = [
  { title: "Esri World Imagery", kind: "tile", url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer", note: "Public tiled imagery" },
  { title: "World Imagery (Clarity)", kind: "tile", url: "https://clarity.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer", note: "Sharper, recent imagery where available" },
  { title: "Landsat Multispectral", kind: "imagery", url: "https://landsat2.arcgis.com/arcgis/rest/services/Landsat/MS/ImageServer", note: "Living Atlas image service, raster functions (NDVI etc.)" },
  { title: "Sentinel-2 Views", kind: "imagery", url: "https://sentinel.arcgis.com/arcgis/rest/services/Sentinel2/ImageServer", note: "Living Atlas, may ask for ArcGIS sign-in" },
];

const STATUS_COLORS = { New: [37, 99, 235], Pending: [217, 119, 6], Verified: [5, 150, 105], Issue: [220, 38, 38] };
const MY_KEYS = ["point", "polyline", "polygon"];
const KEY_LABEL = { point: "Points", polyline: "Lines", polygon: "Polygons", tracks: "Tracks" };

// ------------------------------------------------------------------------------------------------
// Geometry helpers
// ------------------------------------------------------------------------------------------------
function toGeo(g) {
  if (!g) return g;
  if (g.spatialReference?.isWGS84) return g;
  if (g.spatialReference?.isWebMercator) return webMercatorUtils.webMercatorToGeographic(g);
  return projectOperator.projectExecute(g, WGS84);
}
function toView(g) {
  const sr = S.view.spatialReference;
  if (!g || g.spatialReference?.equals(sr)) return g;
  if (sr.isWebMercator && g.spatialReference?.isWGS84) return webMercatorUtils.geographicToWebMercator(g);
  return projectOperator.projectExecute(g, sr);
}
function measureOf(geoGeom) {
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
function geomCenter(g) {
  if (!g) return null;
  if (g.type === "point") return g;
  if (g.type === "polygon") {
    try { return labelPointOperator.labelPointExecute(g); } catch (e) { return g.extent?.center || null; }
  }
  return g.extent?.center || null;
}
async function zoomTo(target, zoomForPoint = 18) {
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
function coordText(lat, lon) {
  return fmtCoord(lat, lon, S.settings.coordFormat);
}

// ------------------------------------------------------------------------------------------------
// Bottom sheet
// ------------------------------------------------------------------------------------------------
function showSheet({ title, html, bind, tall = false, panel = null, onBack = null }) {
  revokeObjectUrls();
  S.objectUrls = S.pendingUrls;
  S.pendingUrls = [];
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
function closeSheet() {
  $("#sheet").classList.remove("open");
  $("#sheet").setAttribute("aria-hidden", "true");
  S.panel = null;
  $$("#bottomnav button").forEach((b) => b.classList.remove("on"));
  clearHighlight();
  revokeObjectUrls();
  stopAudioRecorder();
}
function revokeObjectUrls() {
  S.objectUrls.forEach((u) => URL.revokeObjectURL(u));
  S.objectUrls = [];
}
function objUrl(blob) {
  const u = URL.createObjectURL(blob);
  S.pendingUrls.push(u);
  return u;
}

// ------------------------------------------------------------------------------------------------
// My data layers (client-side FeatureLayers in WGS84)
// ------------------------------------------------------------------------------------------------
const FEATURE_FIELDS = [
  { name: "OBJECTID", type: "oid" },
  { name: "uid", type: "string", length: 64 },
  { name: "name", type: "string", length: 255 },
  { name: "category", type: "string", length: 100 },
  { name: "status", type: "string", length: 50 },
  { name: "notes", type: "string", length: 4000 },
  { name: "created_at", type: "date" },
  { name: "updated_at", type: "date" },
  { name: "length_m", type: "double" },
  { name: "area_m2", type: "double" },
  { name: "att_count", type: "integer" },
];
const TRACK_FIELDS = [
  { name: "OBJECTID", type: "oid" },
  { name: "uid", type: "string", length: 64 },
  { name: "name", type: "string", length: 255 },
  { name: "started_at", type: "date" },
  { name: "ended_at", type: "date" },
  { name: "distance_m", type: "double" },
  { name: "duration_s", type: "double" },
  { name: "npoints", type: "integer" },
];

function statusRenderer(kind) {
  const sym = (rgb) => {
    if (kind === "point") return { type: "simple-marker", style: "circle", size: 12, color: [...rgb, 1], outline: { color: [255, 255, 255, 1], width: 2 } };
    if (kind === "polyline") return { type: "simple-line", width: 3.5, color: [...rgb, 1], cap: "round", join: "round" };
    return { type: "simple-fill", color: [...rgb, 0.22], outline: { color: [...rgb, 1], width: 2.2 } };
  };
  return {
    type: "unique-value",
    field: "status",
    defaultSymbol: sym([71, 85, 105]),
    defaultLabel: "Other",
    uniqueValueInfos: Object.entries(STATUS_COLORS).map(([value, rgb]) => ({ value, label: value, symbol: sym(rgb) })),
  };
}
function labelInfo(kind) {
  return [{
    labelExpressionInfo: { expression: "$feature.name" },
    labelPlacement: kind === "point" ? "above-center" : kind === "polyline" ? "center-along" : "always-horizontal",
    minScale: 25000,
    symbol: { type: "text", color: [20, 32, 25, 1], haloColor: [255, 255, 255, 1], haloSize: 1.5, font: { size: 11, weight: "bold" } },
  }];
}
function createMyLayers() {
  for (const key of MY_KEYS) {
    S.my[key] = new FeatureLayer({
      id: `my-${key}`,
      title: `My ${KEY_LABEL[key]}`,
      source: [],
      fields: FEATURE_FIELDS,
      objectIdField: "OBJECTID",
      geometryType: key,
      spatialReference: WGS84,
      renderer: statusRenderer(key),
      labelingInfo: labelInfo(key),
      labelsVisible: S.settings.labels,
      outFields: ["*"],
      popupEnabled: false,
    });
  }
  S.my.tracks = new FeatureLayer({
    id: "my-tracks",
    title: "My Tracks",
    source: [],
    fields: TRACK_FIELDS,
    objectIdField: "OBJECTID",
    geometryType: "polyline",
    spatialReference: WGS84,
    renderer: { type: "simple", symbol: { type: "simple-line", width: 3, color: [192, 38, 211, 0.9], style: "short-dash" } },
    outFields: ["*"],
    popupEnabled: false,
  });
  S.map.addMany([S.my.polygon, S.my.tracks, S.my.polyline, S.my.point]);
}

function recToGraphic(rec, attCount = 0) {
  return new Graphic({
    geometry: geomJsonUtils.fromJSON(rec.geometry),
    attributes: {
      uid: rec.uid, name: rec.name || null, category: rec.category || null, status: rec.status || null, notes: rec.notes || null,
      created_at: rec.created_at, updated_at: rec.updated_at, length_m: rec.length_m ?? null, area_m2: rec.area_m2 ?? null, att_count: attCount,
    },
  });
}
function trackToGraphic(t) {
  return new Graphic({
    geometry: trackPolyline(t.points),
    attributes: {
      uid: t.uid, name: t.name, started_at: t.started_at, ended_at: t.ended_at, distance_m: t.distance_m, duration_s: t.duration_s, npoints: t.points.length,
    },
  });
}
function trackPolyline(points) {
  const segs = new Map();
  for (const p of points) {
    const seg = p[5] ?? 0;
    if (!segs.has(seg)) segs.set(seg, []);
    segs.get(seg).push([p[0], p[1]]);
  }
  return new Polyline({ paths: [...segs.values()].filter((s) => s.length > 1), spatialReference: WGS84 });
}

async function layerAdd(key, graphic, id) {
  const r = await S.my[key].applyEdits({ addFeatures: [graphic] });
  const res = r.addFeatureResults[0];
  if (res.error) throw res.error;
  S.oids.set(id, { key, oid: res.objectId });
}
async function layerUpdate(key, graphic, id) {
  const ref = S.oids.get(id);
  if (!ref) return layerAdd(key, graphic, id);
  graphic.attributes.OBJECTID = ref.oid;
  await S.my[key].applyEdits({ updateFeatures: [graphic] });
}
async function layerDelete(id) {
  const ref = S.oids.get(id);
  if (!ref) return;
  await S.my[ref.key].applyEdits({ deleteFeatures: [{ objectId: ref.oid }] });
  S.oids.delete(id);
}

async function loadMyData() {
  const [features, atts, tracks] = await Promise.all([db.all("features"), db.all("attachments"), db.all("tracks")]);
  const counts = {};
  atts.forEach((a) => (counts[a.featureUid] = (counts[a.featureUid] || 0) + 1));
  for (const key of MY_KEYS) {
    const recs = features.filter((f) => f.gtype === key);
    if (!recs.length) continue;
    const r = await S.my[key].applyEdits({ addFeatures: recs.map((rec) => recToGraphic(rec, counts[rec.uid] || 0)) });
    r.addFeatureResults.forEach((res, i) => S.oids.set(recs[i].uid, { key, oid: res.objectId }));
  }
  const done = tracks.filter((t) => t.status === "done" && t.points.length > 1);
  if (done.length) {
    const r = await S.my.tracks.applyEdits({ addFeatures: done.map(trackToGraphic) });
    r.addFeatureResults.forEach((res, i) => S.oids.set(done[i].uid, { key: "tracks", oid: res.objectId }));
  }
  return tracks.find((t) => t.status === "recording");
}

async function attCount(featureUid) {
  return db.countByIndex("attachments", "featureUid", featureUid);
}
async function refreshFeatureInLayer(rec) {
  await layerUpdate(rec.gtype, recToGraphic(rec, await attCount(rec.uid)), rec.uid);
}

// ------------------------------------------------------------------------------------------------
// Highlight
// ------------------------------------------------------------------------------------------------
function clearHighlight() {
  S.hl?.remove();
  S.hl = null;
}
async function highlight(layer, oids) {
  clearHighlight();
  try {
    const lv = await S.view.whenLayerView(layer);
    S.hl = lv.highlight(oids);
  } catch (e) { /* layer view not available */ }
}

// ------------------------------------------------------------------------------------------------
// Sketch: drawing, measuring, shape editing
// ------------------------------------------------------------------------------------------------
function setupSketch() {
  S.sketchLayer = new GraphicsLayer({ id: "sketch", listMode: "hide" });
  S.measureLayer = new GraphicsLayer({ id: "measure", listMode: "hide" });
  S.liveTrackLayer = new GraphicsLayer({ id: "live-track", listMode: "hide" });
  S.gpsLayer = new GraphicsLayer({ id: "gps", listMode: "hide" });
  S.map.addMany([S.liveTrackLayer, S.measureLayer, S.sketchLayer, S.gpsLayer]);

  S.svm = new SketchViewModel({
    view: S.view,
    layer: S.sketchLayer,
    updateOnGraphicClick: false,
    defaultUpdateOptions: { enableRotation: false, enableScaling: false, toggleToolOnClick: false },
    pointSymbol: { type: "simple-marker", style: "circle", size: 14, color: [31, 179, 107, 1], outline: { color: [255, 255, 255, 1], width: 2 } },
    polylineSymbol: { type: "simple-line", color: [31, 179, 107, 1], width: 3.5 },
    polygonSymbol: { type: "simple-fill", color: [31, 179, 107, 0.25], outline: { color: [31, 179, 107, 1], width: 2.5 } },
    snappingOptions: {
      enabled: true,
      featureSources: [{ layer: S.my.point }, { layer: S.my.polyline }, { layer: S.my.polygon }],
    },
  });

  S.svm.on("create", (e) => {
    if (!S.mode) return;
    if (e.state === "active" || e.state === "start") {
      if (S.mode.startsWith("measure")) showMeasureLive(e.graphic);
      else updateDrawInfo(e.graphic);
    } else if (e.state === "complete") {
      if (S.mode.startsWith("draw")) onDrawComplete(e.graphic);
      else if (S.mode.startsWith("measure")) onMeasureComplete(e.graphic);
    } else if (e.state === "cancel") {
      if (S.mode.startsWith("draw") || S.mode.startsWith("measure")) exitMode();
    }
  });
  S.svm.on("update", (e) => {
    if (S.mode !== "edit-geom" || e.state !== "complete") return;
    const g = e.graphics[0];
    if (e.aborted || !g) return exitMode(true);
    saveEditedGeometry(g.geometry);
  });
}

function setActionBar(info, { undo = true, finish = true } = {}) {
  $("#actionInfo").textContent = info;
  $("#btnUndo").hidden = !undo;
  $("#btnRedo").hidden = !undo;
  $("#btnFinish").hidden = !finish;
  $("#actionbar").hidden = false;
}
function hideActionBar() {
  $("#actionbar").hidden = true;
}

function startDraw(kind) {
  closeSheet();
  cancelSketch();
  S.mode = `draw-${kind}`;
  S.svm.layer = S.sketchLayer;
  S.svm.create(kind, { mode: "click" });
  const msg = { point: "Map par tap karein: point lag jayega", polyline: "Tap kar ke vertices lagayein, phir Finish", polygon: "Tap kar ke corners lagayein, phir Finish" }[kind];
  setActionBar(msg, { undo: kind !== "point", finish: kind !== "point" });
}
function updateDrawInfo(graphic) {
  const geo = toGeo(graphic?.geometry);
  if (!geo || geo.type === "point") return;
  const m = measureOf(geo);
  const t = geo.type === "polyline" ? `Length: ${fmtLength(m.length_m)}` : `Area: ${fmtArea(m.area_m2)}`;
  $("#actionInfo").textContent = `${t}  •  Finish dabayein`;
}
async function onDrawComplete(graphic) {
  const geo = toGeo(graphic.geometry);
  const kind = S.mode.replace("draw-", "");
  S.sketchLayer.removeAll();
  exitMode();
  if (!geo || (geo.type === "polyline" && !geo.paths?.[0]?.length) || (geo.type === "polygon" && !geo.rings?.[0]?.length)) return;
  openFeatureForm({ isNew: true, gtype: kind, geometry: geo });
}
async function addPointAt(lon, lat, extra = {}) {
  const geo = new Point({ x: lon, y: lat, spatialReference: WGS84 });
  openFeatureForm({ isNew: true, gtype: "point", geometry: geo, extra });
}

function startMeasure(kind) {
  closeSheet();
  cancelSketch();
  S.mode = `measure-${kind}`;
  S.svm.layer = S.measureLayer;
  S.svm.create(kind === "distance" ? "polyline" : "polygon", { mode: "click" });
  setActionBar(kind === "distance" ? "Points tap karein: distance live dikhegi" : "Corners tap karein: area live dikhega");
}
function measureText(geo) {
  const m = measureOf(geo);
  if (geo.type === "polyline") return `Distance: ${fmtLength(m.length_m)}`;
  return `Area: ${fmtArea(m.area_m2)}  •  Perimeter: ${fmtLength(m.length_m)}`;
}
function showMeasureLive(graphic) {
  const geo = toGeo(graphic?.geometry);
  if (geo) $("#actionInfo").textContent = measureText(geo);
}
function onMeasureComplete(graphic) {
  const geo = toGeo(graphic.geometry);
  const text = measureText(geo);
  const c = geomCenter(graphic.geometry);
  if (c) {
    S.measureLayer.add(new Graphic({
      geometry: c,
      symbol: { type: "text", text: text.replace("  •  ", "\n"), color: [20, 32, 25, 1], haloColor: [255, 255, 255, 1], haloSize: 2, font: { size: 12, weight: "bold" } },
    }));
  }
  exitMode();
  toast(text, false, 5000);
  openMeasurePanel(text);
}
function cancelSketch() {
  try { S.svm.cancel(); } catch (e) { /* idle */ }
}
function exitMode(restoreEditing = false) {
  const wasEditing = S.mode === "edit-geom" ? S.editing : null;
  S.mode = null;
  S.editing = null;
  cancelSketch();
  S.sketchLayer.removeAll();
  hideActionBar();
  if (wasEditing) {
    showLayerFeature(wasEditing.uid, true);
    if (restoreEditing) openFeatureDetail(wasEditing.uid);
  }
}

async function startEditGeometry(featureUid) {
  const rec = await db.get("features", featureUid);
  if (!rec) return;
  closeSheet();
  cancelSketch();
  S.mode = "edit-geom";
  S.editing = { uid: featureUid };
  S.svm.layer = S.sketchLayer;
  const sym = rec.gtype === "point" ? S.svm.pointSymbol : rec.gtype === "polyline" ? S.svm.polylineSymbol : S.svm.polygonSymbol;
  const g = new Graphic({ geometry: toView(geomJsonUtils.fromJSON(rec.geometry)), symbol: sym });
  S.sketchLayer.add(g);
  showLayerFeature(featureUid, false);
  await S.svm.update([g], { tool: rec.gtype === "point" ? "move" : "reshape" });
  setActionBar(rec.gtype === "point" ? "Point ko drag karein, phir Finish" : "Vertices drag/add karein, phir Finish");
}
function showLayerFeature(featureUid, visible) {
  const ref = S.oids.get(featureUid);
  if (!ref) return;
  const L = S.my[ref.key];
  const base = S.filters.get(L) || null;
  L.definitionExpression = visible ? base : `OBJECTID <> ${ref.oid}` + (base ? ` AND (${base})` : "");
}
async function saveEditedGeometry(geometry) {
  const featureUid = S.editing?.uid;
  const rec = featureUid && (await db.get("features", featureUid));
  S.mode = null;
  S.editing = null;
  S.sketchLayer.removeAll();
  hideActionBar();
  if (!rec) return;
  showLayerFeature(rec.uid, true);
  const geo = toGeo(geometry);
  rec.geometry = geo.toJSON();
  Object.assign(rec, measureOf(geo));
  rec.updated_at = Date.now();
  await db.put("features", rec);
  await refreshFeatureInLayer(rec);
  toast("Shape save ho gayi");
  openFeatureDetail(rec.uid);
}

// ------------------------------------------------------------------------------------------------
// Feature form + detail
// ------------------------------------------------------------------------------------------------
function openFeatureForm({ isNew, gtype, geometry, rec, extra = {} }) {
  const r = rec || { name: "", category: "", status: "New", notes: "" };
  const cats = S.settings.categories;
  const html = `
    <div class="stack">
      <label class="field">Name<input type="text" id="fName" value="${esc(r.name)}" placeholder="e.g. Masjid, Pole 14, Plot A" /></label>
      <label class="field">Category
        <input type="text" id="fCat" list="catList" value="${esc(r.category)}" placeholder="Choose or type" />
        <datalist id="catList">${cats.map((c) => `<option value="${esc(c)}">`).join("")}</datalist>
      </label>
      <div class="chips" id="catChips">${cats.map((c) => `<button type="button" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <label class="field">Status
        <select id="fStatus">${S.settings.statuses.map((s) => `<option ${s === r.status ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
      </label>
      <label class="field">Notes<textarea id="fNotes" placeholder="Observations…">${esc(r.notes)}</textarea></label>
      ${extra.accuracy ? `<div class="note">GPS accuracy: ±${extra.accuracy.toFixed(1)} m</div>` : ""}
      <div class="grid2">
        <button class="btn" id="fCancel">${isNew ? "Discard" : "Cancel"}</button>
        <button class="btn primary" id="fSave">Save</button>
      </div>
      ${isNew ? `<div class="muted">Save ke baad photo, video, audio attach kar sakte hain.</div>` : ""}
    </div>`;
  showSheet({
    title: isNew ? `New ${gtype === "point" ? "point" : gtype === "polyline" ? "line" : "polygon"}` : "Edit info",
    html,
    panel: "draw",
    bind: (el) => {
      $$("#catChips button", el).forEach((b) => (b.onclick = () => ($("#fCat").value = b.dataset.v)));
      $("#fCancel").onclick = () => (isNew ? closeSheet() : openFeatureDetail(rec.uid));
      $("#fSave").onclick = async () => {
        const vals = {
          name: $("#fName").value.trim(),
          category: $("#fCat").value.trim(),
          status: $("#fStatus").value,
          notes: $("#fNotes").value.trim(),
        };
        if (vals.category && !S.settings.categories.includes(vals.category)) {
          S.settings.categories.push(vals.category);
          await saveSettings();
        }
        let saved;
        if (isNew) {
          const now = Date.now();
          saved = { uid: uid(), gtype, geometry: geometry.toJSON(), ...vals, created_at: now, updated_at: now, ...measureOf(geometry) };
          if (extra.accuracy) saved.gps_accuracy = extra.accuracy;
          await db.put("features", saved);
          await layerAdd(gtype, recToGraphic(saved, 0), saved.uid);
          requestPersist();
          toast("Feature save ho gaya");
        } else {
          saved = { ...rec, ...vals, updated_at: Date.now() };
          await db.put("features", saved);
          await refreshFeatureInLayer(saved);
          toast("Update ho gaya");
        }
        openFeatureDetail(saved.uid);
      };
      if (isNew) setTimeout(() => $("#fName")?.focus(), 250);
    },
  });
}

async function openFeatureDetail(featureUid, { zoom = false } = {}) {
  const rec = await db.get("features", featureUid);
  if (!rec) return toast("Feature nahi mila", true);
  const geo = geomJsonUtils.fromJSON(rec.geometry);
  const c = geomCenter(geo);
  const atts = await db.byIndex("attachments", "featureUid", featureUid);
  atts.sort((a, b) => a.created - b.created);
  const typeLabel = { point: "Point", polyline: "Line", polygon: "Polygon" }[rec.gtype];
  const measures = rec.gtype === "polyline" ? `<dt>Length</dt><dd>${fmtLength(rec.length_m)}</dd>`
    : rec.gtype === "polygon" ? `<dt>Area</dt><dd>${fmtArea(rec.area_m2)}</dd><dt>Perimeter</dt><dd>${fmtLength(rec.length_m)}</dd>` : "";
  const html = `
    <div class="row" style="margin-bottom:8px"><span class="badge">${typeLabel}</span>${rec.status ? `<span class="badge ${esc(rec.status)}">${esc(rec.status)}</span>` : ""}${rec.category ? `<span class="badge">${esc(rec.category)}</span>` : ""}</div>
    <dl class="kv">
      ${rec.notes ? `<dt>Notes</dt><dd>${esc(rec.notes)}</dd>` : ""}
      ${measures}
      <dt>${rec.gtype === "point" ? "Location" : "Center"}</dt><dd>${c ? esc(coordText(c.y, c.x)) : "—"}</dd>
      ${rec.gps_accuracy ? `<dt>GPS acc.</dt><dd>±${rec.gps_accuracy.toFixed(1)} m</dd>` : ""}
      <dt>Created</dt><dd>${fmtDate(rec.created_at)}</dd>
      <dt>Updated</dt><dd>${fmtDate(rec.updated_at)}</dd>
    </dl>
    <div class="grid2" style="margin-top:12px">
      <button class="btn" id="dEdit">Edit info</button>
      <button class="btn" id="dShape">Edit shape</button>
      <button class="btn" id="dZoom">Zoom</button>
      <button class="btn danger" id="dDel">Delete</button>
    </div>
    <div class="sec">Attachments (${atts.length})</div>
    <div class="grid2">
      <button class="btn" id="aPhoto">Photo</button>
      <button class="btn" id="aVideo">Video</button>
      <button class="btn" id="aAudio">Audio record</button>
      <button class="btn" id="aFile">File / Gallery</button>
    </div>
    <div class="att" id="attList" style="margin-top:10px">
      ${atts.map((a) => attHtml(a)).join("") || `<div class="muted">Abhi koi attachment nahi.</div>`}
    </div>`;
  showSheet({
    title: rec.name || "(bina naam)",
    html,
    tall: true,
    panel: null,
    bind: (el) => {
      $("#dEdit").onclick = () => openFeatureForm({ isNew: false, gtype: rec.gtype, rec });
      $("#dShape").onclick = () => startEditGeometry(rec.uid);
      $("#dZoom").onclick = () => zoomTo(toView(geo));
      $("#dDel").onclick = async () => {
        if (!(await confirmDialog("Delete feature?", `"${rec.name || "bina naam"}" aur iske ${atts.length} attachments hamesha ke liye delete ho jayenge.`, "Delete", true))) return;
        await layerDelete(rec.uid);
        await Promise.all(atts.map((a) => db.del("attachments", a.id)));
        await db.del("features", rec.uid);
        closeSheet();
        toast("Delete ho gaya");
      };
      const pick = (inputId) => {
        const inp = $(inputId);
        inp.value = "";
        inp.onchange = async () => {
          const files = [...inp.files];
          try {
            for (const f of files) await addAttachment(rec.uid, f, f.name);
          } catch (e) {
            console.error(e);
            toast(`Attachment save nahi hua: ${e.message || e}`, true, 6000);
          }
          if (files.length) openFeatureDetail(rec.uid);
        };
        inp.click();
      };
      $("#aPhoto").onclick = () => pick("#inPhoto");
      $("#aVideo").onclick = () => pick("#inVideo");
      $("#aFile").onclick = () => pick("#inFile");
      $("#aAudio").onclick = () => openAudioRecorder(rec.uid);
      bindAttachmentList(el, rec.uid, atts);
    },
  });
  const ref = S.oids.get(rec.uid);
  if (ref) highlight(S.my[ref.key], [ref.oid]);
  if (zoom) zoomTo(toView(geo));
}

function attHtml(a) {
  const url = objUrl(a.blob);
  const t = a.type || "";
  let media = "";
  if (t.startsWith("image/")) media = `<img src="${url}" alt="" loading="lazy" />`;
  else if (t.startsWith("video/")) media = `<video src="${url}#t=0.1" controls playsinline preload="metadata"></video>`;
  else if (t.startsWith("audio/")) media = `<audio src="${url}" controls preload="metadata"></audio>`;
  return `<div class="att-item" data-id="${esc(a.id)}">${media}
    <div class="att-meta"><span class="grow">${esc(a.name)} • ${fmtBytes(a.size)}</span>
      <button class="btn sm" data-act="share">Share</button><button class="btn sm danger" data-act="del">Delete</button></div></div>`;
}
function bindAttachmentList(el, featureUid, atts) {
  $$(".att-item", el).forEach((item) => {
    const a = atts.find((x) => x.id === item.dataset.id);
    $("[data-act=share]", item).onclick = () => shareOrDownload(a.blob, a.name);
    $("[data-act=del]", item).onclick = async () => {
      if (!(await confirmDialog("Attachment delete?", a.name, "Delete", true))) return;
      await db.del("attachments", a.id);
      const rec = await db.get("features", featureUid);
      if (rec) await refreshFeatureInLayer(rec);
      openFeatureDetail(featureUid);
    };
  });
}
async function addAttachment(featureUid, blob, name) {
  const type = blob.type || "application/octet-stream";
  let fname = name || `file.${extFromMime(type)}`;
  if (/^image\.(jpe?g|png|heic)$/i.test(fname) || /^(capturedvideo|video)\.mov$/i.test(fname)) {
    const ts = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);
    fname = `${type.startsWith("video") ? "video" : "photo"}_${ts}.${fname.split(".").pop()}`;
  }
  await db.put("attachments", { id: uid(), featureUid, name: safeName(fname), type, size: blob.size, created: Date.now(), blob });
  const rec = await db.get("features", featureUid);
  if (rec) {
    rec.updated_at = Date.now();
    await db.put("features", rec);
    await refreshFeatureInLayer(rec);
  }
  requestPersist();
  toast(`Attach ho gaya (${fmtBytes(blob.size)})`);
}

// ------------------------------------------------------------------------------------------------
// Audio recorder
// ------------------------------------------------------------------------------------------------
let audioRec = null;
function stopAudioRecorder() {
  if (!audioRec) return;
  try { if (audioRec.mr.state !== "inactive") { audioRec.discard = true; audioRec.mr.stop(); } } catch (e) { /* */ }
  audioRec.stream.getTracks().forEach((t) => t.stop());
  clearInterval(audioRec.timer);
  audioRec = null;
}
function openAudioRecorder(featureUid) {
  showSheet({
    title: "Audio record",
    html: `<div class="recorder"><div class="time" id="arTime">0:00</div>
      <button class="rec-btn" id="arBtn" aria-label="Record"></button>
      <p class="muted" id="arHint">Record shuru karne ke liye button dabayein</p></div>`,
    onBack: () => { stopAudioRecorder(); openFeatureDetail(featureUid); },
    bind: () => {
      $("#arBtn").onclick = async () => {
        if (audioRec && audioRec.mr.state === "recording") {
          audioRec.mr.stop();
          return;
        }
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return toast("Is browser mein audio recording available nahi", true);
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mime = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((m) => MediaRecorder.isTypeSupported?.(m)) || "";
          const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
          const chunks = [];
          const started = Date.now();
          audioRec = { mr, stream, discard: false, timer: setInterval(() => ($("#arTime") && ($("#arTime").textContent = fmtDuration((Date.now() - started) / 1000))), 250) };
          const current = audioRec;
          mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
          mr.onstop = async () => {
            clearInterval(current.timer);
            stream.getTracks().forEach((t) => t.stop());
            if (current.discard) return;
            audioRec = null;
            const type = (mr.mimeType || mime || "audio/mp4").split(";")[0];
            const blob = new Blob(chunks, { type });
            const ts = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);
            await addAttachment(featureUid, blob, `audio_${ts}.${extFromMime(type)}`);
            openFeatureDetail(featureUid);
          };
          mr.start(1000);
          $("#arBtn").classList.add("on");
          $("#arHint").textContent = "Recording… rokne ke liye dobara dabayein";
        } catch (e) {
          toast("Microphone permission nahi mili", true);
        }
      };
    },
  });
}

// ------------------------------------------------------------------------------------------------
// GPS
// ------------------------------------------------------------------------------------------------
function setLocateState(state) {
  S.gps.state = state;
  $("#btnLocate").dataset.state = state;
}
function gpsStart() {
  if (S.gps.watchId != null) return;
  if (!navigator.geolocation) return toast("GPS available nahi", true);
  S.gps.centeredOnce = false;
  S.gps.watchId = navigator.geolocation.watchPosition(onPosition, onPositionError, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
  $("#gpsChip").hidden = false;
  $("#gpsChip").textContent = "GPS…";
}
function gpsStop() {
  if (S.rec) return toast("Track recording chal rahi hai: pehle Stop karein", true);
  if (S.gps.watchId != null) navigator.geolocation.clearWatch(S.gps.watchId);
  S.gps.watchId = null;
  S.gps.last = null;
  S.gpsLayer.removeAll();
  $("#gpsChip").hidden = true;
  setLocateState("off");
}
function onPosition(p) {
  const c = p.coords;
  const last = { lon: c.longitude, lat: c.latitude, acc: c.accuracy, alt: c.altitude, speed: c.speed, heading: c.heading, t: p.timestamp || Date.now() };
  S.gps.last = last;
  const pt = new Point({ x: last.lon, y: last.lat, spatialReference: WGS84 });
  S.gpsLayer.removeAll();
  if (last.acc < 2000) {
    S.gpsLayer.add(new Graphic({
      geometry: new Circle({ center: pt, radius: last.acc, radiusUnit: "meters", geodesic: true, numberOfPoints: 48 }),
      symbol: { type: "simple-fill", color: [29, 111, 224, 0.12], outline: { color: [29, 111, 224, 0.5], width: 1 } },
    }));
  }
  S.gpsLayer.add(new Graphic({ geometry: pt, symbol: { type: "simple-marker", size: 15, color: [29, 111, 224, 1], outline: { color: [255, 255, 255, 1], width: 3 } } }));
  const chip = $("#gpsChip");
  chip.textContent = `±${last.acc.toFixed(0)} m${last.speed != null && last.speed > 0.5 ? ` • ${(last.speed * 3.6).toFixed(1)} km/h` : ""}`;
  chip.classList.toggle("poor", last.acc > S.settings.maxAcc);
  if (S.gps.state === "follow" || (S.gps.state === "on" && !S.gps.centeredOnce)) {
    S.gps.centeredOnce = true;
    S.view.goTo({ target: pt, zoom: Math.max(S.view.zoom, 17) }, { duration: 400 }).catch(() => {});
  }
  if (S.rec) recordPoint(last);
}
function onPositionError(err) {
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
function onLocateClick() {
  const st = S.gps.state;
  if (st === "off") { setLocateState("follow"); gpsStart(); }
  else if (st === "follow") setLocateState("on");
  else if (S.rec) { setLocateState("follow"); if (S.gps.last) onPosition({ coords: { ...gpsCoords(S.gps.last) }, timestamp: S.gps.last.t }); }
  else gpsStop();
}
function gpsCoords(l) {
  return { longitude: l.lon, latitude: l.lat, accuracy: l.acc, altitude: l.alt, speed: l.speed, heading: l.heading };
}
function getCurrentFix(maxWaitMs = 20000) {
  return new Promise((resolve, reject) => {
    if (S.gps.last && Date.now() - S.gps.last.t < 5000 && S.gps.last.acc <= S.settings.maxAcc) return resolve(S.gps.last);
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lon: p.coords.longitude, lat: p.coords.latitude, acc: p.coords.accuracy, t: Date.now() }),
      reject,
      { enableHighAccuracy: true, maximumAge: 0, timeout: maxWaitMs }
    );
  });
}

// ------------------------------------------------------------------------------------------------
// Track recording
// ------------------------------------------------------------------------------------------------
let recTimer = null;
let lastPersist = 0;
function recActiveSeconds(r) {
  return (r.activeMs + (r.state === "rec" ? Date.now() - r.resumedAt : 0)) / 1000;
}
async function startRecording(resumeRec = null) {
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
async function persistRec(force = false) {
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
async function stopRecording() {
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
    distance_m: geodeticLengthOperator.geodeticLengthExecute(trackPolyline(r.points), { unit: "meters" }) || r.distance_m,
    points: r.points, status: "done",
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
  releaseWakeLock();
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
async function acquireWakeLock() {
  try {
    if ("wakeLock" in navigator && !S.wakeLock) {
      S.wakeLock = await navigator.wakeLock.request("screen");
      S.wakeLock.addEventListener("release", () => (S.wakeLock = null));
    }
  } catch (e) { /* not supported */ }
}
function releaseWakeLock() {
  S.wakeLock?.release().catch(() => {});
  S.wakeLock = null;
}
function trackToGpx(tracks) {
  const x = (s) => esc(s);
  const body = tracks.map((t) => {
    const segs = new Map();
    t.points.forEach((p) => { const s = p[5] ?? 0; if (!segs.has(s)) segs.set(s, []); segs.get(s).push(p); });
    return `  <trk><name>${x(t.name)}</name>\n${[...segs.values()].map((seg) => `    <trkseg>\n${seg.map((p) =>
      `      <trkpt lat="${p[1]}" lon="${p[0]}">${p[4] != null ? `<ele>${p[4]}</ele>` : ""}<time>${new Date(p[2]).toISOString()}</time></trkpt>`).join("\n")}\n    </trkseg>`).join("\n")}\n  </trk>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="GeoField" xmlns="http://www.topografix.com/GPX/1/1">\n${body}\n</gpx>\n`;
}

// ------------------------------------------------------------------------------------------------
// Panels: Draw / Measure / Track
// ------------------------------------------------------------------------------------------------
function openDrawPanel() {
  showSheet({
    title: "Feature banayein",
    panel: "draw",
    html: `
      <div class="grid3">
        <button class="btn" data-k="point">Point</button>
        <button class="btn" data-k="polyline">Line</button>
        <button class="btn" data-k="polygon">Polygon</button>
      </div>
      <div class="sec">Point precise tareeqe se</div>
      <div class="stack">
        <button class="btn primary" id="ptGps">Meri GPS location par point</button>
        <button class="btn" id="ptCenter">Map center (crosshair) par point</button>
      </div>
      <div class="note" style="margin-top:12px">Line/Polygon: map par tap kar ke vertices lagayein. Snapping on hai (dusre features ke corners par chipak jata hai). Finish dabane par form khulega.</div>`,
    bind: (el) => {
      $$("[data-k]", el).forEach((b) => (b.onclick = () => startDraw(b.dataset.k)));
      $("#ptGps").onclick = async () => {
        toast("GPS fix le rahe hain…", false, 20000);
        try {
          const fix = await getCurrentFix();
          toast(`Fix mil gaya ±${fix.acc.toFixed(0)} m`);
          zoomTo(toView(new Point({ x: fix.lon, y: fix.lat, spatialReference: WGS84 })));
          addPointAt(fix.lon, fix.lat, { accuracy: fix.acc });
        } catch (e) {
          onPositionError(e);
        }
      };
      $("#ptCenter").onclick = () => { closeSheet(); setCenterMode(true); toast("Crosshair ko jagah par layein, phir 'Point yahan'"); };
    },
  });
}

function openMeasurePanel(lastResult = null) {
  showSheet({
    title: "Measurement",
    panel: "measure",
    html: `
      ${lastResult ? `<div class="note" style="font-weight:700;color:inherit">${esc(lastResult)}</div>` : ""}
      <div class="grid2" style="margin-top:10px">
        <button class="btn primary" id="mDist">Distance</button>
        <button class="btn primary" id="mArea">Area</button>
      </div>
      <button class="btn" id="mClear" style="width:100%;margin-top:8px">Measurements clear karein</button>
      <div class="note" style="margin-top:12px">Geodesic (WGS 1984 ellipsoid) calculation. Har tap par live result upar bar mein dikhega.</div>`,
    bind: () => {
      $("#mDist").onclick = () => startMeasure("distance");
      $("#mArea").onclick = () => startMeasure("area");
      $("#mClear").onclick = () => { S.measureLayer.removeAll(); toast("Clear ho gaya"); };
    },
  });
}

async function openTrackPanel() {
  const tracks = (await db.all("tracks")).filter((t) => t.status === "done").sort((a, b) => b.started_at - a.started_at);
  const r = S.rec;
  showSheet({
    title: "GPS Track",
    panel: "track",
    tall: true,
    html: `
      <div class="stats" id="trStats"></div>
      <div class="grid2" style="margin-top:10px" id="trButtons"></div>
      <div class="note warn" style="margin-top:10px">iPhone par web app screen lock ya doosri app khulne par GPS rok deti hai. Recording ke dauran app khuli rakhein (screen auto-lock app khud rok degi jahan supported ho).</div>
      <div class="sec">Recording settings</div>
      <div class="grid2">
        <label class="field">Min distance (m)<input type="number" id="trMin" min="0" step="1" value="${S.settings.minDist}" /></label>
        <label class="field">Max GPS error (m)<input type="number" id="trAcc" min="5" step="5" value="${S.settings.maxAcc}" /></label>
      </div>
      <div class="sec">Saved tracks (${tracks.length})</div>
      <div class="list">${tracks.map((t) => `
        <div class="item tap" data-uid="${esc(t.uid)}">
          <div class="body"><div class="t">${esc(t.name)}</div><div class="s">${fmtDate(t.started_at)} • ${fmtLength(t.distance_m)} • ${fmtDuration(t.duration_s)}</div></div>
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
      $$(".item[data-uid]", el).forEach((it) => {
        const t = tracks.find((x) => x.uid === it.dataset.uid);
        it.onclick = (e) => {
          if (e.target.closest("[data-act]")) return openTrackDetail(t.uid);
          zoomToTrack(t);
        };
      });
      $("#trGpxAll") && ($("#trGpxAll").onclick = () => shareOrDownload(new Blob([trackToGpx(tracks)], { type: "application/gpx+xml" }), `GeoField_tracks_${stamp()}.gpx`));
    },
  });
  void r;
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
  const state = r ? r.state : "idle";
  const want = state;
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
function zoomToTrack(t) {
  const ref = S.oids.get(t.uid);
  if (ref) highlight(S.my.tracks, [ref.oid]);
  zoomTo(toView(trackPolyline(t.points)));
}
async function openTrackDetail(trackUid) {
  const t = await db.get("tracks", trackUid);
  if (!t) return;
  const avg = t.duration_s > 0 ? (t.distance_m / t.duration_s) * 3.6 : 0;
  showSheet({
    title: t.name,
    onBack: openTrackPanel,
    html: `
      <dl class="kv">
        <dt>Start</dt><dd>${fmtDate(t.started_at)}</dd><dt>End</dt><dd>${fmtDate(t.ended_at)}</dd>
        <dt>Distance</dt><dd>${fmtLength(t.distance_m)}</dd><dt>Duration</dt><dd>${fmtDuration(t.duration_s)}</dd>
        <dt>Avg speed</dt><dd>${avg.toFixed(1)} km/h</dd><dt>Points</dt><dd>${t.points.length}</dd>
      </dl>
      <div class="grid2" style="margin-top:12px">
        <button class="btn" id="tZoom">Zoom</button>
        <button class="btn" id="tGpx">GPX export</button>
        <button class="btn" id="tLine">Line feature banayein</button>
        <button class="btn" id="tRename">Rename</button>
        <button class="btn danger" id="tDel" style="grid-column:1/-1">Delete</button>
      </div>`,
    bind: () => {
      zoomToTrack(t);
      $("#tZoom").onclick = () => zoomToTrack(t);
      $("#tGpx").onclick = () => shareOrDownload(new Blob([trackToGpx([t])], { type: "application/gpx+xml" }), `${safeName(t.name)}.gpx`);
      $("#tLine").onclick = () => {
        const line = trackPolyline(t.points);
        openFeatureForm({ isNew: true, gtype: "polyline", geometry: line });
        $("#fName").value = t.name;
      };
      $("#tRename").onclick = async () => {
        const n = await promptDialog("Naya naam", t.name);
        if (!n) return;
        t.name = n.trim();
        await db.put("tracks", t);
        await layerUpdate("tracks", trackToGraphic(t), t.uid);
        openTrackDetail(t.uid);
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

// ------------------------------------------------------------------------------------------------
// Basemaps & ArcGIS layers
// ------------------------------------------------------------------------------------------------
async function setBasemap(id, persist = true) {
  try {
    S.map.basemap = id === "none" ? null : id;
    if (persist) await db.kvSet("basemap", id);
  } catch (e) {
    toast("Basemap load nahi hua", true);
  }
}

function orderLayers() {
  // bottom → top: imagery, other external, offline copies, my polygons, tracks, lines, points, live/measure/sketch/gps
  const imagery = S.ext.filter((e) => e.layer && e.cfg.category === "imagery").map((e) => e.layer);
  const data = S.ext.filter((e) => e.layer && e.cfg.category !== "imagery").map((e) => e.layer);
  const off = S.offline.map((o) => o.layer);
  const order = [...imagery, ...data, ...off, S.my.polygon, S.my.tracks, S.my.polyline, S.my.point, S.liveTrackLayer, S.measureLayer, S.sketchLayer, S.gpsLayer];
  order.forEach((l, i) => S.map.layers.includes(l) && S.map.reorder(l, i));
}

function detectKind(url) {
  const u = url.toLowerCase();
  if (/wmts/.test(u)) return "wmts";
  if (/service=wms|\/wms\b|wmsserver/.test(u)) return "wms";
  return "url";
}
async function createExternalLayer(cfg) {
  let layer;
  if (cfg.kind === "tile") layer = new TileLayer({ url: cfg.url });
  else if (cfg.kind === "imagery") layer = new ImageryLayer({ url: cfg.url, format: "jpgpng" });
  else if (cfg.kind === "wmts") layer = new WMTSLayer({ url: cfg.url });
  else if (cfg.kind === "wms") layer = new WMSLayer({ url: cfg.url });
  else if (cfg.kind === "item") layer = await Layer.fromPortalItem({ portalItem: { id: cfg.itemId, portal: { url: cfg.portalUrl } } });
  else layer = await Layer.fromArcGISServerUrl({ url: cfg.url });
  layer.id = cfg.id;
  layer.visible = cfg.visible !== false;
  layer.opacity = cfg.opacity ?? 1;
  await layer.load();
  const prep = (l) => {
    if ("popupEnabled" in l) l.popupEnabled = false;
    if (l.type === "feature" || l.type === "geojson" || l.type === "csv") l.outFields = ["*"];
  };
  prep(layer);
  layer.allLayers?.forEach(prep);
  if (layer.sublayers && layer.type !== "map-image") layer.sublayers.forEach?.(prep);
  if (cfg.rasterFunction && layer.type === "imagery") layer.rasterFunction = new RasterFunction({ functionName: cfg.rasterFunction });
  return layer;
}
async function addExternal(cfg, { persist = true, zoom = true } = {}) {
  const entry = { cfg, layer: null, error: null };
  S.ext.push(entry);
  try {
    entry.layer = await createExternalLayer(cfg);
    if (!cfg.category) cfg.category = ["imagery", "imagery-tile", "tile", "wmts", "wms"].includes(entry.layer.type) || cfg.kind === "tile" ? "imagery" : "data";
    cfg.title = cfg.title || entry.layer.title || cfg.url || cfg.itemId;
    S.map.add(entry.layer);
    orderLayers();
    if (zoom && entry.layer.fullExtent && cfg.category !== "imagery") zoomTo(entry.layer.fullExtent);
  } catch (e) {
    console.warn(e);
    entry.error = e?.message || "Load failed";
  }
  if (persist) await db.put("layers", cfg);
  return entry;
}
async function removeExternal(entry) {
  if (entry.layer) S.map.remove(entry.layer);
  S.ext = S.ext.filter((e) => e !== entry);
  await db.del("layers", entry.cfg.id);
}
async function saveExtCfg(entry) {
  await db.put("layers", entry.cfg);
}

function featureLayersOf(layer) {
  if (!layer) return [];
  if (["feature", "geojson", "csv"].includes(layer.type)) return [layer];
  if (layer.allLayers) return layer.allLayers.filter((l) => ["feature", "geojson", "csv"].includes(l.type)).toArray();
  return [];
}

async function makeOfflineCopy(entry, onlyExtent) {
  const layers = featureLayersOf(entry.layer);
  if (!layers.length) return toast("Is layer ki offline copy nahi ban sakti (sirf feature layers)", true);
  let total = 0;
  for (const L of layers) {
    toast(`Download: ${L.title}…`, false, 60000);
    const q = L.createQuery();
    q.where = L.definitionExpression || "1=1";
    q.outFields = ["*"];
    q.returnGeometry = true;
    q.outSpatialReference = WGS84;
    if (onlyExtent) q.geometry = S.view.extent;
    const pageSize = Math.min(L.capabilities?.query?.maxRecordCount || 1000, 2000);
    const canPage = L.capabilities?.query?.supportsPagination;
    let feats = [];
    for (let start = 0; ; start += pageSize) {
      if (canPage) { q.start = start; q.num = pageSize; }
      const res = await L.queryFeatures(q);
      feats = feats.concat(res.features);
      if (!canPage || res.features.length < pageSize || feats.length >= 25000) break;
    }
    const rec = {
      id: `off-${uid()}`,
      kind: "esrijson",
      sourceId: entry.cfg.id,
      title: `${L.title} (offline)`,
      geometryType: L.geometryType,
      objectIdField: L.objectIdField,
      fields: L.fields.map((f) => f.toJSON()),
      renderer: L.renderer ? L.renderer.toJSON() : null,
      features: feats.map((f) => ({ attributes: f.attributes, geometry: f.geometry ? f.geometry.toJSON() : null })),
      created: Date.now(),
      visible: true,
    };
    await db.put("offline", rec);
    await addOfflineLayer(rec);
    total += feats.length;
  }
  toast(`Offline copy save: ${total} features`);
}
async function addOfflineLayer(rec) {
  let layer;
  if (rec.kind === "geojson") {
    const url = URL.createObjectURL(new Blob([rec.text], { type: "application/geo+json" }));
    layer = new GeoJSONLayer({ url, title: rec.title, outFields: ["*"], popupEnabled: false });
  } else {
    layer = new FeatureLayer({
      title: rec.title,
      source: rec.features.filter((f) => f.geometry).map((f) => new Graphic({ attributes: f.attributes, geometry: geomJsonUtils.fromJSON(f.geometry) })),
      fields: rec.fields.map((f) => Field.fromJSON(f)),
      objectIdField: rec.objectIdField,
      geometryType: rec.geometryType,
      spatialReference: WGS84,
      outFields: ["*"],
      popupEnabled: false,
    });
    if (rec.renderer) {
      try { layer.renderer = rendererJsonUtils.fromJSON(rec.renderer); } catch (e) { /* default renderer */ }
    }
  }
  layer.id = rec.id;
  layer.visible = rec.visible !== false;
  S.offline.push({ rec, layer });
  S.map.add(layer);
  orderLayers();
  return layer;
}
async function removeOffline(o) {
  S.map.remove(o.layer);
  S.offline = S.offline.filter((x) => x !== o);
  await db.del("offline", o.rec.id);
}

function openLayersPanel(tab = "basemap") {
  const cur = S.map.basemap ? (BASEMAPS.find((b) => b.id === S.currentBasemap)?.id || S.currentBasemap) : "none";
  const tabs = [["basemap", "Basemap"], ["arcgis", "ArcGIS layers"], ["imagery", "Imagery"], ["offline", "Offline data"]];
  let body = "";
  if (tab === "basemap") {
    body = `<div class="bm-grid">${BASEMAPS.map((b) => `<button data-bm="${b.id}" class="${b.id === cur ? "on" : ""}"><div class="sw" style="background:${b.sw}"></div><span>${b.name}</span></button>`).join("")}</div>
      <div class="sec">My layers</div>
      <div class="list">${[...MY_KEYS, "tracks"].map((k) => `
        <div class="item"><div class="body"><div class="t">My ${KEY_LABEL[k]}</div></div>
        <label class="switch"><input type="checkbox" data-my="${k}" ${S.my[k].visible ? "checked" : ""}><span></span></label></div>`).join("")}
        <div class="item"><div class="body"><div class="t">Labels</div><div class="s">Feature names on map</div></div>
        <label class="switch"><input type="checkbox" id="lyLabels" ${S.settings.labels ? "checked" : ""}><span></span></label></div>
      </div>
      <div class="note" style="margin-top:10px">Internet na ho to basemap tiles load nahi hongi: tab "Blank" choose karein, aap ka data aur offline copies phir bhi dikhengi.</div>`;
  } else if (tab === "arcgis") {
    const list = S.ext.filter((e) => e.cfg.category !== "imagery");
    body = `
      <div class="stack">
        <label class="field">Service URL (FeatureServer / MapServer / layer URL)
          <input type="url" id="lyUrl" placeholder="https://…/FeatureServer/0" autocapitalize="off" autocorrect="off" /></label>
        <button class="btn primary" id="lyAddUrl">URL se layer add karein</button>
        <div class="sec" style="margin-top:6px">Ya portal item</div>
        <label class="field">Item ID<input type="text" id="lyItem" placeholder="32-character item id" autocapitalize="off" /></label>
        <label class="field">Portal URL<input type="url" id="lyPortal" value="${esc(S.settings.portalUrl)}" autocapitalize="off" /></label>
        <button class="btn" id="lyAddItem">Item add karein</button>
      </div>
      <div class="sec">Added layers (${list.length})</div>
      ${extListHtml(list)}
      <div class="note" style="margin-top:10px">Kaam ke area (work areas) wali layer add karein. "Offline copy" se uske features phone mein save ho jate hain aur bina internet bhi dikhte hain. Secured service par ArcGIS sign-in maanga jayega.</div>`;
  } else if (tab === "imagery") {
    const list = S.ext.filter((e) => e.cfg.category === "imagery");
    body = `
      <div class="list">${IMAGERY_PRESETS.map((p, i) => `
        <div class="item"><div class="body"><div class="t">${esc(p.title)}</div><div class="s">${esc(p.note)}</div></div>
        <button class="btn sm primary" data-preset="${i}">Add</button></div>`).join("")}</div>
      <div class="sec">Custom imagery (ImageServer / MapServer / WMTS / WMS)</div>
      <div class="row"><input type="url" class="grow" id="imUrl" placeholder="https://…/ImageServer" autocapitalize="off" autocorrect="off" />
        <button class="btn primary" id="imAdd">Add</button></div>
      <div class="sec">Imagery layers (${list.length})</div>
      ${extListHtml(list)}`;
  } else {
    body = `
      <button class="btn primary" id="offImport" style="width:100%">GeoJSON file import karein</button>
      <div class="sec">Offline layers (${S.offline.length})</div>
      <div class="list">${S.offline.map((o) => `
        <div class="item" data-off="${esc(o.rec.id)}">
          <div class="body"><div class="t">${esc(o.rec.title)}</div><div class="s">${o.rec.kind === "geojson" ? "GeoJSON" : `${o.rec.features.length} features`} • ${fmtDate(o.rec.created)}</div></div>
          <label class="switch"><input type="checkbox" data-act="vis" ${o.layer.visible ? "checked" : ""}><span></span></label>
          <button class="btn sm" data-act="zoom">Zoom</button><button class="btn sm danger" data-act="del">✕</button>
        </div>`).join("") || `<div class="item"><div class="muted">Koi offline layer nahi. ArcGIS layers tab se "Offline copy" banayein ya GeoJSON import karein.</div></div>`}</div>`;
  }
  showSheet({
    title: "Layers",
    panel: "layers",
    tall: tab !== "basemap",
    html: `<div class="tabs">${tabs.map(([k, l]) => `<button data-tab="${k}" class="${k === tab ? "on" : ""}">${l}</button>`).join("")}</div>${body}`,
    bind: (el) => {
      $$("[data-tab]", el).forEach((b) => (b.onclick = () => openLayersPanel(b.dataset.tab)));
      $$("[data-bm]", el).forEach((b) => (b.onclick = async () => {
        S.currentBasemap = b.dataset.bm;
        await setBasemap(b.dataset.bm);
        openLayersPanel("basemap");
      }));
      $$("[data-my]", el).forEach((c) => (c.onchange = () => (S.my[c.dataset.my].visible = c.checked)));
      $("#lyLabels") && ($("#lyLabels").onchange = async (e) => {
        S.settings.labels = e.target.checked;
        MY_KEYS.forEach((k) => (S.my[k].labelsVisible = S.settings.labels));
        await saveSettings();
      });
      $("#lyAddUrl") && ($("#lyAddUrl").onclick = async () => {
        const url = $("#lyUrl").value.trim();
        if (!/^https?:\/\//i.test(url)) return toast("Sahi URL dein (https://…)", true);
        toast("Layer load ho rahi hai…", false, 15000);
        const e = await addExternal({ id: `ext-${uid()}`, kind: detectKind(url), url, category: undefined });
        toast(e.error ? `Error: ${e.error}` : `Add ho gayi: ${e.cfg.title}`, !!e.error, 5000);
        openLayersPanel("arcgis");
      });
      $("#lyAddItem") && ($("#lyAddItem").onclick = async () => {
        const itemId = $("#lyItem").value.trim();
        const portalUrl = $("#lyPortal").value.trim() || S.settings.portalUrl;
        if (!/^[0-9a-f]{32}$/i.test(itemId)) return toast("Item ID 32 characters ka hota hai", true);
        toast("Item load ho raha hai…", false, 15000);
        const e = await addExternal({ id: `ext-${uid()}`, kind: "item", itemId, portalUrl });
        toast(e.error ? `Error: ${e.error}` : `Add ho gaya: ${e.cfg.title}`, !!e.error, 5000);
        openLayersPanel("arcgis");
      });
      $$("[data-preset]", el).forEach((b) => (b.onclick = async () => {
        const p = IMAGERY_PRESETS[+b.dataset.preset];
        toast("Imagery load ho rahi hai…", false, 15000);
        const e = await addExternal({ id: `ext-${uid()}`, kind: p.kind, url: p.url, title: p.title, category: "imagery" }, { zoom: false });
        toast(e.error ? `Error: ${e.error}` : `${p.title} add ho gayi`, !!e.error, 5000);
        openLayersPanel("imagery");
      }));
      $("#imAdd") && ($("#imAdd").onclick = async () => {
        const url = $("#imUrl").value.trim();
        if (!/^https?:\/\//i.test(url)) return toast("Sahi URL dein (https://…)", true);
        const kind = detectKind(url);
        const e = await addExternal({ id: `ext-${uid()}`, kind: kind === "url" && /imageserver/i.test(url) ? "imagery" : kind, url, category: "imagery" }, { zoom: false });
        toast(e.error ? `Error: ${e.error}` : `Add ho gayi: ${e.cfg.title}`, !!e.error, 5000);
        openLayersPanel("imagery");
      });
      bindExtList(el, tab);
      $("#offImport") && ($("#offImport").onclick = () => {
        const inp = $("#inGeoJSON");
        inp.value = "";
        inp.onchange = async () => {
          const f = inp.files[0];
          if (!f) return;
          try {
            const text = await f.text();
            const gj = JSON.parse(text);
            if (gj.type !== "FeatureCollection" && gj.type !== "Feature") throw new Error("GeoJSON FeatureCollection chahiye");
            const rec = { id: `off-${uid()}`, kind: "geojson", title: f.name.replace(/\.(geo)?json$/i, ""), text, created: Date.now(), visible: true };
            await db.put("offline", rec);
            const layer = await addOfflineLayer(rec);
            await layer.when();
            zoomTo(layer.fullExtent);
            toast("GeoJSON import ho gaya");
          } catch (e) {
            toast(`Import error: ${e.message}`, true, 5000);
          }
          openLayersPanel("offline");
        };
        inp.click();
      });
      $$("[data-off]", el).forEach((it) => {
        const o = S.offline.find((x) => x.rec.id === it.dataset.off);
        $("[data-act=vis]", it).onchange = async (e) => { o.layer.visible = e.target.checked; o.rec.visible = e.target.checked; await db.put("offline", o.rec); };
        $("[data-act=zoom]", it).onclick = async () => { await o.layer.load(); zoomTo(o.layer.fullExtent); };
        $("[data-act=del]", it).onclick = async () => {
          if (!(await confirmDialog("Offline layer delete?", o.rec.title, "Delete", true))) return;
          await removeOffline(o);
          openLayersPanel("offline");
        };
      });
    },
  });
}
function extListHtml(list) {
  if (!list.length) return `<div class="list"><div class="item"><div class="muted">Abhi koi layer nahi.</div></div></div>`;
  return `<div class="list">${list.map((e) => {
    const isImg = e.layer?.type === "imagery" && e.layer.rasterFunctionInfos?.length;
    const canOffline = featureLayersOf(e.layer).length > 0;
    return `<div class="item" data-ext="${esc(e.cfg.id)}" style="flex-direction:column;align-items:stretch">
      <div class="row"><div class="grow"><div class="t">${esc(e.cfg.title || e.cfg.url)}</div>
        <div class="s">${e.error ? `⚠ ${esc(e.error)}` : esc(e.layer?.type || "")}</div></div>
        ${e.layer ? `<label class="switch"><input type="checkbox" data-act="vis" ${e.layer.visible ? "checked" : ""}><span></span></label>` : ""}</div>
      ${e.layer ? `<label class="row muted" style="margin-top:6px">Opacity <input type="range" min="0" max="1" step="0.05" value="${e.layer.opacity}" data-act="op" class="grow"></label>` : ""}
      ${isImg ? `<label class="field" style="margin-top:6px">Raster function<select data-act="rf"><option value="">Default</option>${e.layer.rasterFunctionInfos.map((r) => `<option ${r.name === e.cfg.rasterFunction ? "selected" : ""}>${esc(r.name)}</option>`).join("")}</select></label>` : ""}
      <div class="row" style="margin-top:8px;flex-wrap:wrap">
        ${e.layer ? `<button class="btn sm" data-act="zoom">Zoom</button>` : `<button class="btn sm" data-act="retry">Retry</button>`}
        ${canOffline ? `<button class="btn sm" data-act="offline">Offline copy</button><button class="btn sm" data-act="offlineExt">Offline (is area ki)</button>` : ""}
        <button class="btn sm danger" data-act="del">Remove</button>
      </div></div>`;
  }).join("")}</div>`;
}
function bindExtList(el, tab) {
  $$("[data-ext]", el).forEach((it) => {
    const e = S.ext.find((x) => x.cfg.id === it.dataset.ext);
    if (!e) return;
    const q = (a) => $(`[data-act=${a}]`, it);
    q("vis") && (q("vis").onchange = (ev) => { e.layer.visible = ev.target.checked; e.cfg.visible = ev.target.checked; saveExtCfg(e); });
    q("op") && (q("op").oninput = (ev) => { e.layer.opacity = +ev.target.value; e.cfg.opacity = +ev.target.value; });
    q("op") && (q("op").onchange = () => saveExtCfg(e));
    q("rf") && (q("rf").onchange = (ev) => {
      const v = ev.target.value;
      e.cfg.rasterFunction = v || null;
      e.layer.rasterFunction = v ? new RasterFunction({ functionName: v }) : null;
      saveExtCfg(e);
    });
    q("zoom") && (q("zoom").onclick = () => zoomTo(e.layer.fullExtent));
    q("retry") && (q("retry").onclick = async () => {
      S.ext = S.ext.filter((x) => x !== e);
      await addExternal(e.cfg, { persist: false });
      openLayersPanel(tab);
    });
    q("offline") && (q("offline").onclick = async () => { try { await makeOfflineCopy(e, false); } catch (er) { toast(`Error: ${er.message}`, true, 5000); } });
    q("offlineExt") && (q("offlineExt").onclick = async () => { try { await makeOfflineCopy(e, true); } catch (er) { toast(`Error: ${er.message}`, true, 5000); } });
    q("del").onclick = async () => {
      if (!(await confirmDialog("Layer remove?", e.cfg.title || "", "Remove", true))) return;
      await removeExternal(e);
      openLayersPanel(tab);
    };
  });
}

// ------------------------------------------------------------------------------------------------
// SQL Query
// ------------------------------------------------------------------------------------------------
function queryTargets() {
  const t = [
    { key: "point", label: "My Points", layer: S.my.point, mine: true },
    { key: "polyline", label: "My Lines", layer: S.my.polyline, mine: true },
    { key: "polygon", label: "My Polygons", layer: S.my.polygon, mine: true },
    { key: "tracks", label: "My Tracks", layer: S.my.tracks, mine: true },
  ];
  S.ext.forEach((e) => featureLayersOf(e.layer).forEach((l, i) => t.push({ key: `${e.cfg.id}:${i}`, label: l.title || e.cfg.title, layer: l })));
  S.offline.forEach((o) => t.push({ key: o.rec.id, label: o.rec.title, layer: o.layer }));
  return t;
}
function localDayStart(daysAgo = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d;
}
function suggestionsFor(target) {
  if (target.key === "tracks") {
    return [
      ["Sab tracks", "1=1"],
      ["1 km se lambe", "distance_m > 1000"],
      ["30 min se zyada", "duration_s > 1800"],
      ["Aaj ke tracks", `started_at >= ${sqlTimestamp(localDayStart(0))}`],
      ["Pichhle 7 din", `started_at >= ${sqlTimestamp(localDayStart(7))}`],
    ];
  }
  if (target.mine) {
    const s = [
      ["Sab features", "1=1"],
      ["Status: Issue", "status = 'Issue'"],
      ["Status: Pending", "status = 'Pending'"],
      ["Status: Verified", "status = 'Verified'"],
      ["Aaj banaye gaye", `created_at >= ${sqlTimestamp(localDayStart(0))}`],
      ["Pichhle 7 din", `created_at >= ${sqlTimestamp(localDayStart(7))}`],
      ["Aaj update hue", `updated_at >= ${sqlTimestamp(localDayStart(0))}`],
      ["Attachments wale", "att_count > 0"],
      ["Bina attachment", "att_count = 0"],
      ["Bina naam", "name IS NULL OR name = ''"],
      ["Naam mein text…", "name LIKE '%text%'"],
      ["Notes wale", "notes IS NOT NULL AND notes <> ''"],
    ];
    S.settings.categories.slice(0, 6).forEach((c) => s.push([`Category: ${c}`, `category = '${c.replace(/'/g, "''")}'`]));
    if (target.key === "polyline") s.push(["100 m se lambi", "length_m > 100"], ["1 km se lambi", "length_m > 1000"]);
    if (target.key === "polygon") s.push(["1 hectare se bara", "area_m2 > 10000"], ["1000 m² se chhota", "area_m2 < 1000"]);
    return s;
  }
  const s = [["Sab features", "1=1"]];
  const fields = (target.layer.fields || []).filter((f) => !["geometry", "blob", "raster", "xml"].includes(f.type));
  fields.filter((f) => f.type === "string").slice(0, 4).forEach((f) => s.push([`${f.alias || f.name} khali nahi`, `${f.name} IS NOT NULL`]));
  fields.filter((f) => ["double", "integer", "small-integer", "single", "long", "big-integer"].includes(f.type) && f.name !== target.layer.objectIdField).slice(0, 3).forEach((f) => s.push([`${f.alias || f.name} > 0`, `${f.name} > 0`]));
  fields.filter((f) => f.type === "date").slice(0, 2).forEach((f) => s.push([`${f.alias || f.name}: pichhle 30 din`, `${f.name} >= ${sqlTimestamp(localDayStart(30))}`]));
  return s;
}
async function openQueryPanel() {
  const targets = queryTargets();
  if (!targets.find((t) => t.key === S.q.key)) S.q.key = "point";
  const target = targets.find((t) => t.key === S.q.key);
  try { await target.layer.load(); } catch (e) { /* shown on run */ }
  const fields = (target.layer.fields || []).filter((f) => !["geometry", "blob", "raster", "xml", "global-id"].includes(f.type) && !f.name.startsWith("__"));
  const history = (await db.kvGet("qhistory", [])).filter((h) => h.key === S.q.key).slice(0, 6);
  const sugg = suggestionsFor(target);
  const activeFilter = S.filters.get(target.layer);
  showSheet({
    title: "SQL Query",
    panel: "query",
    tall: true,
    html: `
      <label class="field">Layer<select id="qLayer">${targets.map((t) => `<option value="${esc(t.key)}" ${t.key === S.q.key ? "selected" : ""}>${esc(t.label)}</option>`).join("")}</select></label>
      <div class="sec">Suggested queries</div>
      <div class="chips sug">${sugg.map(([l, w], i) => `<button data-sug="${i}" title="${esc(w)}">${esc(l)}</button>`).join("")}</div>
      ${history.length ? `<div class="sec">Recent</div><div class="chips sug">${history.map((h, i) => `<button data-hist="${i}">${esc(h.where)}</button>`).join("")}</div>` : ""}
      <div class="sec">WHERE clause</div>
      <textarea class="sql" id="qWhere" placeholder="status = 'Issue' AND category = 'Road'" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(S.q.where)}</textarea>
      <div class="chips" style="margin-top:6px">${["=", "<>", ">", "<", ">=", "<=", "LIKE '%%'", "IN ()", "IS NULL", "IS NOT NULL", "AND", "OR", "NOT", "( )"].map((o) => `<button class="op" data-op="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      <div class="sec">Fields (tap = insert)</div>
      <div class="chips">${fields.map((f) => `<button data-field="${esc(f.name)}" class="${S.q.lastField === f.name ? "on" : ""}">${esc(f.name)}</button>`).join("")}</div>
      <button class="btn sm" id="qValues" style="margin-top:6px" ${S.q.lastField ? "" : "disabled"}>${S.q.lastField ? `"${esc(S.q.lastField)}" ki values dekhein` : "Field chunein, phir values dekhein"}</button>
      <div class="chips" id="qValueChips" style="margin-top:6px"></div>
      <label class="row" style="margin-top:12px"><label class="switch"><input type="checkbox" id="qExtent" ${S.q.inExtent ? "checked" : ""}><span></span></label><span>Sirf current map view mein</span></label>
      <div class="grid2" style="margin-top:12px">
        <button class="btn primary" id="qRun">Run query</button>
        <button class="btn" id="qClear">Clear</button>
      </div>
      ${activeFilter ? `<div class="note" style="margin-top:8px">Active map filter: <code>${esc(activeFilter)}</code> <button class="btn sm" id="qRemoveFilter">Hatao</button></div>` : ""}
      <div id="qResults"></div>`,
    bind: (el) => {
      const ta = $("#qWhere");
      const insert = (text) => {
        const s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? ta.value.length;
        const before = ta.value.slice(0, s), after = ta.value.slice(e);
        const pad = before && !/\s$/.test(before) ? " " : "";
        ta.value = before + pad + text + " " + after;
        let pos = (before + pad + text).length;
        if (text.includes("%%")) pos = (before + pad + text).indexOf("%%") + 1;
        else if (text === "IN ()" || text === "( )") pos = (before + pad + text).length - 1;
        ta.focus();
        ta.setSelectionRange(pos, pos);
        S.q.where = ta.value;
      };
      ta.oninput = () => (S.q.where = ta.value);
      $("#qLayer").onchange = (e) => { S.q.key = e.target.value; S.q.lastField = null; openQueryPanel(); };
      $$("[data-sug]", el).forEach((b) => (b.onclick = () => { ta.value = sugg[+b.dataset.sug][1]; S.q.where = ta.value; if (!ta.value.includes("text")) runQuery(); else ta.focus(); }));
      $$("[data-hist]", el).forEach((b) => (b.onclick = () => { ta.value = history[+b.dataset.hist].where; S.q.where = ta.value; runQuery(); }));
      $$("[data-op]", el).forEach((b) => (b.onclick = () => insert(b.dataset.op === "( )" ? "()" : b.dataset.op)));
      $$("[data-field]", el).forEach((b) => (b.onclick = () => {
        insert(b.dataset.field);
        S.q.lastField = b.dataset.field;
        $("#qValues").disabled = false;
        $("#qValues").textContent = `"${b.dataset.field}" ki values dekhein`;
      }));
      $("#qValues").onclick = async () => {
        const fname = S.q.lastField;
        const f = target.layer.fields.find((x) => x.name === fname);
        if (!f) return;
        const vals = await distinctValues(target.layer, fname);
        const isStr = f.type === "string" || f.type === "guid";
        $("#qValueChips").innerHTML = vals.length
          ? vals.map((v) => `<button data-val="${esc(isStr ? `'${String(v).replace(/'/g, "''")}'` : f.type === "date" ? sqlTimestamp(new Date(v)) : v)}">${esc(f.type === "date" ? fmtDate(v) : v)}</button>`).join("")
          : `<span class="muted">Values nahi mili</span>`;
        $$("[data-val]", $("#qValueChips")).forEach((b) => (b.onclick = () => insert(b.dataset.val)));
      };
      $("#qExtent").onchange = (e) => (S.q.inExtent = e.target.checked);
      $("#qRun").onclick = () => runQuery();
      $("#qClear").onclick = () => { ta.value = ""; S.q.where = ""; $("#qResults").innerHTML = ""; clearHighlight(); };
      $("#qRemoveFilter") && ($("#qRemoveFilter").onclick = () => { setFilter(target.layer, null); openQueryPanel(); });
    },
  });
}
async function distinctValues(layer, field) {
  try {
    const q = layer.createQuery();
    q.where = "1=1";
    q.outFields = [field];
    q.returnGeometry = false;
    q.returnDistinctValues = true;
    q.orderByFields = [field];
    q.num = 200;
    const r = await layer.queryFeatures(q);
    return [...new Set(r.features.map((f) => f.attributes[field]).filter((v) => v !== null && v !== undefined && v !== ""))].slice(0, 200);
  } catch (e) {
    const q = layer.createQuery();
    q.where = "1=1"; q.outFields = [field]; q.returnGeometry = false; q.num = 2000;
    const r = await layer.queryFeatures(q);
    return [...new Set(r.features.map((f) => f.attributes[field]).filter((v) => v !== null && v !== undefined && v !== ""))].sort().slice(0, 200);
  }
}
function setFilter(layer, where) {
  if (where) S.filters.set(layer, where); else S.filters.delete(layer);
  layer.definitionExpression = where || null;
  const n = S.filters.size;
  $("#filterChip").hidden = n === 0;
  $("#filterChip").textContent = `Filter (${n}) ✕`;
}
async function runQuery() {
  const target = queryTargets().find((t) => t.key === S.q.key);
  const where = ($("#qWhere")?.value || "").trim() || "1=1";
  const out = $("#qResults");
  out.innerHTML = `<div class="muted" style="margin-top:10px">Query chal rahi hai…</div>`;
  const L = target.layer;
  try {
    await L.load();
    const base = L.createQuery();
    base.where = where;
    if (S.q.inExtent) base.geometry = S.view.extent;
    const total = await L.queryFeatureCount(base);
    const q = base.clone();
    q.outFields = ["*"];
    q.returnGeometry = true;
    q.num = 300;
    q.outSpatialReference = WGS84;
    const res = await L.queryFeatures(q);
    const hist = (await db.kvGet("qhistory", [])).filter((h) => !(h.key === S.q.key && h.where === where));
    hist.unshift({ key: S.q.key, where });
    await db.kvSet("qhistory", hist.slice(0, 40));
    const oidF = L.objectIdField;
    const disp = target.mine ? "name" : L.displayField || (L.fields.find((f) => f.type === "string")?.name) || oidF;
    const sub = (a) => target.key === "tracks" ? `${fmtLength(a.distance_m)} • ${fmtDate(a.started_at)}`
      : target.mine ? [a.status, a.category, fmtDate(a.updated_at)].filter(Boolean).join(" • ") : `${oidF}: ${a[oidF]}`;
    out.innerHTML = `
      <div class="result-count">${total} result${total === 1 ? "" : "s"}${total > res.features.length ? ` (pehle ${res.features.length} dikh rahe hain)` : ""}</div>
      <div class="grid3">
        <button class="btn sm" id="rZoom" ${total ? "" : "disabled"}>Zoom all</button>
        <button class="btn sm" id="rFilter">Map filter</button>
        <button class="btn sm" id="rCsv" ${total ? "" : "disabled"}>CSV</button>
      </div>
      <div class="list" style="margin-top:8px">${res.features.map((f, i) => `
        <div class="item tap" data-i="${i}"><div class="body"><div class="t">${esc(f.attributes[disp] ?? `(${oidF} ${f.attributes[oidF]})`)}</div><div class="s">${esc(sub(f.attributes))}</div></div></div>`).join("")}</div>`;
    const oids = res.features.map((f) => f.attributes[oidF]);
    if (oids.length) highlight(L, oids);
    $("#rZoom").onclick = async () => {
      try {
        const ext = await L.queryExtent(base);
        zoomTo(ext.extent);
      } catch (e) {
        const exts = res.features.map((f) => f.geometry && (f.geometry.extent || f.geometry)).filter(Boolean);
        if (!exts.length) return;
        if (exts.every((x) => x.type === "point")) {
          const xs = exts.map((p) => p.x), ys = exts.map((p) => p.y);
          return zoomTo(toView(new Extent({ xmin: Math.min(...xs), ymin: Math.min(...ys), xmax: Math.max(...xs), ymax: Math.max(...ys), spatialReference: WGS84 })));
        }
        zoomTo(toView(exts.filter((x) => x.type === "extent").reduce((a, b) => a.union(b))));
      }
    };
    $("#rFilter").onclick = () => { setFilter(L, where === "1=1" ? null : where); toast(where === "1=1" ? "Filter hata diya" : "Map par filter lag gaya"); };
    $("#rCsv").onclick = () => {
      const cols = L.fields.map((f) => f.name);
      const geoCol = ["lat", "lon"];
      const lines = [[...cols, ...geoCol].join(",")];
      res.features.forEach((f) => {
        const c = geomCenter(f.geometry);
        const row = cols.map((k) => {
          let v = f.attributes[k];
          const fd = L.fields.find((x) => x.name === k);
          if (fd?.type === "date" && v != null) v = new Date(v).toISOString();
          v = v == null ? "" : String(v);
          return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
        });
        row.push(c ? c.y.toFixed(7) : "", c ? c.x.toFixed(7) : "");
        lines.push(row.join(","));
      });
      shareOrDownload(new Blob(["﻿" + lines.join("\n")], { type: "text/csv" }), `query_${safeName(target.label)}_${stamp()}.csv`);
    };
    $$(".item[data-i]", out).forEach((it) => (it.onclick = () => {
      const f = res.features[+it.dataset.i];
      if (target.key === "tracks") return openTrackDetail(f.attributes.uid);
      if (target.mine) return openFeatureDetail(f.attributes.uid, { zoom: true });
      highlight(L, [f.attributes[oidF]]);
      zoomTo(toView(f.geometry));
      openExternalInfo(f, L, () => openQueryPanel());
    }));
  } catch (e) {
    console.warn(e);
    out.innerHTML = `<div class="note warn" style="margin-top:10px">Query error: ${esc(e.details?.messages?.[0] || e.message || e)}<br/>Syntax check karein: strings single quotes mein ('Issue'), field names bina quotes.</div>`;
  }
}

function openExternalInfo(graphic, layer, onBack = null) {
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
    html: `<dl class="kv">${rows || "<dt>Info</dt><dd>Attributes available nahi</dd>"}${c ? `<dt>Location</dt><dd>${esc(coordText(c.y, c.x))}</dd>` : ""}</dl>
      <div class="grid2" style="margin-top:12px"><button class="btn" id="xZoom">Zoom</button>
      ${graphic.geometry?.type === "polygon" || graphic.geometry?.type === "polyline" ? `<button class="btn" id="xMeasure">Measure</button>` : ""}</div>`,
    bind: () => {
      $("#xZoom").onclick = () => zoomTo(toView(graphic.geometry));
      $("#xMeasure") && ($("#xMeasure").onclick = () => infoDialog("Measurement", `<p>${esc(measureText(toGeo(graphic.geometry)))}</p>`));
    },
  });
}

// ------------------------------------------------------------------------------------------------
// More: data list, export, settings
// ------------------------------------------------------------------------------------------------
function stamp() {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
}
async function openMorePanel() {
  const [features, tracks, atts] = await Promise.all([db.all("features"), db.all("tracks"), db.all("attachments")]);
  let est = null;
  try { est = await navigator.storage?.estimate?.(); } catch (e) { /* */ }
  const persisted = await navigator.storage?.persisted?.().catch(() => false);
  showSheet({
    title: "More",
    panel: "more",
    tall: true,
    html: `
      <div class="stats">
        <div class="stat"><b>${features.length}</b><small>Features</small></div>
        <div class="stat"><b>${tracks.filter((t) => t.status === "done").length}</b><small>Tracks</small></div>
        <div class="stat"><b>${atts.length}</b><small>Attachments</small></div>
      </div>
      <div class="stack" style="margin-top:12px">
        <button class="btn primary" id="mList">Mera data (list)</button>
        <button class="btn" id="mZip">Export ZIP (GeoJSON + GPX + media)</button>
        <button class="btn" id="mGeojson">Export sirf GeoJSON</button>
        <button class="btn" id="mSettings">Settings</button>
        <button class="btn" id="mOffline">App offline ke liye download karein</button>
      </div>
      <div class="sec">Storage</div>
      <div class="note">Use: ${fmtBytes(est?.usage)} / ${fmtBytes(est?.quota)} • ${persisted ? "Persistent storage ON" : "Persistent storage OFF: iOS khali jagah ke liye purana data saaf kar sakta hai; home screen app use karein aur export karte rahein."}</div>
      <div class="sec">About</div>
      <div class="muted">GeoField ${APP_VERSION} • ArcGIS Maps SDK for JavaScript 5.2 • Data WGS 1984 (WKID 4326) mein save hota hai.</div>`,
    bind: () => {
      $("#mList").onclick = () => openDataList();
      $("#mZip").onclick = () => exportZip(true);
      $("#mGeojson").onclick = () => exportZip(false);
      $("#mSettings").onclick = () => openSettings();
      $("#mOffline").onclick = () => downloadAppForOffline();
    },
  });
}
async function openDataList(filter = "all", search = "") {
  const features = (await db.all("features")).sort((a, b) => b.updated_at - a.updated_at);
  const s = search.toLowerCase();
  const list = features.filter((f) => (filter === "all" || f.gtype === filter) && (!s || `${f.name} ${f.category} ${f.notes} ${f.status}`.toLowerCase().includes(s)));
  const icon = { point: "●", polyline: "╱", polygon: "▰" };
  showSheet({
    title: "Mera data",
    tall: true,
    onBack: openMorePanel,
    html: `
      <input type="search" id="dlSearch" placeholder="Search name, category, notes…" value="${esc(search)}" />
      <div class="tabs" style="margin-top:8px">${[["all", "All"], ["point", "Points"], ["polyline", "Lines"], ["polygon", "Polygons"]].map(([k, l]) => `<button data-f="${k}" class="${k === filter ? "on" : ""}">${l}</button>`).join("")}</div>
      <div class="list">${list.slice(0, 500).map((f) => `
        <div class="item tap" data-uid="${esc(f.uid)}"><div class="gicon">${icon[f.gtype]}</div>
          <div class="body"><div class="t">${esc(f.name || "(bina naam)")}</div><div class="s">${esc([f.category, fmtDate(f.updated_at)].filter(Boolean).join(" • "))}</div></div>
          ${f.status ? `<span class="badge ${esc(f.status)}">${esc(f.status)}</span>` : ""}</div>`).join("") || `<div class="item"><div class="muted">Kuch nahi mila.</div></div>`}</div>`,
    bind: (el) => {
      let t;
      $("#dlSearch").oninput = (e) => { clearTimeout(t); t = setTimeout(() => openDataList(filter, e.target.value).then(() => { const i = $("#dlSearch"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }), 350); };
      $$("[data-f]", el).forEach((b) => (b.onclick = () => openDataList(b.dataset.f, $("#dlSearch").value)));
      $$("[data-uid]", el).forEach((it) => (it.onclick = () => openFeatureDetail(it.dataset.uid, { zoom: true })));
    },
  });
}

function esriToGeoJSONGeometry(g) {
  if (!g) return null;
  if (g.x !== undefined) return { type: "Point", coordinates: [g.x, g.y] };
  if (g.points) return { type: "MultiPoint", coordinates: g.points };
  if (g.paths) return g.paths.length === 1 ? { type: "LineString", coordinates: g.paths[0] } : { type: "MultiLineString", coordinates: g.paths };
  if (g.rings) {
    const signedArea = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + (q[0] - p[0]) * (q[1] + p[1]); }, 0);
    const inside = (pt, ring) => {
      let c = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i], [xj, yj] = ring[j];
        if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    };
    const outers = [], holes = [];
    g.rings.forEach((r) => (signedArea(r) > 0 ? outers : holes).push(r)); // Esri outer rings are clockwise (positive here)
    if (!outers.length) { outers.push(...holes.splice(0)); }
    const polys = outers.map((o) => [[...o].reverse()]); // GeoJSON: outer counter-clockwise
    holes.forEach((h) => {
      const owner = polys.find((p) => inside(h[0], p[0])) || polys[0];
      owner.push([...h].reverse());
    });
    return polys.length === 1 ? { type: "Polygon", coordinates: polys[0] } : { type: "MultiPolygon", coordinates: polys };
  }
  return null;
}
async function exportZip(withMedia) {
  toast("Export tayyar ho raha hai…", false, 30000);
  const [features, tracks, atts] = await Promise.all([db.all("features"), db.all("tracks"), withMedia ? db.all("attachments") : Promise.resolve([])]);
  const attsBy = {};
  atts.forEach((a) => (attsBy[a.featureUid] ||= []).push(a));
  const folderOf = (f) => `${safeName(f.name || "feature")}_${f.uid.slice(0, 8)}`;
  const fc = {
    type: "FeatureCollection",
    name: "GeoField_features",
    crs: { type: "name", properties: { name: "urn:ogc:def:crs:OGC:1.3:CRS84" } },
    features: features.map((f) => ({
      type: "Feature",
      id: f.uid,
      geometry: esriToGeoJSONGeometry(f.geometry),
      properties: {
        uid: f.uid, layer: f.gtype, name: f.name, category: f.category, status: f.status, notes: f.notes,
        created_at: new Date(f.created_at).toISOString(), updated_at: new Date(f.updated_at).toISOString(),
        length_m: f.length_m != null ? +f.length_m.toFixed(3) : null, area_m2: f.area_m2 != null ? +f.area_m2.toFixed(3) : null,
        gps_accuracy_m: f.gps_accuracy ?? null,
        attachments: (attsBy[f.uid] || []).map((a) => `attachments/${folderOf(f)}/${a.name}`),
      },
    })),
  };
  const doneTracks = tracks.filter((t) => t.status === "done");
  const tfc = {
    type: "FeatureCollection",
    name: "GeoField_tracks",
    features: doneTracks.map((t) => ({
      type: "Feature", id: t.uid, geometry: esriToGeoJSONGeometry(trackPolyline(t.points).toJSON()),
      properties: { uid: t.uid, name: t.name, started_at: new Date(t.started_at).toISOString(), ended_at: new Date(t.ended_at).toISOString(), distance_m: +t.distance_m.toFixed(2), duration_s: Math.round(t.duration_s), points: t.points.length },
    })),
  };
  if (!withMedia) {
    const all = { ...fc, features: [...fc.features, ...tfc.features.map((f) => ({ ...f, properties: { ...f.properties, layer: "track" } }))] };
    return shareOrDownload(new Blob([JSON.stringify(all, null, 1)], { type: "application/geo+json" }), `GeoField_${stamp()}.geojson`);
  }
  const zip = new JSZip();
  zip.file("features.geojson", JSON.stringify(fc, null, 1));
  zip.file("tracks.geojson", JSON.stringify(tfc, null, 1));
  if (doneTracks.length) zip.file("tracks.gpx", trackToGpx(doneTracks));
  features.forEach((f) => (attsBy[f.uid] || []).forEach((a) => zip.file(`attachments/${folderOf(f)}/${a.name}`, a.blob)));
  zip.file("README.txt", `GeoField export ${new Date().toISOString()}\nCoordinate system: WGS 1984 (EPSG:4326)\nfeatures.geojson: points/lines/polygons (property "layer")\ntracks.geojson / tracks.gpx: GPS tracks\nattachments/: photos, videos, audio per feature\n\nArcGIS Pro: JSON To Features tool (GeoJSON) ya Add Data.\n`);
  const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
  await shareOrDownload(blob, `GeoField_export_${stamp()}.zip`);
  toast(`Export: ${fmtBytes(blob.size)}`);
}

function openSettings() {
  const st = S.settings;
  showSheet({
    title: "Settings",
    tall: true,
    onBack: openMorePanel,
    html: `
      <div class="stack">
        <label class="field">Coordinate format<select id="sFmt"><option value="dd" ${st.coordFormat === "dd" ? "selected" : ""}>Decimal degrees</option><option value="dms" ${st.coordFormat === "dms" ? "selected" : ""}>Deg Min Sec</option></select></label>
        <label class="field">Categories (comma se alag)<textarea id="sCats">${esc(st.categories.join(", "))}</textarea></label>
        <label class="field">Status values (comma se alag)<input type="text" id="sStatus" value="${esc(st.statuses.join(", "))}" /></label>
        <div class="grid2">
          <label class="field">Track min distance (m)<input type="number" id="sMin" value="${st.minDist}" /></label>
          <label class="field">Max GPS error (m)<input type="number" id="sAcc" value="${st.maxAcc}" /></label>
        </div>
        <label class="field">Default portal URL<input type="url" id="sPortal" value="${esc(st.portalUrl)}" autocapitalize="off" /></label>
        <label class="field">ArcGIS API key (optional)<input type="text" id="sKey" value="${esc(st.apiKey)}" placeholder="AAPK… / AAPT…" autocapitalize="off" autocorrect="off" spellcheck="false" /></label>
        <div class="muted">API key sirf un services ke liye chahiye jo token maangti hain (e.g. basemap styles, secured layers). Key sirf is phone par save hoti hai.</div>
        <button class="btn primary" id="sSave">Save settings</button>
        <div class="sec">Danger zone</div>
        <button class="btn danger" id="sWipe">Sara local data delete karein</button>
      </div>`,
    bind: () => {
      $("#sSave").onclick = async () => {
        st.coordFormat = $("#sFmt").value;
        st.categories = $("#sCats").value.split(",").map((s) => s.trim()).filter(Boolean);
        st.statuses = $("#sStatus").value.split(",").map((s) => s.trim()).filter(Boolean);
        if (!st.statuses.length) st.statuses = [...DEFAULT_SETTINGS.statuses];
        st.minDist = Math.max(0, +$("#sMin").value || 0);
        st.maxAcc = Math.max(5, +$("#sAcc").value || 30);
        st.portalUrl = $("#sPortal").value.trim() || DEFAULT_SETTINGS.portalUrl;
        st.apiKey = $("#sKey").value.trim();
        esriConfig.apiKey = st.apiKey || null;
        await saveSettings();
        toast("Settings save ho gayin");
      };
      $("#sWipe").onclick = async () => {
        if (!(await confirmDialog("Sab data delete?", "Tamam features, attachments, tracks, layers aur offline copies is phone se delete ho jayenge. Pehle Export kar lein.", "Delete all", true))) return;
        if (!(await confirmDialog("Pakka?", "Ye wapas nahi ho sakta.", "Haan, delete", true))) return;
        for (const s of ["features", "attachments", "tracks", "layers", "offline"]) await db.clear(s);
        location.reload();
      };
    },
  });
}
async function saveSettings() {
  await db.kvSet("settings", S.settings);
}
async function requestPersist() {
  try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch (e) { /* */ }
}
async function downloadAppForOffline() {
  if (!("caches" in window)) return toast("Is browser mein offline cache available nahi", true);
  try {
    const list = await (await fetch("asset-manifest.json", { cache: "no-store" })).json();
    const cache = await caches.open(`geofield-sdk-${list.version}`);
    let done = 0;
    const files = list.files;
    const batch = 12;
    for (let i = 0; i < files.length; i += batch) {
      await Promise.all(files.slice(i, i + batch).map(async (f) => {
        const req = new Request(f);
        if (!(await cache.match(req))) {
          const r = await fetch(req);
          if (r.ok) await cache.put(req, r);
        }
        done++;
      }));
      toast(`Offline download: ${Math.round((done / files.length) * 100)}%`, false, 10000);
    }
    toast("App offline ke liye tayyar hai ✓", false, 4000);
  } catch (e) {
    toast(`Offline download fail: ${e.message}`, true, 5000);
  }
}

// ------------------------------------------------------------------------------------------------
// Map center mode
// ------------------------------------------------------------------------------------------------
function setCenterMode(on) {
  $("#crosshair").hidden = !on;
  $("#centerBox").hidden = !on;
  $("#btnCenter").classList.toggle("active", on);
  if (on) updateCenterText();
}
function updateCenterText() {
  if ($("#centerBox").hidden) return;
  const c = toGeo(S.view.center);
  if (c) $("#centerText").textContent = coordText(c.y, c.x);
}

// ------------------------------------------------------------------------------------------------
// Init
// ------------------------------------------------------------------------------------------------
async function init() {
  S.settings = { ...DEFAULT_SETTINGS, ...(await db.kvGet("settings", {})) };
  if (S.settings.apiKey) esriConfig.apiKey = S.settings.apiKey;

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
  mapEl.constraints = { lods: TileInfo.create({ spatialReference: { wkid: 3857 }, numLODs: 24 }).lods, snapToZoom: false, minZoom: 2, maxZoom: 22 };
  mapEl.popupDisabled = true;
  mapEl.attributionMode = "light";
  mapEl.background = { color: [238, 241, 236, 1] };
  await Promise.race([mapEl.viewOnReady(), new Promise((r) => setTimeout(r, 12000))]).catch((e) => console.warn("view", e));
  S.view = mapEl.view;

  createMyLayers();
  setupSketch();

  const opsLoaded = Promise.all([geodeticLengthOperator.geodeticLengthLoad(), geodeticAreaOperator.geodeticAreaLoad(), projectOperator.projectLoad()]).catch((e) => console.warn("operators", e));
  await opsLoaded;

  const pendingTrack = await loadMyData().catch((e) => { console.error(e); toast("Local data load error", true); });

  // Restore external + offline layers (non-blocking)
  db.all("offline").then((recs) => recs.forEach((r) => addOfflineLayer(r).catch((e) => console.warn(e))));
  db.all("layers").then((cfgs) => cfgs.forEach((c) => addExternal(c, { persist: false, zoom: false })));

  bindUi();
  $("#splash").classList.add("hide");
  setTimeout(() => $("#splash").remove(), 400);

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

  if ("serviceWorker" in navigator && import.meta.env.PROD) {
    navigator.serviceWorker.register("sw.js").catch((e) => console.warn("SW", e));
  }
}

function bindUi() {
  const v = S.view;
  $$("#bottomnav button").forEach((b) => (b.onclick = () => {
    const p = b.dataset.panel;
    if (S.mode) exitMode();
    if (S.panel === p) return closeSheet();
    ({ draw: openDrawPanel, measure: () => openMeasurePanel(), track: openTrackPanel, layers: () => openLayersPanel(), query: openQueryPanel, more: openMorePanel })[p]();
  }));
  $("#sheetClose").onclick = closeSheet;
  $("#btnZoomIn").onclick = () => v.goTo({ zoom: v.zoom + 1 }, { duration: 250 }).catch(() => {});
  $("#btnZoomOut").onclick = () => v.goTo({ zoom: v.zoom - 1 }, { duration: 250 }).catch(() => {});
  $("#btnLocate").onclick = onLocateClick;
  $("#btnCenter").onclick = () => setCenterMode($("#centerBox").hidden);
  $("#btnNorth").onclick = () => v.goTo({ rotation: 0 }).catch(() => {});
  $("#btnHome").onclick = async () => {
    const exts = [];
    for (const k of [...MY_KEYS, "tracks"]) {
      try { const r = await S.my[k].queryExtent(); if (r.count) exts.push(r.extent); } catch (e) { /* */ }
    }
    if (!exts.length) return toast("Abhi koi data nahi");
    zoomTo(exts.reduce((a, b) => a.union(b)));
  };
  $("#btnCopyCenter").onclick = async () => {
    try { await navigator.clipboard.writeText($("#centerText").textContent); toast("Copy ho gaya"); } catch (e) { toast("Copy nahi hua", true); }
  };
  $("#btnPointAtCenter").onclick = () => {
    const c = toGeo(v.center);
    setCenterMode(false);
    addPointAt(c.x, c.y);
  };
  $("#btnUndo").onclick = () => S.svm.undo();
  $("#btnRedo").onclick = () => S.svm.redo();
  $("#btnCancelAction").onclick = () => exitMode(true);
  $("#btnFinish").onclick = () => S.svm.complete();
  $("#filterChip").onclick = () => { [...S.filters.keys()].forEach((l) => setFilter(l, null)); toast("Sab filters hat gaye"); };

  v.on("click", async (e) => {
    if (S.mode) return;
    const internal = new Set([S.sketchLayer, S.measureLayer, S.gpsLayer, S.liveTrackLayer]);
    try {
      const res = await v.hitTest(e);
      const hit = res.results.find((r) => r.type === "graphic" && r.graphic?.layer && !internal.has(r.graphic.layer));
      if (!hit) return;
      const g = hit.graphic;
      if (MY_KEYS.some((k) => S.my[k] === g.layer)) return openFeatureDetail(g.attributes.uid);
      if (g.layer === S.my.tracks) return openTrackDetail(g.attributes.uid);
      const oidF = g.layer.objectIdField;
      if (oidF && g.attributes?.[oidF] != null) highlight(g.layer, [g.attributes[oidF]]);
      openExternalInfo(g, g.layer);
    } catch (err) { console.warn(err); }
  });
  v.on("drag", () => { if (S.gps.state === "follow") setLocateState("on"); });
  reactiveUtils.watch(() => v.center, updateCenterText);
  reactiveUtils.watch(() => v.rotation, (r) => ($("#btnNorth").hidden = Math.abs(r) < 0.5));
  let vpTimer;
  reactiveUtils.watch(() => v.stationary, (st) => {
    if (!st) return;
    clearTimeout(vpTimer);
    vpTimer = setTimeout(() => { const c = toGeo(v.center); db.kvSet("viewpoint", { center: [c.x, c.y], zoom: v.zoom }); }, 800);
  });

  const net = () => ($("#netChip").hidden = navigator.onLine);
  window.addEventListener("online", net);
  window.addEventListener("offline", net);
  net();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && S.rec) { acquireWakeLock(); }
    if (document.visibilityState === "hidden" && S.rec) persistRec(true);
  });
  window.addEventListener("pagehide", () => S.rec && persistRec(true));
}

window.GeoField = S; // handy for debugging from Safari Web Inspector
init().catch((e) => {
  console.error(e);
  $("#splash .splash-text").textContent = `Start error: ${e.message}`;
});
