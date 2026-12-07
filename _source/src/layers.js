// Table of contents (ArcGIS Pro style), basemaps, ArcGIS services, imported reference layers, layer ordering.
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import GeoJSONLayer from "@arcgis/core/layers/GeoJSONLayer.js";
import Layer from "@arcgis/core/layers/Layer.js";
import TileLayer from "@arcgis/core/layers/TileLayer.js";
import ImageryLayer from "@arcgis/core/layers/ImageryLayer.js";
import WMTSLayer from "@arcgis/core/layers/WMTSLayer.js";
import WMSLayer from "@arcgis/core/layers/WMSLayer.js";
import Field from "@arcgis/core/layers/support/Field.js";
import RasterFunction from "@arcgis/core/layers/support/RasterFunction.js";
import Graphic from "@arcgis/core/Graphic.js";
import * as rendererJsonUtils from "@arcgis/core/renderers/support/jsonUtils.js";
import * as geomJsonUtils from "@arcgis/core/geometry/support/jsonUtils.js";
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils.js";
import { db, uid } from "./db.js";
import { S, WGS84, showSheet, closeSheet, zoomTo, saveSettings, shareDefault } from "./state.js";
import { $, $$, esc, toast, confirmDialog, fmtDate, shareOrDownload, safeName } from "./util.js";
import {
  sortedFcs, saveFc, applyFcStyle, openSymbology, openFcSchema, openAttributeTable, openNewFcDialog, swatchHtml, rendererFor,
  GEOM_LABEL, FIELD_TYPES,
} from "./fclasses.js";
import { setActionBar, hideActionBar, cancelSketch } from "./features.js";

