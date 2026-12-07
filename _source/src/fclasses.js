// User-defined feature classes: schema, symbology, client-side layers, attribute tables.
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Graphic from "@arcgis/core/Graphic.js";
import * as geomJsonUtils from "@arcgis/core/geometry/support/jsonUtils.js";
import { db, uid } from "./db.js";
import { S, WGS84, showSheet, closeSheet, highlight, zoomTo, toView, toGeo, geomCenter, coordText } from "./state.js";
import { $, $$, esc, toast, confirmDialog, fmtDate, fmtLength, fmtArea, shareOrDownload, safeName } from "./util.js";
import { orderLayers, refreshSnapping } from "./layers.js";
import { openFeatureDetail } from "./features.js";
import { labelingFor, normalizeLabelCfg } from "./labels.js";
import { crsOptionsHtml, crsName, utmZoneOf } from "./crs.js";

export const FIELD_TYPES = {
  text: { label: "Text", esri: "string" },
  number: { label: "Number (decimal)", esri: "double" },
  integer: { label: "Whole number", esri: "integer" },
  date: { label: "Date / time", esri: "date" },
  choice: { label: "Dropdown (choices)", esri: "string" },
  yesno: { label: "Yes / No", esri: "string" },
};
const RESERVED = new Set(["objectid", "uid", "created_at", "updated_at", "length_m", "area_m2", "att_count", "shape", "fid", "geometry"]);
export const GEOM_LABEL = { point: "Point", polyline: "Line", polygon: "Polygon" };
export const GEOM_ICON = { point: "●", polyline: "╱", polygon: "▰" };
export const PALETTE = ["#e6194b", "#3cb44b", "#4363d8", "#f58231", "#911eb4", "#46c8c8", "#f032e6", "#9a6324", "#808000", "#000075", "#fabed4", "#ffe119", "#469990", "#aaffc3", "#800000"];

const TEMPLATES = [
  { name: "Buildings", geometryType: "point", fields: [["Name", "text"], ["Building type", "choice", ["Residential", "Commercial", "Government", "Mosque", "School", "Other"]], ["Floors", "integer"], ["Condition", "choice", ["Good", "Fair", "Poor", "Ruined"]], ["Notes", "text"]], color: "#dc2626" },
  { name: "Utilities", geometryType: "point", fields: [["Asset ID", "text"], ["Utility type", "choice", ["Electric pole", "Transformer", "Water valve", "Manhole", "Telecom", "Other"]], ["Status", "choice", ["Working", "Damaged", "Unknown"]], ["Notes", "text"]], color: "#2563eb" },
  { name: "Roads", geometryType: "polyline", fields: [["Name", "text"], ["Surface", "choice", ["Paved", "Gravel", "Sand track", "Other"]], ["Lanes", "integer"], ["Notes", "text"]], color: "#f58231" },
  { name: "Parcels", geometryType: "polygon", fields: [["Parcel ID", "text"], ["Land use", "choice", ["Residential", "Agriculture", "Industrial", "Vacant", "Other"]], ["Owner", "text"], ["Notes", "text"]], color: "#059669" },
  { name: "Wells", geometryType: "point", fields: [["Well ID", "text"], ["Depth (m)", "number"], ["Working", "yesno"], ["Surveyed on", "date"], ["Notes", "text"]], color: "#0891b2" },
];

// ---------------------------------------------------------------- schema helpers
export function makeFieldName(alias, existing) {
  let n = String(alias || "field").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 30) || "field";
  if (/^[0-9]/.test(n)) n = `f_${n}`;
  if (RESERVED.has(n)) n = `${n}_1`;
  let out = n, i = 2;
  while (existing.includes(out)) out = `${n}_${i++}`;
  return out;
}
export function esriFields(fc) {
  const base = [
    { name: "OBJECTID", type: "oid" },
    { name: "uid", type: "string", length: 64 },
    { name: "created_at", type: "date", alias: "Created" },
    { name: "updated_at", type: "date", alias: "Updated" },
    { name: "length_m", type: "double", alias: fc.geometryType === "polygon" ? "Perimeter (m)" : "Length (m)" },
    { name: "area_m2", type: "double", alias: "Area (m²)" },
    { name: "att_count", type: "integer", alias: "Attachments" },
  ];
  return base.concat(fc.fields.map((f) => ({ name: f.name, alias: f.alias || f.name, type: FIELD_TYPES[f.type]?.esri || "string", ...(FIELD_TYPES[f.type]?.esri === "string" ? { length: 4000 } : {}) })));
}
export function fieldValueForLayer(f, v) {
  if (v === undefined || v === null || v === "") return null;
  if (f.type === "number") return Number.isFinite(+v) ? +v : null;
  if (f.type === "integer") return Number.isFinite(+v) ? Math.round(+v) : null;
  if (f.type === "date") return typeof v === "number" ? v : Date.parse(v) || null;
  return String(v);
}
export function displayValue(f, v) {
  if (v === undefined || v === null || v === "") return "—";
  if (f?.type === "date") return fmtDate(typeof v === "number" ? v : Date.parse(v));
  return String(v);
}