export const BASEMAPS = [
  { id: "satellite", name: "Imagery", sw: "linear-gradient(135deg,#4b5a3a,#8a7f5c 55%,#33402c)" },
  { id: "hybrid", name: "Hybrid", sw: "linear-gradient(135deg,#4b5a3a,#8a7f5c),repeating-linear-gradient(45deg,transparent 0 9px,#fff6 9px 11px)" },
  { id: "topo-vector", name: "Topographic", sw: "linear-gradient(135deg,#e9efd9,#cfe0b8 60%,#f3e6c8)" },
  { id: "streets-vector", name: "Streets", sw: "linear-gradient(135deg,#f4f1ea,#fde3a7 50%,#f4f1ea)" },
  { id: "streets-navigation-vector", name: "Navigation", sw: "linear-gradient(135deg,#eef2f6,#ffd27a 50%,#eef2f6)" },
  { id: "gray-vector", name: "Light gray", sw: "linear-gradient(135deg,#f2f2f2,#d6d6d6)" },
  { id: "dark-gray-vector", name: "Dark gray", sw: "linear-gradient(135deg,#3a3a3a,#1f1f1f)" },
  { id: "osm", name: "OpenStreetMap", sw: "linear-gradient(135deg,#f2efe9,#aad3df 60%,#cdebb0)" },
  { id: "terrain", name: "Terrain", sw: "linear-gradient(135deg,#d8d2c4,#a59c88)" },
  { id: "none", name: "Blank (offline)", sw: "repeating-linear-gradient(45deg,#fff 0 8px,#eee 8px 16px)" },
];
export const IMAGERY_PRESETS = [
  { title: "Esri World Imagery", kind: "tile", url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer", note: "Public tiled imagery" },
  { title: "World Imagery (Clarity)", kind: "tile", url: "https://clarity.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer", note: "Sharper, recent imagery where available" },
  { title: "Landsat Multispectral", kind: "imagery", url: "https://landsat2.arcgis.com/arcgis/rest/services/Landsat/MS/ImageServer", note: "Living Atlas image service, raster functions (NDVI etc.)" },
  { title: "Sentinel-2 Views", kind: "imagery", url: "https://sentinel.arcgis.com/arcgis/rest/services/Sentinel2/ImageServer", note: "Living Atlas, may ask for ArcGIS sign-in" },
];

// ---------------------------------------------------------------- ordering / snapping
export function orderLayers() {
  if (!S.map) return;
  const extImg = S.ext.filter((e) => e.layer && e.cfg.category === "imagery").map((e) => e.layer);
  const packs = S.packs.map((p) => p.layer);
  const data = S.ext.filter((e) => e.layer && e.cfg.category !== "imagery").map((e) => e.layer);
  const off = S.offline.map((o) => o.layer);
  const fcs = sortedFcs().map((fc) => S.fcLayers.get(fc.id)).filter(Boolean);
  const top = [S.tracksLayer, S.bookmarksLayer, S.liveTrackLayer, S.toolLayer, S.measureLayer, S.sketchLayer, S.gpsLayer, S.pinLayer].filter(Boolean);
  const order = [...extImg, ...packs, ...data, ...off, ...fcs, ...top];
  order.forEach((l, i) => S.map.layers.includes(l) && S.map.reorder(l, i));
}
export function refreshSnapping() {
  if (!S.svm) return;
  S.svm.snappingOptions.featureSources = [...S.fcLayers.values()].map((layer) => ({ layer }));
}
export function drawRectangle(cb) {
  closeSheet();
  cancelSketch();
  S.mode = "rect";
  S.svm.layer = S.measureLayer;
  const h = S.svm.on("create", (e) => {
    if (e.state === "complete") {
      h.remove();
      S.mode = null;
      hideActionBar();
      const g = e.graphic.geometry;
      S.measureLayer.remove(e.graphic);
      const ext = g.extent.spatialReference.isWebMercator ? g.extent : webMercatorUtils.geographicToWebMercator(g.extent);
      cb(ext);
    } else if (e.state === "cancel") { h.remove(); S.mode = null; hideActionBar(); }
  });
  S.svm.create("rectangle", { mode: "click" });
  setActionBar("Rectangle ke do kone tap karein", { undo: false, finish: false });
}

// ---------------------------------------------------------------- basemaps
export async function setBasemap(id, persist = true) {
  try {
    S.map.basemap = id === "none" ? null : id;
    S.currentBasemap = id;
    if (persist) await db.kvSet("basemap", id);
  } catch (e) {
    toast("Basemap load nahi hua", true);
  }
}
function openBasemaps(onBack) {
  const cur = S.map.basemap ? S.currentBasemap : "none";
  showSheet({
    title: "Basemap",
    onBack,
    html: `<div class="bm-grid">${BASEMAPS.map((b) => `<button data-bm="${b.id}" class="${b.id === cur ? "on" : ""}"><div class="sw" style="background:${b.sw}"></div><span>${b.name}</span></button>`).join("")}</div>
      <div class="note" style="margin-top:10px">Internet na ho to online basemap load nahi hota. Desert mein offline imagery (TOC → Offline imagery) on karein aur basemap "Blank" rakhein.</div>`,
    bind: (el) => $$("[data-bm]", el).forEach((b) => (b.onclick = async () => { await setBasemap(b.dataset.bm); onBack ? onBack() : openBasemaps(); })),
  });
}

// ---------------------------------------------------------------- ArcGIS services
function detectKind(url) {
  const u = url.toLowerCase();
  if (/wmts/.test(u)) return "wmts";
  if (/service=wms|\/wms\b|wmsserver/.test(u)) return "wms";
  return "url";
}
async function createExternalLayer(cfg) {
  const { registerFor } = await import("./auth.js");
  if (cfg.url) registerFor(cfg.url);
  let layer;
  if (cfg.kind === "team") {
    const { addTeamLayer } = await import("./live.js");
    S.ext = S.ext.filter((e) => e.cfg !== cfg);
    return (await addTeamLayer(cfg.url, cfg.follow, false)).layer;
  }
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
  if (cfg.rasterFunction && layer.type === "imagery") layer.rasterFunction = new RasterFunction({ functionName: cfg.rasterFunction });
  return layer;
}
export async function addExternal(cfg, { persist = true, zoom = true } = {}) {
  if (cfg.kind === "team") {
    const { addTeamLayer } = await import("./live.js");
    return addTeamLayer(cfg.url, cfg.follow, false);
  }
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
export function featureLayersOf(layer) {
  if (!layer) return [];
  if (["feature", "geojson", "csv"].includes(layer.type)) return [layer];
  if (layer.allLayers) return layer.allLayers.filter((l) => ["feature", "geojson", "csv"].includes(l.type)).toArray();
  return [];
}
export function openServiceAdd(onBack = openToc) {
  showSheet({
    title: "ArcGIS service add karein",
    tall: true,
    onBack,
    html: `
      <div class="stack">
        <label class="field">Service URL (FeatureServer / MapServer / ImageServer / WMTS / WMS)
          <input type="url" id="lyUrl" placeholder="https://…/FeatureServer/0" autocapitalize="off" autocorrect="off" /></label>
        <button class="btn primary" id="lyAddUrl">URL se add karein</button>
        <div class="sec" style="margin-top:6px">Ya portal item</div>
        <label class="field">Item ID<input type="text" id="lyItem" placeholder="32-character item id" autocapitalize="off" /></label>
        <label class="field">Portal URL<input type="url" id="lyPortal" value="${esc(S.settings.portalUrl)}" autocapitalize="off" /></label>
        <button class="btn" id="lyAddItem">Item add karein</button>
      </div>
      <div class="sec">Online imagery presets</div>
      <div class="list">${IMAGERY_PRESETS.map((p, i) => `
        <div class="item"><div class="body"><div class="t">${esc(p.title)}</div><div class="s">${esc(p.note)}</div></div>
        <button class="btn sm primary" data-preset="${i}">Add</button></div>`).join("")}</div>
      <div class="note" style="margin-top:10px">Secured service ke liye pehle More → Settings → ArcGIS sign-in karein.</div>`,
    bind: (el) => {
      $("#lyAddUrl").onclick = async () => {
        const url = $("#lyUrl").value.trim();
        if (!/^https?:\/\//i.test(url)) return toast("Sahi URL dein (https://…)", true);
        toast("Layer load ho rahi hai…", false, 15000);
        const kind = detectKind(url);
        const e = await addExternal({ id: `ext-${uid()}`, kind: kind === "url" && /imageserver/i.test(url) ? "imagery" : kind, url });
        toast(e.error ? `Error: ${e.error}` : `Add ho gayi: ${e.cfg.title}`, !!e.error, 5000);
        openToc();
      };
      $("#lyAddItem").onclick = async () => {
        const itemId = $("#lyItem").value.trim();
        const portalUrl = $("#lyPortal").value.trim() || S.settings.portalUrl;
        if (!/^[0-9a-f]{32}$/i.test(itemId)) return toast("Item ID 32 characters ka hota hai", true);
        toast("Item load ho raha hai…", false, 15000);
        const e = await addExternal({ id: `ext-${uid()}`, kind: "item", itemId, portalUrl });
        toast(e.error ? `Error: ${e.error}` : `Add ho gaya: ${e.cfg.title}`, !!e.error, 5000);
        openToc();
      };
      $$("[data-preset]", el).forEach((b) => (b.onclick = async () => {
        const p = IMAGERY_PRESETS[+b.dataset.preset];
        toast("Imagery load ho rahi hai…", false, 15000);
        const e = await addExternal({ id: `ext-${uid()}`, kind: p.kind, url: p.url, title: p.title, category: "imagery" }, { zoom: false });
        toast(e.error ? `Error: ${e.error}` : `${p.title} add ho gayi`, !!e.error, 5000);
        openToc();
      }));
    },
  });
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
      id: `off-${uid()}`, kind: "esrijson", sourceId: entry.cfg.id, title: `${L.title} (offline)`, geometryType: L.geometryType,
      objectIdField: L.objectIdField, fields: L.fields.map((f) => f.toJSON()), renderer: L.renderer ? L.renderer.toJSON() : null,
      features: feats.map((f) => ({ attributes: f.attributes, geometry: f.geometry ? f.geometry.toJSON() : null })), created: Date.now(), visible: true,
      shared: shareDefault("layer"),
    };
    await db.put("offline", rec);
    await addOfflineLayer(rec);
    total += feats.length;
  }
  toast(`Offline copy save: ${total} features`);
}

// ---------------------------------------------------------------- imported reference layers
// sync pulled a new / changed / removed imported layer → rebuild just that layer
export async function reloadOfflineLayer(id) {
  const cur = S.offline.find((x) => x.rec.id === id);
  if (cur) { S.map.remove(cur.layer); S.offline = S.offline.filter((x) => x !== cur); }
  const rec = await db.get("offline", id);
  if (rec && (rec.text || rec.features)) await addOfflineLayer(rec);
}
export async function addOfflineLayer(rec) {
  if (!rec.text && !rec.features) return null; // team layer whose contents are still downloading
  let layer;
  if (rec.kind === "geojson") {
    const url = URL.createObjectURL(new Blob([rec.text], { type: "application/geo+json" }));
    layer = new GeoJSONLayer({ url, title: rec.title, outFields: ["*"], popupEnabled: false });
    if (rec.symbol && rec.geometryType) layer.renderer = rendererFor(rec.geometryType, rec.symbol, rec.renderer);
    if (rec.labels || rec.labelField) applyRefLabels(layer, rec);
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
    if (rec.symbol) layer.renderer = rendererFor(rec.geometryType, rec.symbol, rec.renderer2);
    else if (rec.renderer) { try { layer.renderer = rendererJsonUtils.fromJSON(rec.renderer); } catch (e) { /* default */ } }
  }
  layer.id = rec.id;
  layer.visible = rec.visible !== false;
  layer.opacity = rec.opacity ?? 1;
  S.offline.push({ rec, layer });
  S.map.add(layer);
  orderLayers();
  return layer;
}
async function applyRefLabels(layer, rec) {
  const { applyLabels, normalizeLabelCfg } = await import("./labels.js");
  applyLabels(layer, rec.geometryType, rec.labels || normalizeLabelCfg(rec.labelField || null, rec.label));
}
async function removeOffline(o) {
  S.map.remove(o.layer);
  S.offline = S.offline.filter((x) => x !== o);
  await db.del("offline", o.rec.id);
}
function refFieldsOf(layer) {
  return (layer.fields || []).filter((f) => !["oid", "geometry", "global-id"].includes(f.type) && !f.name.startsWith("__"))
    .map((f) => ({ name: f.name, alias: f.alias || f.name, type: f.type === "string" ? "text" : f.type }));
}

// ---------------------------------------------------------------- TOC
export async function openToc() {
  const fcs = sortedFcs().slice().reverse(); // top-most first, like ArcGIS Pro
  const counts = {};
  for (const fc of fcs) counts[fc.id] = await db.countByIndex("features", "fcId", fc.id);
  const trackCount = (await db.all("tracks")).filter((t) => t.status === "done").length;
  const extData = S.ext.filter((e) => e.cfg.category !== "imagery");
  const extImg = S.ext.filter((e) => e.cfg.category === "imagery");
  const chk = (id, on) => `<label class="switch"><input type="checkbox" data-vis="${esc(id)}" ${on ? "checked" : ""}><span></span></label>`;
  const bm = BASEMAPS.find((b) => b.id === (S.map.basemap ? S.currentBasemap : "none"));
  const row = (id, vis, icon, title, sub, menu = true) => `
    <div class="item toc-item" data-row="${esc(id)}">${chk(id, vis)}<div class="gicon">${icon}</div>
      <div class="body tap" data-open="${esc(id)}"><div class="t">${esc(title)}</div><div class="s">${sub}</div></div>
      ${menu ? `<button class="btn sm" data-open="${esc(id)}">⋯</button>` : ""}</div>`;
  const group = (title, inner, extra = "") => `<div class="toc-group"><div class="toc-head"><span>${title}</span>${extra}</div><div class="list">${inner || `<div class="item"><div class="muted">Khali</div></div>`}</div></div>`;
  const { packInfo } = await import("./tiles.js");
  showSheet({
    title: "Contents",
    panel: "layers",
    tall: true,
    html: `
      <div class="grid3" style="margin-bottom:10px">
        <button class="btn primary" id="tocAdd">+ Add data</button>
        <button class="btn" id="tocNewFc">+ Feature class</button>
        <button class="btn" id="tocBm">Basemap</button>
      </div>
      <label class="row" style="margin-bottom:8px"><label class="switch"><input type="checkbox" id="tocLabels" ${S.settings.labels ? "checked" : ""}><span></span></label><span>Labels on map</span></label>
      ${group("Feature classes", fcs.filter((fc) => !fc._remote).map((fc) => row(`fc:${fc.id}`, fc.visible !== false, swatchHtml(fc.geometryType, fc.symbol), fc.name, `${GEOM_LABEL[fc.geometryType]} • ${counts[fc.id]} features${fc.shared ? " • 👥 Shared" : ""}`)).join(""))}
      ${fcs.some((fc) => fc._remote) ? group("Team data (shared)", fcs.filter((fc) => fc._remote).map((fc) => row(`fc:${fc.id}`, fc.visible !== false, swatchHtml(fc.geometryType, fc.symbol), fc.name, `${GEOM_LABEL[fc.geometryType]} • ${counts[fc.id]} features • 👥 ${esc(fc._ownerName || "")}`)).join("")) : ""}
      ${S.bookmarksLayer ? group("Bookmarks", row("bookmarks", S.bookmarksLayer.visible, `<span style="color:#d97706;font-size:20px">★</span>`, "Bookmarks", "Saved places")) : ""}
      ${group("GPS tracks", row("tracks", S.tracksLayer.visible, `<svg viewBox="0 0 24 24" class="sw-ico"><path d="M3 18 L9 10 L14 15 L21 5" stroke="#c026d3" stroke-width="3" fill="none" stroke-dasharray="4 3"/></svg>`, "My Tracks", `${trackCount} tracks`))}
      ${group("Imported layers", S.offline.map((o) => row(`off:${o.rec.id}`, o.layer.visible, o.rec.symbol ? swatchHtml(o.rec.geometryType, o.rec.symbol) : "▤", o.rec.title, `${o.rec._remote ? `👥 ${esc(o.rec._ownerName || "Team")} • ` : o.rec.shared ? "👥 Shared • " : ""}${o.rec.kind === "geojson" ? "Imported" : "Offline copy"} • ${fmtDate(o.rec.created)}`)).join(""))}
      ${group("ArcGIS services", extData.map((e) => row(`ext:${e.cfg.id}`, e.layer?.visible ?? false, e.cfg.kind === "team" ? "🛰" : "☁", e.cfg.title || e.cfg.url, e.error ? `⚠ ${esc(e.error)}` : esc(e.layer?.type || ""))).join(""))}
      ${group("Offline imagery", S.packs.map((p) => row(`pack:${p.rec.id}`, p.layer.visible, "🛰", p.rec.name, esc(packInfo(p.rec)))).join(""), `<button class="btn sm" id="tocDl">Download</button>`)}
      ${group("Online imagery", extImg.map((e) => row(`ext:${e.cfg.id}`, e.layer?.visible ?? false, "🌍", e.cfg.title || e.cfg.url, e.error ? `⚠ ${esc(e.error)}` : esc(e.layer?.type || ""))).join(""), `<button class="btn sm" id="tocSvc">+ Service</button>`)}
      ${group("Basemap", `<div class="item tap" id="tocBm2"><div class="gicon" style="background:${bm?.sw || "#eee"}"></div><div class="body"><div class="t">${esc(bm?.name || "Blank")}</div><div class="s">Tap karke badlein</div></div></div>`)}`,
    bind: (el) => {
      $("#tocAdd").onclick = async () => { const { openAddData } = await import("./importers.js"); openAddData(); };
      $("#tocNewFc").onclick = () => openNewFcDialog(() => openToc());
      $("#tocBm").onclick = () => openBasemaps(openToc);
      $("#tocBm2").onclick = () => openBasemaps(openToc);
      $("#tocDl").onclick = async () => { const { openImageryDownload } = await import("./tiles.js"); openImageryDownload(openToc); };
      $("#tocSvc").onclick = () => openServiceAdd(openToc);
      $("#tocLabels").onchange = async (e) => {
        S.settings.labels = e.target.checked;
        S.fcs.forEach((fc) => applyFcStyle(fc));
        await saveSettings();
      };
      $$("[data-vis]", el).forEach((c) => (c.onchange = () => setVisible(c.dataset.vis, c.checked)));
      $$("[data-open]", el).forEach((b) => (b.onclick = () => openLayerProps(b.dataset.open)));
    },
  });
}
async function setVisible(key, on) {
  const [kind, id] = key.split(/:(.*)/s);
  if (kind === "fc") { const fc = S.fcs.get(id); fc.visible = on; S.fcLayers.get(id).visible = on; await saveFc(fc); }
  else if (key === "tracks") S.tracksLayer.visible = on;
  else if (key === "bookmarks") { S.bookmarksLayer.visible = on; await db.kvSet("bookmarksVisible", on); }
  else if (kind === "off") { const o = S.offline.find((x) => x.rec.id === id); o.layer.visible = on; o.rec.visible = on; await db.put("offline", o.rec); }
  else if (kind === "ext") { const e = S.ext.find((x) => x.cfg.id === id); if (e?.layer) e.layer.visible = on; e.cfg.visible = on; await db.put("layers", e.cfg); }
  else if (kind === "pack") { const p = S.packs.find((x) => x.rec.id === id); p.layer.visible = on; p.rec.visible = on; const { savePack } = await import("./tiles.js"); await savePack(p.rec); }
}
function opacityRow(cur) {
  return `<label class="field" style="margin-top:8px">Transparency: <b id="lpOpV">${Math.round((1 - cur) * 100)}</b>%<input type="range" id="lpOp" min="0" max="100" step="5" value="${Math.round((1 - cur) * 100)}" /></label>`;
}
async function openLayerProps(key) {
  const [kind, id] = key.split(/:(.*)/s);
  const back = () => openToc();
  if (kind === "fc") {
    const fc = S.fcs.get(id);
    const L = S.fcLayers.get(id);
    const list = sortedFcs();
    const idx = list.findIndex((f) => f.id === id);
    return showSheet({
      title: fc.name,
      onBack: back,
      tall: true,
      html: `
        <div class="row" style="margin-bottom:8px">${swatchHtml(fc.geometryType, fc.symbol)}<span class="muted">${GEOM_LABEL[fc.geometryType]} • ${fc.fields.length} fields • ${fc.fields.map((f) => esc(f.alias || f.name)).join(", ")}</span></div>
        ${fc._remote
          ? `<div class="note">👥 <b>${esc(fc._ownerName || "Team member")}</b> ki shared layer. Data sirf owner badal sakta hai; symbology/labels aap apni device par badal sakte hain.</div>`
          : `<label class="row" style="margin:4px 0 10px"><label class="switch"><input type="checkbox" id="lpTeam" ${fc.shared ? "checked" : ""}><span></span></label><span><b>Team ke saath share</b><br><span class="muted">On: is layer ke features sab approved members ko dikhenge (jo feature "Private" set hai wo nahi). Off: sirf aap ki devices.</span></span></label>`}
        <div class="grid2">
          <button class="btn" data-a="zoom">Zoom to layer</button>
          <button class="btn" data-a="table">Attribute table</button>
          <button class="btn" data-a="sym">Symbology</button>
          <button class="btn" data-a="labels">Labels</button>
          ${fc._remote ? "" : `<button class="btn" data-a="fields">Fields / CRS</button>
          <button class="btn" data-a="draw">Draw feature</button>`}
          <button class="btn" data-a="shp">Shapefile export</button>
          <button class="btn" data-a="export">GeoJSON export</button>
          <button class="btn" data-a="up" ${idx === list.length - 1 ? "disabled" : ""}>Upar le jayein</button>
          <button class="btn" data-a="down" ${idx === 0 ? "disabled" : ""}>Neeche le jayein</button>
        </div>
        ${opacityRow(L.opacity)}
        <details class="meta-box" style="margin-top:12px" open><summary>Metadata</summary><div id="lpMeta" class="muted">…</div></details>`,
      bind: (el) => {
        import("./metadata.js").then(({ fcMetadataHtml }) => fcMetadataHtml(fc)).then((h) => { const m = $("#lpMeta"); if (m) m.outerHTML = h; });
        $("#lpTeam") && ($("#lpTeam").onchange = async (e) => {
          fc.shared = e.target.checked;
          await saveFc(fc);
          const { isSignedIn } = await import("./cloud.js");
          toast(fc.shared ? (isSignedIn() ? "Layer team ke saath share hogi" : "Share on — team tak bhejne ke liye More → Team sync mein sign in karein") : "Layer private", false, 3500);
        });
        $("#lpOp").oninput = (e) => { L.opacity = 1 - e.target.value / 100; $("#lpOpV").textContent = e.target.value; };
        $("#lpOp").onchange = async () => { fc.layerOpacity = L.opacity; await saveFc(fc); };
        const act = {
          zoom: async () => { const r = await L.queryExtent(); if (r.count) zoomTo(r.extent); else toast("Layer khali hai"); },
          table: () => openAttributeTable(L, { title: fc.name, fc, onBack: () => openLayerProps(key) }),
          sym: () => openSymbology({
            title: fc.name, geometryType: fc.geometryType, symbol: fc.symbol, renderer: fc.renderer, fields: fc.fields, labelField: fc.labelField, label: fc.label, layer: L,
            choicesFor: (f) => fc.fields.find((x) => x.name === f)?.choices,
            save: async (sym, renderer, labelField, label) => { Object.assign(fc, { symbol: sym, renderer, labelField, label }); await saveFc(fc); applyFcStyle(fc); },
          }, () => openLayerProps(key)),
          fields: () => openFcSchema(id, () => openLayerProps(key)),
          labels: async () => {
            const { openLabels } = await import("./labels.js");
            const { fcLabelCfg } = await import("./fclasses.js");
            openLabels({ title: fc.name, geometryType: fc.geometryType, fields: fc.fields, labels: fcLabelCfg(fc), layer: L, save: async (cfg) => { fc.labels = cfg; await saveFc(fc); applyFcStyle(fc); } }, () => openLayerProps(key));
          },
          shp: async () => { const { exportFcShapefile } = await import("./more.js"); exportFcShapefile(fc); },
          draw: async () => { const { startDraw } = await import("./features.js"); startDraw(id); },
          export: async () => {
            const { exportFcGeoJSON } = await import("./more.js");
            exportFcGeoJSON(fc);
          },
          up: async () => { const o = list[idx + 1]; [fc.order, o.order] = [o.order, fc.order]; if (fc.order === o.order) fc.order++; await saveFc(fc); await saveFc(o); orderLayers(); openLayerProps(key); },
          down: async () => { const o = list[idx - 1]; [fc.order, o.order] = [o.order, fc.order]; if (fc.order === o.order) fc.order--; await saveFc(fc); await saveFc(o); orderLayers(); openLayerProps(key); },
        };
        $$("[data-a]", el).forEach((b) => (b.onclick = () => act[b.dataset.a]()));
      },
    });
  }
  if (key === "bookmarks") { const { openBookmarks } = await import("./bookmarks.js"); return openBookmarks(); }
  if (key === "tracks") {
    return showSheet({
      title: "My Tracks",
      onBack: back,
      html: `<div class="grid2"><button class="btn" id="lpTr">Tracks panel</button><button class="btn" id="lpTab">Attribute table</button></div>${opacityRow(S.tracksLayer.opacity)}`,
      bind: () => {
        $("#lpOp").oninput = (e) => { S.tracksLayer.opacity = 1 - e.target.value / 100; $("#lpOpV").textContent = e.target.value; };
        $("#lpTr").onclick = async () => { const { openTrackPanel } = await import("./gps.js"); openTrackPanel(); };
        $("#lpTab").onclick = () => openAttributeTable(S.tracksLayer, { title: "Tracks", onBack: () => openLayerProps(key) });
      },
    });
  }
  if (kind === "off") {
    const o = S.offline.find((x) => x.rec.id === id);
    await o.layer.load().catch(() => {});
    const gt = o.rec.geometryType || o.layer.geometryType;
    return showSheet({
      title: o.rec.title,
      onBack: back,
      html: `
        ${o.rec._remote
          ? `<div class="note">👥 <b>${esc(o.rec._ownerName || "Team member")}</b> ki shared imported layer. Symbology/labels aap apni device par badal sakte hain.</div>`
          : `<label class="row" style="margin:4px 0 10px"><label class="switch"><input type="checkbox" id="lpTeam" ${o.rec.shared ? "checked" : ""}><span></span></label><span><b>Team ke saath share</b><br><span class="muted">On: ye layer (features ke saath) sab members ke map par aa jayegi.</span></span></label>`}
        <div class="grid2">
          <button class="btn" data-a="zoom">Zoom to layer</button>
          <button class="btn" data-a="table">Attribute table</button>
          <button class="btn" data-a="sym">Symbology</button>
          <button class="btn" data-a="labels">Labels</button>
          <button class="btn" data-a="edit">Editable class banayein</button>
          ${o.rec._remote ? "" : `<button class="btn danger" data-a="del">Remove</button>`}
        </div>${opacityRow(o.layer.opacity)}
        <details class="meta-box" style="margin-top:12px" open><summary>Metadata</summary><div id="lpMeta" class="muted">…</div></details>`,
      bind: (el) => {
        import("./metadata.js").then(({ layerMetadataHtml }) => layerMetadataHtml(o.layer)).then((h) => { const m = $("#lpMeta"); if (m) m.outerHTML = h; });
        $("#lpOp").oninput = (e) => { o.layer.opacity = 1 - e.target.value / 100; $("#lpOpV").textContent = e.target.value; };
        $("#lpOp").onchange = async () => { o.rec.opacity = o.layer.opacity; await db.put("offline", o.rec); };
        $("#lpTeam") && ($("#lpTeam").onchange = async (e) => {
          o.rec.shared = e.target.checked;
          await db.put("offline", o.rec);
          toast(o.rec.shared ? "Layer team ke saath share hogi" : "Layer private");
        });
        const act = {
          zoom: () => zoomTo(o.layer.fullExtent),
          table: () => openAttributeTable(o.layer, { title: o.rec.title, onBack: () => openLayerProps(key) }),
          sym: () => openSymbology({
            title: o.rec.title, geometryType: gt, layer: o.layer, fields: refFieldsOf(o.layer), labelField: o.rec.labelField, label: o.rec.label,
            symbol: o.rec.symbol || (gt === "point" ? { color: "#e6194b", size: 9 } : gt === "polyline" ? { color: "#e6194b", width: 2.5 } : { color: "#e6194b", fillOpacity: 0.15, outlineWidth: 2 }),
            renderer: o.rec.kind === "geojson" ? o.rec.renderer : o.rec.renderer2,
            save: async (sym, renderer, labelField, label) => {
              o.rec.symbol = sym;
              if (o.rec.kind === "geojson") o.rec.renderer = renderer; else o.rec.renderer2 = renderer;
              o.rec.labelField = labelField; o.rec.label = label;
              await db.put("offline", o.rec);
            },
          }, () => openLayerProps(key)),
          edit: async () => {
            const q = o.layer.createQuery(); q.where = "1=1"; q.outFields = ["*"]; q.returnGeometry = true; q.outSpatialReference = WGS84;
            const r = await o.layer.queryFeatures(q);
            const { addAsFeatureClass } = await import("./importers.js");
            const { geojsonFromGraphic } = await import("./more.js");
            const part = { name: o.rec.title, gtype: gt, features: r.features.map((f) => ({ type: "Feature", properties: Object.fromEntries(Object.entries(f.attributes).filter(([k]) => !k.startsWith("__") && k !== o.layer.objectIdField)), geometry: geojsonFromGraphic(f.geometry) })) };
            let nm = o.rec.title, k = 2;
            while ([...S.fcs.values()].some((f) => f.name.toLowerCase() === nm.toLowerCase())) nm = `${o.rec.title} ${k++}`;
            const res = await addAsFeatureClass(part, nm);
            toast(`"${nm}" ban gayi (${res.n} features). Reference layer hide kar di.`, false, 5000);
            o.layer.visible = false; o.rec.visible = false; await db.put("offline", o.rec);
            openToc();
          },
          labels: async () => {
            const { openLabels, normalizeLabelCfg } = await import("./labels.js");
            openLabels({ title: o.rec.title, geometryType: gt, fields: refFieldsOf(o.layer), labels: o.rec.labels || normalizeLabelCfg(o.rec.labelField || null, o.rec.label), layer: o.layer, save: async (cfg) => { o.rec.labels = cfg; await db.put("offline", o.rec); } }, () => openLayerProps(key));
          },
          del: async () => { if (await confirmDialog("Layer remove?", o.rec.title, "Remove", true)) { await removeOffline(o); openToc(); } },
        };
        $$("[data-a]", el).forEach((b) => (b.onclick = () => act[b.dataset.a]()));
      },
    });
  }
  if (kind === "ext") {
    const e = S.ext.find((x) => x.cfg.id === id);
    const isImg = e.layer?.type === "imagery" && e.layer.rasterFunctionInfos?.length;
    const canOffline = featureLayersOf(e.layer).length > 0;
    return showSheet({
      title: e.cfg.title || "Service",
      onBack: back,
      html: `
        ${e.error ? `<div class="note warn">⚠ ${esc(e.error)}</div>` : ""}
        <div class="muted" style="word-break:break-all">${esc(e.cfg.url || e.cfg.itemId || "")}</div>
        <div class="grid2" style="margin-top:8px">
          ${e.layer ? `<button class="btn" data-a="zoom">Zoom</button>` : `<button class="btn" data-a="retry">Retry</button>`}
          ${canOffline ? `<button class="btn" data-a="table">Attribute table</button><button class="btn" data-a="offline">Offline copy (poori)</button><button class="btn" data-a="offlineExt">Offline copy (is area ki)</button>` : ""}
          <button class="btn danger" data-a="del">Remove</button>
        </div>
        ${e.layer ? opacityRow(e.layer.opacity) : ""}
        <details class="meta-box" style="margin-top:12px"><summary>Metadata</summary><div id="lpMeta" class="muted">…</div></details>
        ${isImg ? `<label class="field" style="margin-top:8px">Raster function<select id="lpRf"><option value="">Default</option>${e.layer.rasterFunctionInfos.map((r) => `<option ${r.name === e.cfg.rasterFunction ? "selected" : ""}>${esc(r.name)}</option>`).join("")}</select></label>` : ""}`,
      bind: (el) => {
        if (e.layer) import("./metadata.js").then(({ layerMetadataHtml }) => layerMetadataHtml(featureLayersOf(e.layer)[0] || e.layer)).then((h) => { const m = $("#lpMeta"); if (m) m.outerHTML = h; });
        $("#lpOp") && ($("#lpOp").oninput = (ev) => { e.layer.opacity = 1 - ev.target.value / 100; e.cfg.opacity = e.layer.opacity; $("#lpOpV").textContent = ev.target.value; });
        $("#lpOp") && ($("#lpOp").onchange = () => db.put("layers", e.cfg));
        $("#lpRf") && ($("#lpRf").onchange = (ev) => { const v = ev.target.value; e.cfg.rasterFunction = v || null; e.layer.rasterFunction = v ? new RasterFunction({ functionName: v }) : null; db.put("layers", e.cfg); });
        const act = {
          zoom: () => zoomTo(e.layer.fullExtent),
          retry: async () => { S.ext = S.ext.filter((x) => x !== e); await addExternal(e.cfg, { persist: false }); openToc(); },
          table: () => openAttributeTable(featureLayersOf(e.layer)[0], { title: e.cfg.title, onBack: () => openLayerProps(key) }),
          offline: async () => { try { await makeOfflineCopy(e, false); openToc(); } catch (er) { toast(`Error: ${er.message}`, true, 5000); } },
          offlineExt: async () => { try { await makeOfflineCopy(e, true); openToc(); } catch (er) { toast(`Error: ${er.message}`, true, 5000); } },
          del: async () => { if (await confirmDialog("Layer remove?", e.cfg.title || "", "Remove", true)) { await removeExternal(e); openToc(); } },
        };
        $$("[data-a]", el).forEach((b) => (b.onclick = () => act[b.dataset.a]()));
      },
    });
  }
  if (kind === "pack") {
    const { zoomToPack, removePack, savePack, packInfo } = await import("./tiles.js");
    const p = S.packs.find((x) => x.rec.id === id);
    return showSheet({
      title: p.rec.name,
      onBack: back,
      html: `
        <div class="muted">${esc(packInfo(p.rec))}</div>
        ${p.rec.kind === "geotiff" && !p.rec.overviews && p.rec.width * p.rec.height > 25e6 ? `<div class="note warn" style="margin-top:8px">Is GeoTIFF mein overviews nahi: door se dekhne par slow hogi. ArcGIS Pro mein "Build Pyramids" / Cloud Optimized GeoTIFF bana kar dobara import karein.</div>` : ""}
        ${p.rec.isDEM ? `<div class="note" style="margin-top:8px">DEM: elevation tool aur profile offline isi se kaam karenge. Range ${Math.round(p.rec.stats?.min)}–${Math.round(p.rec.stats?.max)} m.</div>` : ""}
        <div class="grid2" style="margin-top:8px"><button class="btn" data-a="zoom">Zoom</button><button class="btn danger" data-a="del">Delete (phone se)</button></div>
        ${opacityRow(p.layer.opacity)}`,
      bind: (el) => {
        $("#lpOp").oninput = (ev) => { p.layer.opacity = 1 - ev.target.value / 100; $("#lpOpV").textContent = ev.target.value; };
        $("#lpOp").onchange = () => { p.rec.opacity = p.layer.opacity; savePack(p.rec); };
        const act = {
          zoom: () => zoomToPack(p),
          del: async () => { if (await confirmDialog("Offline imagery delete?", `${p.rec.name} phone se delete ho jayegi.`, "Delete", true)) { await removePack(p); openToc(); } },
        };
        $$("[data-a]", el).forEach((b) => (b.onclick = () => act[b.dataset.a]()));
      },
    });
  }
}
void FIELD_TYPES; void shareOrDownload; void safeName;