// ---------------------------------------------------------------- symbology
export function hexToRgb(hex) {
  const h = String(hex || "#475569").replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (hex, a = 1) => [...hexToRgb(hex), a];
export function symbolFor(gtype, sym = {}, colorOverride = null) {
  const c = colorOverride || sym.color || "#475569";
  if (gtype === "point" || gtype === "multipoint") {
    if (sym.icon) return iconSymbol(sym.icon, c, sym.iconStyle || "pin", sym.iconSize ?? 26);
    return {
      type: "simple-marker", style: sym.marker || "circle", size: sym.size ?? 12, color: rgba(c, sym.opacity ?? 1),
      outline: { color: rgba(sym.outlineColor || "#ffffff", 1), width: sym.outlineWidth ?? 2 },
    };
  }
  if (gtype === "polyline") {
    return { type: "simple-line", color: rgba(c, sym.opacity ?? 1), width: sym.width ?? 3, style: sym.lineStyle || "solid", cap: "round", join: "round" };
  }
  const outline = colorOverride || sym.outlineColor || c;
  return {
    type: "simple-fill",
    style: sym.noFill ? "solid" : sym.fillStyle || "solid",
    color: sym.noFill ? [0, 0, 0, 0] : rgba(c, (sym.fillStyle && sym.fillStyle !== "solid") ? Math.max(0.6, sym.fillOpacity ?? 0.25) : sym.fillOpacity ?? 0.25),
    outline: { color: rgba(outline, sym.outlineOpacity ?? 1), width: sym.outlineWidth ?? 2, style: sym.outlineStyle || "solid" },
  };
}
export function rendererFor(gtype, sym, renderer) {
  if (renderer?.type === "unique" && renderer.field) {
    return {
      type: "unique-value",
      field: renderer.field,
      defaultSymbol: symbolFor(gtype, sym),
      defaultLabel: "Other",
      uniqueValueInfos: Object.entries(renderer.values || {}).map(([value, color]) => ({ value, label: value, symbol: symbolFor(gtype, sym, color) })),
    };
  }
  return { type: "simple", symbol: symbolFor(gtype, sym) };
}
export { labelingFor };
export function fcLabelCfg(fc) {
  return fc.labels || normalizeLabelCfg(fc.labelField || null, fc.label);
}
export function swatchHtml(gtype, sym = {}) {
  const c = sym.color || "#475569";
  if (gtype === "polyline") return `<svg viewBox="0 0 24 24" class="sw-ico"><path d="M3 18 L10 9 L15 14 L21 5" stroke="${esc(c)}" stroke-width="${Math.min(5, sym.width || 3)}" fill="none" stroke-dasharray="${sym.lineStyle && sym.lineStyle !== "solid" ? "4 3" : ""}"/></svg>`;
  if (gtype === "polygon") return `<svg viewBox="0 0 24 24" class="sw-ico"><rect x="3" y="5" width="18" height="14" rx="2" fill="${sym.noFill ? "none" : esc(c)}" fill-opacity="${sym.noFill ? 0 : Math.max(0.25, sym.fillOpacity ?? 0.25)}" stroke="${esc(sym.outlineColor || c)}" stroke-width="2"/></svg>`;
  if (sym.icon) return iconImg(sym.icon, c, sym.iconStyle === "plain" ? "plain" : "badge", 22);
  return `<svg viewBox="0 0 24 24" class="sw-ico"><circle cx="12" cy="12" r="6" fill="${esc(c)}" stroke="${esc(sym.outlineColor || "#fff")}" stroke-width="2"/></svg>`;
}

// ---------------------------------------------------------------- layers
export function sortedFcs() {
  return [...S.fcs.values()].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}
// classes this user may draw into / edit (team members' shared classes are read-only)
export const ownFcs = () => sortedFcs().filter((f) => !f._remote);
function makeFcLayer(fc) {
  return new FeatureLayer({
    id: `fc-${fc.id}`,
    title: fc.name,
    source: [],
    fields: esriFields(fc),
    objectIdField: "OBJECTID",
    geometryType: fc.geometryType,
    spatialReference: WGS84,
    renderer: rendererFor(fc.geometryType, fc.symbol, fc.renderer),
    labelingInfo: labelingFor(fc.geometryType, fcLabelCfg(fc)),
    labelsVisible: S.settings.labels && fcLabelCfg(fc).on,
    outFields: ["*"],
    popupEnabled: false,
    visible: fc.visible !== false,
    opacity: fc.layerOpacity ?? 1,
  });
}
export function recToGraphic(rec, fc, attCount = 0) {
  const attributes = {
    uid: rec.uid, created_at: rec.created_at, updated_at: rec.updated_at,
    length_m: rec.length_m ?? null, area_m2: rec.area_m2 ?? null, att_count: attCount,
  };
  fc.fields.forEach((f) => (attributes[f.name] = fieldValueForLayer(f, rec.attrs?.[f.name])));
  return new Graphic({ geometry: geomJsonUtils.fromJSON(rec.geometry), attributes });
}
export async function loadFcFeatures(fc, layer, counts) {
  const recs = await db.byIndex("features", "fcId", fc.id);
  if (!recs.length) return;
  for (let i = 0; i < recs.length; i += 2000) {
    const chunk = recs.slice(i, i + 2000);
    const r = await layer.applyEdits({ addFeatures: chunk.map((rec) => recToGraphic(rec, fc, counts?.[rec.uid] || 0)) });
    r.addFeatureResults.forEach((res, j) => S.oids.set(chunk[j].uid, { fcId: fc.id, oid: res.objectId }));
  }
}
export async function attCounts() {
  const atts = await db.all("attachments");
  const counts = {};
  atts.forEach((a) => (counts[a.featureUid] = (counts[a.featureUid] || 0) + 1));
  return counts;
}
export async function loadAllFcs() {
  const fcs = await db.all("fclasses");
  const counts = await attCounts();
  for (const fc of fcs) {
    S.fcs.set(fc.id, fc);
    const layer = makeFcLayer(fc);
    S.fcLayers.set(fc.id, layer);
    S.map.add(layer);
    await loadFcFeatures(fc, layer, counts);
  }
  orderLayers();
}
export async function rebuildFcLayer(fcId) {
  const fc = S.fcs.get(fcId);
  const old = S.fcLayers.get(fcId);
  if (old) { S.map.remove(old); old.destroy(); }
  for (const [k, v] of S.oids) if (v.fcId === fcId) S.oids.delete(k);
  if (!fc) { S.fcLayers.delete(fcId); refreshSnapping(); return; }
  const layer = makeFcLayer(fc);
  S.fcLayers.set(fcId, layer);
  S.map.add(layer);
  await loadFcFeatures(fc, layer, await attCounts());
  orderLayers();
  refreshSnapping();
}
export function applyFcStyle(fc) {
  const L = S.fcLayers.get(fc.id);
  if (!L) return;
  L.renderer = rendererFor(fc.geometryType, fc.symbol, fc.renderer);
  L.labelingInfo = labelingFor(fc.geometryType, fcLabelCfg(fc));
  L.labelsVisible = S.settings.labels && fcLabelCfg(fc).on;
  L.title = fc.name;
}
export async function saveFc(fc) {
  S.fcs.set(fc.id, fc);
  await db.put("fclasses", fc);
}
export async function layerAdd(fcId, graphic, id) {
  const L = fcId === "tracks" ? S.tracksLayer : S.fcLayers.get(fcId);
  const r = await L.applyEdits({ addFeatures: [graphic] });
  const res = r.addFeatureResults[0];
  if (res.error) throw res.error;
  S.oids.set(id, { fcId, oid: res.objectId });
}
export async function layerUpdate(fcId, graphic, id) {
  const ref = S.oids.get(id);
  if (!ref) return layerAdd(fcId, graphic, id);
  const L = fcId === "tracks" ? S.tracksLayer : S.fcLayers.get(fcId);
  graphic.attributes.OBJECTID = ref.oid;
  await L.applyEdits({ updateFeatures: [graphic] });
}
export async function layerDelete(id) {
  const ref = S.oids.get(id);
  if (!ref) return;
  const L = ref.fcId === "tracks" ? S.tracksLayer : S.fcLayers.get(ref.fcId);
  await L?.applyEdits({ deleteFeatures: [{ objectId: ref.oid }] });
  S.oids.delete(id);
}
export function fcOfLayer(layer) {
  for (const [id, L] of S.fcLayers) if (L === layer) return S.fcs.get(id);
  return null;
}

// ---------------------------------------------------------------- create feature class
export function openNewFcDialog(onDone) {
  showSheet({
    title: "Nayi feature class",
    tall: true,
    html: `
      <label class="field">Naam<input type="text" id="nfName" placeholder="e.g. Buildings, Utilities, Wadis" /></label>
      <label class="field" style="margin-top:8px">Coordinate system<select id="nfCrs">${crsOptionsHtml(4326)}</select></label>
      <div class="muted">Data phone mein WGS 84 mein rakha jata hai aur coordinates/export isi system mein milte hain (ArcGIS Pro ki tarah on-the-fly).</div>
      <div class="sec">Geometry type</div>
      <div class="grid3" id="nfGeom">
        <button class="btn on" data-g="point">● Point</button>
        <button class="btn" data-g="polyline">╱ Line</button>
        <button class="btn" data-g="polygon">▰ Polygon</button>
      </div>
      <div class="sec">Ya template se shuru karein</div>
      <div class="list">${TEMPLATES.map((t, i) => `
        <div class="item tap" data-tpl="${i}"><div class="gicon">${GEOM_ICON[t.geometryType]}</div>
          <div class="body"><div class="t">${esc(t.name)}</div><div class="s">${GEOM_LABEL[t.geometryType]} • ${t.fields.map((f) => esc(f[0])).join(", ")}</div></div></div>`).join("")}</div>
      <button class="btn primary" id="nfCreate" style="width:100%;margin-top:12px">Banayein aur fields design karein</button>`,
    bind: (el) => {
      let g = "point";
      $$("#nfGeom button", el).forEach((b) => (b.onclick = () => { g = b.dataset.g; $$("#nfGeom button", el).forEach((x) => x.classList.toggle("on", x === b)); }));
      const create = async (name, geometryType, fieldsSpec, color) => {
        if (!name) return toast("Naam likhein", true);
        if ([...S.fcs.values()].some((f) => f.name.toLowerCase() === name.toLowerCase())) return toast("Is naam ki class pehle se hai", true);
        const fields = [];
        (fieldsSpec || [["Name", "text"], ["Notes", "text"]]).forEach(([alias, type, choices]) => {
          const f = { name: makeFieldName(alias, fields.map((x) => x.name)), alias, type };
          if (choices) f.choices = choices;
          if (/notes|remarks/i.test(alias) && type === "text") f.multiline = true;
          fields.push(f);
        });
        const c = color || PALETTE[S.fcs.size % PALETTE.length];
        let crs = $("#nfCrs").value;
        if (crs === "utm-auto") { const c = S.view.center; const g = toGeo(c); crs = utmZoneOf(g.x, g.y); }
        const fc = {
          id: `fc-${uid().slice(0, 8)}`, name, geometryType, fields, created: Date.now(), shared: shareDefault("fc"), crs: +crs || 4326, source: { kind: "app" }, order: Math.max(-1, ...sortedFcs().map((x) => x.order ?? 0)) + 1,
          labelField: fields.find((f) => f.type === "text")?.name || null, renderer: { type: "simple" },
          symbol: geometryType === "point" ? { color: c, size: 12, marker: "circle", opacity: 1, outlineColor: "#ffffff", outlineWidth: 2 }
            : geometryType === "polyline" ? { color: c, width: 3.5, lineStyle: "solid", opacity: 1 }
            : { color: c, fillOpacity: 0.25, noFill: false, outlineColor: c, outlineWidth: 2.2, outlineStyle: "solid" },
        };
        await saveFc(fc);
        await rebuildFcLayer(fc.id);
        toast(`"${name}" ban gayi`);
        if (onDone) onDone(fc); else openFcSchema(fc.id);
      };
      $("#nfCreate").onclick = () => create($("#nfName").value.trim(), g, null);
      $$("[data-tpl]", el).forEach((it) => (it.onclick = () => {
        const t = TEMPLATES[+it.dataset.tpl];
        const name = $("#nfName").value.trim() || t.name;
        create(name, t.geometryType, t.fields, t.color);
      }));
    },
  });
}

// ---------------------------------------------------------------- schema editor
export function openFcSchema(fcId, onBack = null) {
  const fc = S.fcs.get(fcId);
  if (!fc) return;
  const typeOpts = (sel) => Object.entries(FIELD_TYPES).map(([k, v]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${v.label}</option>`).join("");
  showSheet({
    title: `Fields: ${fc.name}`,
    tall: true,
    onBack,
    html: `
      <label class="field">Feature class naam<input type="text" id="scName" value="${esc(fc.name)}" /></label>
      <div class="muted" style="margin-top:4px">Geometry: ${GEOM_LABEL[fc.geometryType]} (badli nahi ja sakti)</div>
      <label class="field" style="margin-top:8px">Coordinate system<select id="scCrs">${crsOptionsHtml(fc.crs || 4326)}</select></label>
      <div class="sec">Fields (${fc.fields.length})</div>
      <div class="list" id="scFields">${fc.fields.map((f, i) => `
        <div class="item" data-i="${i}" style="flex-direction:column;align-items:stretch">
          <div class="row"><div class="grow"><div class="t">${esc(f.alias || f.name)}</div>
            <div class="s">${esc(f.name)} • ${FIELD_TYPES[f.type]?.label || f.type}${f.required ? " • required" : ""}${f.choices ? ` • ${f.choices.length} choices` : ""}</div></div>
            <button class="btn sm" data-act="up" ${i === 0 ? "disabled" : ""}>↑</button>
            <button class="btn sm" data-act="edit">Edit</button>
            <button class="btn sm danger" data-act="del">✕</button></div>
        </div>`).join("") || `<div class="item"><div class="muted">Koi field nahi</div></div>`}</div>
      <div class="sec">Naya field</div>
      <div class="stack" id="scNew">
        <label class="field">Field ka naam (alias)<input type="text" id="nfAlias" placeholder="e.g. Owner name, Depth (m)" /></label>
        <label class="field">Type<select id="nfType">${typeOpts("text")}</select></label>
        <label class="field" id="nfChoicesWrap" hidden>Choices (har line par ek)<textarea id="nfChoices" placeholder="Good&#10;Fair&#10;Poor"></textarea></label>
        <label class="row"><label class="switch"><input type="checkbox" id="nfReq"><span></span></label><span>Required</span></label>
        <label class="field">Default value (optional)<input type="text" id="nfDef" /></label>
        <button class="btn primary" id="nfAdd">Field add karein</button>
      </div>
      <div class="sec">Feature class</div>
      <div class="grid2">
        <button class="btn" id="scSave">Naam / CRS save</button>
        <button class="btn danger" id="scDelete">Class delete</button>
      </div>`,
    bind: (el) => {
      $("#nfType").onchange = () => ($("#nfChoicesWrap").hidden = $("#nfType").value !== "choice");
      $("#nfAdd").onclick = async () => {
        const alias = $("#nfAlias").value.trim();
        if (!alias) return toast("Field ka naam likhein", true);
        const type = $("#nfType").value;
        const f = { name: makeFieldName(alias, fc.fields.map((x) => x.name)), alias, type };
        if (type === "choice") {
          f.choices = $("#nfChoices").value.split("\n").map((s) => s.trim()).filter(Boolean);
          if (!f.choices.length) return toast("Kam az kam ek choice likhein", true);
        }
        if (type === "text" && /notes|remarks|description/i.test(alias)) f.multiline = true;
        if ($("#nfReq").checked) f.required = true;
        if ($("#nfDef").value.trim()) f.default = $("#nfDef").value.trim();
        fc.fields.push(f);
        await saveFc(fc);
        await rebuildFcLayer(fc.id);
        toast(`Field "${alias}" add ho gaya`);
        openFcSchema(fc.id, onBack);
      };
      $("#scSave").onclick = async () => {
        const n = $("#scName").value.trim();
        if (!n) return;
        fc.name = n;
        let crs = $("#scCrs").value;
        if (crs === "utm-auto") { const g = toGeo(S.view.center); crs = utmZoneOf(g.x, g.y); }
        fc.crs = +crs || 4326;
        await saveFc(fc);
        applyFcStyle(fc);
        toast(`Save ho gaya • ${crsName(fc.crs)}`);
      };
      $("#scDelete").onclick = async () => {
        const n = await db.countByIndex("features", "fcId", fc.id);
        if (!(await confirmDialog("Feature class delete?", `"${fc.name}" aur iske ${n} features (attachments samet) hamesha ke liye delete ho jayenge.`, "Delete", true))) return;
        const recs = await db.byIndex("features", "fcId", fc.id);
        for (const r of recs) {
          const atts = await db.byIndex("attachments", "featureUid", r.uid);
          for (const a of atts) await db.del("attachments", a.id);
          await db.del("features", r.uid);
        }
        await db.del("fclasses", fc.id);
        S.fcs.delete(fc.id);
        await rebuildFcLayer(fc.id);
        toast("Delete ho gayi");
        closeSheet();
      };
      $$("#scFields .item[data-i]", el).forEach((it) => {
        const i = +it.dataset.i;
        const f = fc.fields[i];
        $("[data-act=up]", it).onclick = async () => {
          [fc.fields[i - 1], fc.fields[i]] = [fc.fields[i], fc.fields[i - 1]];
          await saveFc(fc);
          openFcSchema(fc.id, onBack);
        };
        $("[data-act=del]", it).onclick = async () => {
          if (!(await confirmDialog("Field delete?", `"${f.alias || f.name}" field aur iski saari values hat jayengi.`, "Delete", true))) return;
          fc.fields.splice(i, 1);
          if (fc.labelField === f.name) fc.labelField = null;
          if (fc.renderer?.field === f.name) fc.renderer = { type: "simple" };
          await saveFc(fc);
          await rebuildFcLayer(fc.id);
          openFcSchema(fc.id, onBack);
        };
        $("[data-act=edit]", it).onclick = () => openFieldEdit(fc, i, () => openFcSchema(fc.id, onBack));
      });
    },
  });
}
function openFieldEdit(fc, i, back) {
  const f = fc.fields[i];
  showSheet({
    title: `Field: ${f.alias || f.name}`,
    onBack: back,
    html: `
      <div class="stack">
        <label class="field">Alias (dikhne wala naam)<input type="text" id="feAlias" value="${esc(f.alias || "")}" /></label>
        <div class="muted">Field name: ${esc(f.name)} • Type: ${FIELD_TYPES[f.type]?.label}</div>
        ${f.type === "choice" ? `<label class="field">Choices (har line par ek)<textarea id="feChoices" style="min-height:120px">${esc((f.choices || []).join("\n"))}</textarea></label>` : ""}
        ${f.type === "text" ? `<label class="row"><label class="switch"><input type="checkbox" id="feMulti" ${f.multiline ? "checked" : ""}><span></span></label><span>Multi-line text</span></label>` : ""}
        <label class="row"><label class="switch"><input type="checkbox" id="feReq" ${f.required ? "checked" : ""}><span></span></label><span>Required</span></label>
        <label class="field">Default value<input type="text" id="feDef" value="${esc(f.default ?? "")}" /></label>
        <button class="btn primary" id="feSave">Save</button>
      </div>`,
    bind: () => {
      $("#feSave").onclick = async () => {
        f.alias = $("#feAlias").value.trim() || f.name;
        if ($("#feChoices")) f.choices = $("#feChoices").value.split("\n").map((s) => s.trim()).filter(Boolean);
        if ($("#feMulti")) f.multiline = $("#feMulti").checked;
        f.required = $("#feReq").checked;
        f.default = $("#feDef").value.trim() || undefined;
        await saveFc(fc);
        await rebuildFcLayer(fc.id);
        toast("Field update ho gaya");
        back();
      };
    },
  });
}

// ---------------------------------------------------------------- symbology editor (feature classes + imported layers)
// target: { title, geometryType, symbol, renderer?, fields?, labelField?, label?, save(sym, renderer, labelField, label), layer }
export function openSymbology(target, onBack = null) {
  const gt = target.geometryType;
  const sym = { ...target.symbol };
  let renderer = target.renderer ? JSON.parse(JSON.stringify(target.renderer)) : { type: "simple" };
  let labelField = target.labelField || "";
  const label = { color: "#142019", size: 11, ...(target.label || {}) };
  const fields = target.fields || [];
  const rank = { choice: 0, yesno: 1, text: 2, string: 2 };
  const catFields = fields.filter((f) => f.type in rank).sort((a, b) => rank[a.type] - rank[b.type]);
  const isPt = gt === "point" || gt === "multipoint", isLine = gt === "polyline", isPoly = gt === "polygon";
  const render = () => {
    showSheet({
      title: `Symbology: ${target.title}`,
      tall: true,
      onBack,
      html: `
        <div class="row" style="gap:12px;margin-bottom:8px"><div id="syPrev" class="sy-prev">${swatchHtml(isPt ? "point" : gt, sym)}</div>
          <div class="muted">Changes map par foran dikhte hain. "Save" dabane par yaad rehte hain.</div></div>
        <div class="tabs"><button class="${renderer.type !== "unique" ? "on" : ""}" data-rt="simple">Single symbol</button>
          ${catFields.length ? `<button class="${renderer.type === "unique" ? "on" : ""}" data-rt="unique">Unique values</button>` : ""}</div>
        <div class="grid2">
          <label class="field">${isPoly ? "Fill color" : "Color"}<input type="color" id="syColor" value="${esc(sym.color || "#475569")}" /></label>
          ${isPt ? `<label class="field">Symbol<select id="syKind"><option value="shape" ${sym.icon ? "" : "selected"}>Shape (circle, square…)</option><option value="icon" ${sym.icon ? "selected" : ""}>Icon (${Object.keys(ICONS).length} icons)</option></select></label>` : ""}
          ${isPt && !sym.icon ? `<label class="field">Shape<select id="syMarker">${["circle", "square", "triangle", "diamond", "cross", "x"].map((m) => `<option ${m === (sym.marker || "circle") ? "selected" : ""}>${m}</option>`).join("")}</select></label>` : ""}
          ${isPt && sym.icon ? `<label class="field">Icon style<select id="syIStyle">${ICON_STYLES.map(([k, n]) => `<option value="${k}" ${k === (sym.iconStyle || "pin") ? "selected" : ""}>${n}</option>`).join("")}</select></label>` : ""}
          ${isLine ? `<label class="field">Line style<select id="syLineStyle">${["solid", "dash", "dot", "dash-dot", "short-dash", "long-dash"].map((m) => `<option ${m === (sym.lineStyle || "solid") ? "selected" : ""}>${m}</option>`).join("")}</select></label>` : ""}
          ${isPoly ? `<label class="field">Outline color<input type="color" id="syOutColor" value="${esc(sym.outlineColor || sym.color || "#475569")}" /></label>` : ""}
          ${isPt ? `<label class="field">Outline color<input type="color" id="syOutColor" value="${esc(sym.outlineColor || "#ffffff")}" /></label>` : ""}
        </div>
        ${isPt && sym.icon ? `<div class="row" style="flex-wrap:wrap;gap:6px;margin:6px 0">${QUICK_COLORS.map((qc) => `<button type="button" class="qc" data-qc="${qc}" style="background:${qc}"></button>`).join("")}</div>
          <label class="field">Icon size: <b id="vISize">${sym.iconSize ?? 26}</b> px<input type="range" id="syISize" min="14" max="56" step="1" value="${sym.iconSize ?? 26}" /></label>
          <div class="ico-pick" id="syIcons">${iconPickerHtml(sym.icon, sym.color || "#e11d48", sym.iconStyle || "pin")}</div>` : ""}
        ${isPt && !sym.icon ? `<label class="field">Size: <b id="vSize">${sym.size ?? 12}</b> px<input type="range" id="sySize" min="4" max="40" step="1" value="${sym.size ?? 12}" /></label>` : ""}
        ${isLine ? `<label class="field">Width: <b id="vWidth">${sym.width ?? 3}</b> px<input type="range" id="syWidth" min="0.5" max="12" step="0.5" value="${sym.width ?? 3}" /></label>` : ""}
        ${!isPoly && !sym.icon ? `<label class="field">Transparency: <b id="vOp">${Math.round((1 - (sym.opacity ?? 1)) * 100)}</b>%<input type="range" id="syOpacity" min="0" max="100" step="5" value="${Math.round((1 - (sym.opacity ?? 1)) * 100)}" /></label>` : ""}
        ${isPoly ? `
          <label class="row" style="margin:8px 0"><label class="switch"><input type="checkbox" id="syNoFill" ${sym.noFill ? "checked" : ""}><span></span></label><span>No fill (sirf outline)</span></label>
          <label class="field">Fill transparency: <b id="vFill">${Math.round((1 - (sym.fillOpacity ?? 0.25)) * 100)}</b>%<input type="range" id="syFill" min="0" max="100" step="5" value="${Math.round((1 - (sym.fillOpacity ?? 0.25)) * 100)}" /></label>
          <label class="field">Fill pattern<select id="syFillStyle">${[["solid", "Solid"], ["backward-diagonal", "Diagonal ╲"], ["forward-diagonal", "Diagonal ╱"], ["diagonal-cross", "Diagonal cross ✕"], ["cross", "Grid +"], ["horizontal", "Horizontal lines"], ["vertical", "Vertical lines"]].map(([k, n]) => `<option value="${k}" ${k === (sym.fillStyle || "solid") ? "selected" : ""}>${n}</option>`).join("")}</select></label>
          <label class="field">Outline style<select id="syOutStyle">${["solid", "dash", "dot", "dash-dot", "none"].map((m) => `<option ${m === (sym.outlineStyle || "solid") ? "selected" : ""}>${m}</option>`).join("")}</select></label>` : ""}
        ${(isPt && !sym.icon) || isPoly ? `<label class="field">Outline width: <b id="vOutW">${sym.outlineWidth ?? 2}</b> px<input type="range" id="syOutW" min="0" max="8" step="0.5" value="${sym.outlineWidth ?? 2}" /></label>` : ""}
        ${renderer.type === "unique" ? `
          <div class="sec">Unique values</div>
          <label class="field">Field<select id="syUField">${catFields.map((f) => `<option value="${esc(f.name)}" ${f.name === renderer.field ? "selected" : ""}>${esc(f.alias || f.name)}</option>`).join("")}</select></label>
          <div class="list" id="syUVals" style="margin-top:8px">${Object.entries(renderer.values || {}).map(([v, c]) => `
            <div class="item"><input type="color" data-uv="${esc(v)}" value="${esc(c)}" style="width:44px;height:36px;padding:0;border:0;background:none"/><div class="body"><div class="t">${esc(v)}</div></div></div>`).join("") || `<div class="item"><div class="muted">Values nahi mili</div></div>`}</div>
          <button class="btn sm" id="syUReload" style="margin-top:6px">Values dobara load karein</button>` : ""}
        <div class="grid2" style="margin-top:12px"><button class="btn" id="syReset">Reset</button><button class="btn primary" id="sySave">Save</button></div>`,
      bind: (el) => {
        const live = () => {
          target.layer.renderer = rendererFor(gt, sym, renderer);
          $("#syPrev").innerHTML = swatchHtml(isPt ? "point" : gt, sym);
        };
        const on = (id, ev, fn) => { const e = $(id, el); if (e) e[ev] = fn; };
        on("#syColor", "oninput", (e) => { sym.color = e.target.value; if (isPoly && !sym.outlineColorSet) { sym.outlineColor = e.target.value; const oc = $("#syOutColor"); if (oc) oc.value = e.target.value; } live(); });
        on("#syOutColor", "oninput", (e) => { sym.outlineColor = e.target.value; sym.outlineColorSet = true; live(); });
        on("#syMarker", "onchange", (e) => { sym.marker = e.target.value; live(); });
        on("#syKind", "onchange", (e) => {
          if (e.target.value === "icon") { sym.icon = sym.icon || "pin"; sym.iconStyle = sym.iconStyle || "pin"; if (!target.symbol?.icon && (sym.color || "").toLowerCase() === "#475569") sym.color = "#e11d48"; }
          else delete sym.icon;
          live(); render();
        });
        on("#syIStyle", "onchange", (e) => { sym.iconStyle = e.target.value; live(); render(); });
        on("#syISize", "oninput", (e) => { sym.iconSize = +e.target.value; $("#vISize").textContent = e.target.value; live(); });
        on("#syFillStyle", "onchange", (e) => { sym.fillStyle = e.target.value; live(); });
        $$("[data-ico]", el).forEach((b) => (b.onclick = () => { sym.icon = b.dataset.ico; $$("[data-ico]", el).forEach((x) => x.classList.toggle("on", x === b)); live(); }));
        $$("[data-qc]", el).forEach((b) => (b.onclick = () => { sym.color = b.dataset.qc; const ci = $("#syColor"); if (ci) ci.value = b.dataset.qc; live(); render(); }));
        on("#syLineStyle", "onchange", (e) => { sym.lineStyle = e.target.value; live(); });
        on("#syOutStyle", "onchange", (e) => { sym.outlineStyle = e.target.value; live(); });
        on("#sySize", "oninput", (e) => { sym.size = +e.target.value; $("#vSize").textContent = e.target.value; live(); });
        on("#syWidth", "oninput", (e) => { sym.width = +e.target.value; $("#vWidth").textContent = e.target.value; live(); });
        on("#syOutW", "oninput", (e) => { sym.outlineWidth = +e.target.value; $("#vOutW").textContent = e.target.value; live(); });
        on("#syOpacity", "oninput", (e) => { sym.opacity = 1 - e.target.value / 100; $("#vOp").textContent = e.target.value; live(); });
        on("#syFill", "oninput", (e) => { sym.fillOpacity = 1 - e.target.value / 100; $("#vFill").textContent = e.target.value; live(); });
        on("#syNoFill", "onchange", (e) => { sym.noFill = e.target.checked; live(); });
        on("#syLabel", "onchange", (e) => { labelField = e.target.value; live(); });
        on("#syLabelColor", "oninput", (e) => { label.color = e.target.value; live(); });
        on("#syLabelSize", "oninput", (e) => { label.size = +e.target.value; $("#vLSize").textContent = e.target.value; live(); });
        const loadUniqueValues = async (field) => {
          const vals = await distinctLayerValues(target.layer, field, target.choicesFor?.(field));
          const prev = renderer.values || {};
          renderer = { type: "unique", field, values: {} };
          vals.slice(0, 40).forEach((v, i) => (renderer.values[v] = prev[v] || PALETTE[i % PALETTE.length]));
          live();
          render();
        };
        $$("[data-rt]", el).forEach((b) => (b.onclick = async () => {
          if (b.dataset.rt === "simple") { renderer = { type: "simple" }; live(); render(); }
          else await loadUniqueValues(renderer.field || catFields[0].name);
        }));
        on("#syUField", "onchange", (e) => loadUniqueValues(e.target.value));
        on("#syUReload", "onclick", () => loadUniqueValues(renderer.field));
        $$("[data-uv]", el).forEach((inp) => (inp.oninput = () => { renderer.values[inp.dataset.uv] = inp.value; live(); }));
        $("#syReset").onclick = () => { Object.assign(sym, target.symbol); renderer = target.renderer ? JSON.parse(JSON.stringify(target.renderer)) : { type: "simple" }; live(); render(); };
        $("#sySave").onclick = async () => {
          delete sym.outlineColorSet;
          await target.save(sym, renderer, labelField || null, label);
          toast("Symbology save ho gayi");
          if (onBack) onBack();
        };
      },
    });
  };
  render();
}
export async function distinctLayerValues(layer, field, preset) {
  const set = new Set(preset || []);
  try {
    const q = layer.createQuery();
    q.where = "1=1"; q.outFields = [field]; q.returnGeometry = false; q.num = 4000;
    const r = await layer.queryFeatures(q);
    r.features.forEach((f) => { const v = f.attributes[field]; if (v !== null && v !== undefined && v !== "") set.add(String(v)); });
  } catch (e) { /* ignore */ }
  return [...set];
}

// ---------------------------------------------------------------- attribute table
export async function openAttributeTable(layer, { title, onBack = null, fc = null } = {}) {
  const { openTable } = await import("./table.js");
  return openTable(layer, { title, fc });
}
export async function openAttributeTableSheet(layer, { title, onBack = null, fc = null } = {}) {
  await layer.load();
  const q = layer.createQuery();
  q.where = layer.definitionExpression || "1=1";
  q.outFields = ["*"];
  q.returnGeometry = true;
  q.num = 1000;
  q.outSpatialReference = WGS84;
  let res;
  try { res = await layer.queryFeatures(q); } catch (e) { return toast(`Table load nahi hui: ${e.message}`, true); }
  const total = await layer.queryFeatureCount(q).catch(() => res.features.length);
  const oidF = layer.objectIdField;
  const hide = new Set(["uid", "OBJECTID", "Shape__Area", "Shape__Length", "__OBJECTID"]);
  const cols = (fc ? fc.fields.map((f) => ({ name: f.name, alias: f.alias || f.name, f }))
    : layer.fields.filter((f) => !hide.has(f.name) && !["geometry", "blob", "raster", "xml"].includes(f.type)).map((f) => ({ name: f.name, alias: f.alias || f.name, f: { type: f.type === "date" ? "date" : "text" } })))
    .concat(fc ? [{ name: "updated_at", alias: "Updated", f: { type: "date" } }] : []);
  const measCol = layer.geometryType === "polygon" ? "area" : layer.geometryType === "polyline" ? "length" : null;
  showSheet({
    title: `Table: ${title || layer.title}`,
    tall: true,
    onBack,
    html: `
      <div class="row" style="margin-bottom:8px"><div class="grow muted">${total} rows${total > res.features.length ? ` (pehle ${res.features.length})` : ""}</div>
        <button class="btn sm" id="atCsv">CSV</button></div>
      <input type="search" id="atSearch" placeholder="Table mein search…" />
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th>${cols.map((c) => `<th>${esc(c.alias)}</th>`).join("")}${measCol ? `<th>${measCol === "area" ? "Area" : "Length"}</th>` : ""}</tr></thead>
      <tbody>${res.features.map((ft, i) => {
        const a = ft.attributes;
        let m = "";
        if (measCol) { const g = ft.geometry; const mm = g ? measureCache(g) : {}; m = `<td>${measCol === "area" ? fmtArea(mm.area_m2) : fmtLength(mm.length_m)}</td>`; }
        return `<tr data-i="${i}"><td>${i + 1}</td>${cols.map((c) => `<td>${esc(displayValue(c.f, a[c.name]))}</td>`).join("")}${m}</tr>`;
      }).join("")}</tbody></table></div>`,
    bind: (el) => {
      $("#atSearch").oninput = (e) => {
        const s = e.target.value.toLowerCase();
        $$("tbody tr", el).forEach((tr) => (tr.hidden = s && !tr.textContent.toLowerCase().includes(s)));
      };
      $$("tbody tr", el).forEach((tr) => (tr.onclick = () => {
        const ft = res.features[+tr.dataset.i];
        $$("tbody tr", el).forEach((x) => x.classList.toggle("sel", x === tr));
        highlight(layer, [ft.attributes[oidF]]);
        if (ft.geometry) zoomTo(toView(ft.geometry));
        if (fc) openFeatureDetail(ft.attributes.uid, { onBack: () => openAttributeTable(layer, { title, onBack, fc }) });
      }));
      $("#atCsv").onclick = () => {
        const head = [...cols.map((c) => c.alias), "lat", "lon"];
        const rows = res.features.map((ft) => {
          const c = geomCenter(ft.geometry);
          return [...cols.map((col) => { const v = ft.attributes[col.name]; return col.f.type === "date" && v ? new Date(v).toISOString() : v ?? ""; }), c ? c.y.toFixed(7) : "", c ? c.x.toFixed(7) : ""];
        });
        const csv = [head, ...rows].map((r) => r.map((v) => { v = String(v); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(",")).join("\n");
        shareOrDownload(new Blob(["﻿" + csv], { type: "text/csv" }), `${safeName(title || layer.title)}.csv`);
      };
    },
  });
}
import { measureOf, shareDefault } from "./state.js";
import { ICONS, iconSymbol, iconImg, iconPickerHtml, ICON_STYLES, QUICK_COLORS } from "./icons.js";
function measureCache(g) {
  return measureOf(g.spatialReference?.isWGS84 ? g : toGeo(g));
}
void coordText;
