// Docked attribute table (ArcGIS Pro style): opens beside the map, any layer, sort, search,
// selection with map highlight, extent filter, cell editing for feature classes, stats, CSV, XY columns in the class CRS.
import Extent from "@arcgis/core/geometry/Extent.js";
import { db } from "./db.js";
import { S, WGS84, closeSheet, zoomTo, toView, toGeo, geomCenter, measureOf, highlight, clearHighlight } from "./state.js";
import { $, $$, esc, toast, confirmDialog, fmtDate, fmtLength, fmtArea, safeName, shareOrDownload } from "./util.js";
import { displayValue, FIELD_TYPES, sortedFcs, fcOfLayer, layerDelete } from "./fclasses.js";
import { fromWgs84, isGeographic, crsName } from "./crs.js";

let T = null; // { layer, fc, title, rows, cols, sort, dir, sel:Set, search, extent, onlySel, edit, xy }

function tableTargets() {
  const out = sortedFcs().slice().reverse().map((fc) => ({ key: `fc:${fc.id}`, title: fc.name, layer: S.fcLayers.get(fc.id), fc }));
  out.push({ key: "tracks", title: "My Tracks", layer: S.tracksLayer });
  if (S.bookmarksLayer) out.push({ key: "bookmarks", title: "Bookmarks", layer: S.bookmarksLayer });
  S.offline.forEach((o) => out.push({ key: `off:${o.rec.id}`, title: o.rec.title, layer: o.layer }));
  S.ext.forEach((e) => {
    const L = e.layer;
    if (!L) return;
    if (["feature", "geojson", "csv"].includes(L.type)) out.push({ key: `ext:${e.cfg.id}`, title: e.cfg.title || L.title, layer: L });
    else L.allLayers?.forEach((sl, i) => ["feature", "geojson"].includes(sl.type) && out.push({ key: `ext:${e.cfg.id}:${i}`, title: sl.title, layer: sl }));
  });
  return out;
}

export async function openTable(layer, { title, fc } = {}) {
  closeSheet();
  fc = fc || fcOfLayer(layer);
  T = { layer, fc, title: title || layer.title, sort: null, dir: 1, sel: new Set(), search: "", extent: false, onlySel: false, edit: false, xy: false };
  $("#tablePanel").hidden = false;
  document.body.classList.add("table-open");
  await loadRows();
}
export function closeTable() {
  $("#tablePanel").hidden = true;
  document.body.classList.remove("table-open", "table-full");
  clearHighlight();
  T = null;
}
async function loadRows() {
  const L = T.layer;
  $("#tbBody").innerHTML = `<div class="muted" style="padding:12px">Load ho raha hai…</div>`;
  try {
    await L.load();
    const q = L.createQuery();
    q.where = L.definitionExpression || "1=1";
    q.outFields = ["*"];
    q.returnGeometry = true;
    q.outSpatialReference = WGS84;
    q.num = 3000;
    if (T.extent) q.geometry = S.view.extent;
    const res = await L.queryFeatures(q);
    T.rows = res.features;
    T.total = await L.queryFeatureCount(q).catch(() => res.features.length);
  } catch (e) {
    $("#tbBody").innerHTML = `<div class="note warn" style="margin:10px">Table load nahi hui: ${esc(e.message)}</div>`;
    return;
  }
  const hide = new Set(["uid", "Shape__Area", "Shape__Length"]);
  if (T.fc) {
    T.cols = [{ name: L.objectIdField, alias: "OID", type: "oid" }, ...T.fc.fields.map((f) => ({ name: f.name, alias: f.alias || f.name, type: f.type, f })),
      { name: "att_count", alias: "Attach.", type: "integer" }, { name: "updated_at", alias: "Updated", type: "date" }];
  } else {
    T.cols = L.fields.filter((f) => !hide.has(f.name) && !f.name.startsWith("__") && !["geometry", "blob", "raster", "xml"].includes(f.type))
      .map((f) => ({ name: f.name, alias: f.alias || f.name, type: f.type === "string" ? "text" : f.type === "oid" ? "oid" : f.type === "date" ? "date" : ["double", "single", "integer", "small-integer", "long", "big-integer"].includes(f.type) ? "number" : "text", domain: f.domain }));
  }
  render();
}
function cellValue(col, a) {
  let v = a[col.name];
  if (col.domain?.type === "coded-value") v = col.domain.codedValues.find((c) => c.code === v)?.name ?? v;
  if (col.type === "date") return v ? fmtDate(v) : "";
  if (typeof v === "number" && !Number.isInteger(v)) return String(+v.toFixed(4));
  return v ?? "";
}
function measureCol(g) {
  if (!g) return "";
  const m = measureOf(g.spatialReference?.isWGS84 ? g : toGeo(g));
  return g.type === "polygon" ? fmtArea(m.area_m2) : g.type === "polyline" ? fmtLength(m.length_m) : "";
}
function xyOf(g) {
  const c = geomCenter(g);
  if (!c) return ["", ""];
  const code = T.fc?.crs || 4326;
  const [x, y] = fromWgs84(code, c.x, c.y);
  return isGeographic(code) ? [y.toFixed(7), x.toFixed(7)] : [x.toFixed(2), y.toFixed(2)];
}
function visibleRows() {
  const s = T.search.toLowerCase();
  const oid = T.layer.objectIdField;
  let rows = T.rows.map((f, i) => ({ f, i }));
  if (T.onlySel) rows = rows.filter((r) => T.sel.has(r.f.attributes[oid]));
  if (s) rows = rows.filter((r) => T.cols.some((c) => String(cellValue(c, r.f.attributes)).toLowerCase().includes(s)));
  if (T.sort) {
    const c = T.cols.find((x) => x.name === T.sort);
    rows.sort((a, b) => {
      const va = a.f.attributes[T.sort], vb = b.f.attributes[T.sort];
      if (va == null) return 1;
      if (vb == null) return -1;
      return (typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), undefined, { numeric: true })) * T.dir;
    });
    void c;
  }
  return rows;
}
function render() {
  const L = T.layer;
  const oid = L.objectIdField;
  const rows = visibleRows();
  const gt = L.geometryType;
  const meas = gt === "polygon" ? "Area" : gt === "polyline" ? "Length" : null;
  const code = T.fc?.crs || 4326;
  const xyHead = isGeographic(code) ? ["Lat", "Lon"] : ["X (E)", "Y (N)"];
  const targets = tableTargets();
  $("#tbLayer").innerHTML = targets.map((t) => `<option value="${esc(t.key)}" ${t.layer === L ? "selected" : ""}>${esc(t.title)}</option>`).join("");
  $("#tbInfo").textContent = `${rows.length} / ${T.total} rows${T.sel.size ? ` • ${T.sel.size} selected` : ""}${T.fc && T.xy ? ` • XY: ${crsName(code)}` : ""}`;
  $("#tbEdit").hidden = !T.fc;
  $("#tbDel").hidden = !T.fc || !T.sel.size;
  $("#tbEdit").classList.toggle("on", T.edit);
  $("#tbExtent").classList.toggle("on", T.extent);
  $("#tbOnlySel").classList.toggle("on", T.onlySel);
  $("#tbXY").classList.toggle("on", T.xy);
  const shown = rows.slice(0, 1500);
  $("#tbBody").innerHTML = `<table class="tbl dock"><thead><tr><th class="ck"></th>${T.cols.map((c) => `<th data-sort="${esc(c.name)}">${esc(c.alias)}${T.sort === c.name ? (T.dir > 0 ? " ▲" : " ▼") : ""}</th>`).join("")}${meas ? `<th>${meas}</th>` : ""}${T.xy ? `<th>${xyHead[0]}</th><th>${xyHead[1]}</th>` : ""}</tr></thead>
    <tbody>${shown.map(({ f, i }) => {
      const a = f.attributes, sel = T.sel.has(a[oid]);
      const xy = T.xy ? xyOf(f.geometry) : null;
      return `<tr data-i="${i}" class="${sel ? "sel" : ""}"><td class="ck">${sel ? "☑" : "☐"}</td>${T.cols.map((c) => `<td data-col="${esc(c.name)}">${esc(cellValue(c, a))}</td>`).join("")}${meas ? `<td>${measureCol(f.geometry)}</td>` : ""}${xy ? `<td>${xy[0]}</td><td>${xy[1]}</td>` : ""}</tr>`;
    }).join("")}</tbody></table>${rows.length > shown.length ? `<div class="muted" style="padding:8px">Pehle ${shown.length} rows dikh rahi hain: search ya extent filter use karein.</div>` : ""}`;
  $$("#tbBody th[data-sort]").forEach((th) => (th.onclick = () => { const n = th.dataset.sort; T.dir = T.sort === n ? -T.dir : 1; T.sort = n; render(); }));
  $$("#tbBody tbody tr").forEach((tr) => (tr.onclick = (e) => onRowTap(tr, e)));
}
function syncHighlight() {
  const ids = [...T.sel];
  if (ids.length) highlight(T.layer, ids); else clearHighlight();
}
async function onRowTap(tr, e) {
  const f = T.rows[+tr.dataset.i];
  const oid = T.layer.objectIdField;
  const id = f.attributes[oid];
  const td = e.target.closest("td");
  if (T.edit && T.fc && td?.dataset.col) return editCell(f, td.dataset.col);
  if (td?.classList.contains("ck")) {
    T.sel.has(id) ? T.sel.delete(id) : T.sel.add(id);
  } else {
    T.sel = new Set([id]);
    if (f.geometry) zoomTo(toView(f.geometry));
  }
  syncHighlight();
  render();
}
async function editCell(f, colName) {
  const fdef = T.fc.fields.find((x) => x.name === colName);
  if (!fdef) return toast("Ye column edit nahi ho sakta", true);
  const rec = await db.get("features", f.attributes.uid);
  if (!rec) return;
  const cur = rec.attrs?.[colName] ?? "";
  const { $: q } = { $ };
  const input = fdef.type === "choice" ? `<select id="ceVal"><option value="">—</option>${(fdef.choices || []).map((c) => `<option ${String(c) === String(cur) ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>`
    : fdef.type === "yesno" ? `<select id="ceVal"><option value="">—</option><option ${cur === "Yes" ? "selected" : ""}>Yes</option><option ${cur === "No" ? "selected" : ""}>No</option></select>`
    : fdef.type === "date" ? `<input type="datetime-local" id="ceVal" value="${cur ? new Date(cur - new Date(cur).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ""}" />`
    : `<input type="${fdef.type === "number" || fdef.type === "integer" ? "number" : "text"}" step="any" id="ceVal" value="${esc(cur)}" />`;
  q("#modalTitle").textContent = `${fdef.alias || fdef.name}`;
  q("#modalBody").innerHTML = `<label class="field">${esc(FIELD_TYPES[fdef.type]?.label || "")}${input}</label>`;
  const box = q("#modalActions");
  box.innerHTML = "";
  const mk = (label, cls, fn) => { const b = document.createElement("button"); b.className = `btn ${cls}`; b.textContent = label; b.onclick = fn; box.appendChild(b); };
  mk("Cancel", "", () => (q("#modal").hidden = true));
  mk("Save", "primary", async () => {
    const raw = q("#ceVal").value.trim();
    let v = raw === "" ? null : raw;
    if (v != null && fdef.type === "number") v = +v;
    if (v != null && fdef.type === "integer") v = Math.round(+v);
    if (v != null && fdef.type === "date") v = Date.parse(raw);
    if (fdef.required && v == null) return toast("Ye field zaroori hai", true);
    rec.attrs = { ...rec.attrs, [colName]: v };
    rec.updated_at = Date.now();
    await db.put("features", rec);
    const { refreshFeatureInLayer } = await import("./features.js");
    await refreshFeatureInLayer(rec);
    q("#modal").hidden = true;
    f.attributes[colName] = v;
    f.attributes.updated_at = rec.updated_at;
    render();
  });
  q("#modal").hidden = false;
  setTimeout(() => q("#ceVal")?.focus(), 60);
}

export function bindTable() {
  $("#tbClose").onclick = closeTable;
  $("#tbSize").onclick = () => document.body.classList.toggle("table-full");
  $("#tbSearch").oninput = (e) => { if (!T) return; T.search = e.target.value; render(); };
  $("#tbLayer").onchange = (e) => {
    const t = tableTargets().find((x) => x.key === e.target.value);
    if (t) openTable(t.layer, { title: t.title, fc: t.fc });
  };
  $("#tbExtent").onclick = () => { T.extent = !T.extent; loadRows(); };
  $("#tbOnlySel").onclick = () => { T.onlySel = !T.onlySel; render(); };
  $("#tbXY").onclick = () => { T.xy = !T.xy; render(); };
  $("#tbEdit").onclick = () => { if (T.fc?._remote) return toast("Team member ki layer — edit sirf owner kar sakta hai", true); T.edit = !T.edit; toast(T.edit ? "Edit mode: cell par tap karein" : "Edit mode band"); render(); };
  $("#tbClear").onclick = () => { T.sel.clear(); syncHighlight(); render(); };
  $("#tbZoom").onclick = () => {
    const sel = T.rows.filter((f) => !T.sel.size || T.sel.has(f.attributes[T.layer.objectIdField])).map((f) => f.geometry).filter(Boolean);
    if (!sel.length) return;
    if (sel.length === 1) return zoomTo(toView(sel[0]));
    const cs = sel.map((g) => g.extent || { xmin: g.x, xmax: g.x, ymin: g.y, ymax: g.y });
    zoomTo(toView(new Extent({ xmin: Math.min(...cs.map((e) => e.xmin)), ymin: Math.min(...cs.map((e) => e.ymin)), xmax: Math.max(...cs.map((e) => e.xmax)), ymax: Math.max(...cs.map((e) => e.ymax)), spatialReference: WGS84 })));
  };
  $("#tbDel").onclick = async () => {
    if (!T.fc || !T.sel.size) return;
    if (T.fc._remote) return toast("Team member ki layer — delete sirf owner kar sakta hai", true);
    if (!(await confirmDialog("Selected features delete?", `${T.sel.size} features (attachments samet) delete ho jayenge.`, "Delete", true))) return;
    const oid = T.layer.objectIdField;
    for (const f of T.rows.filter((r) => T.sel.has(r.attributes[oid]))) {
      const u = f.attributes.uid;
      await layerDelete(u);
      for (const a of await db.byIndex("attachments", "featureUid", u)) await db.del("attachments", a.id);
      await db.del("features", u);
    }
    T.sel.clear();
    clearHighlight();
    loadRows();
  };
  $("#tbStats").onclick = () => {
    const col = T.cols.find((c) => c.name === T.sort);
    if (!col) return toast("Pehle kisi column ke header par tap karein (sort), phir Stats", false, 4000);
    const vals = visibleRows().map((r) => r.f.attributes[col.name]).filter((v) => v !== null && v !== undefined && v !== "");
    const nums = vals.map(Number).filter((v) => Number.isFinite(v));
    const uniq = new Map();
    vals.forEach((v) => uniq.set(String(v), (uniq.get(String(v)) || 0) + 1));
    const top = [...uniq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    const html = col.type === "number" || col.type === "integer" || (nums.length && nums.length === vals.length && col.type !== "date")
      ? `<dl class="kv"><dt>Count</dt><dd>${nums.length}</dd><dt>Sum</dt><dd>${nums.reduce((a, b) => a + b, 0).toFixed(3)}</dd><dt>Mean</dt><dd>${(nums.reduce((a, b) => a + b, 0) / (nums.length || 1)).toFixed(3)}</dd><dt>Min</dt><dd>${Math.min(...nums)}</dd><dt>Max</dt><dd>${Math.max(...nums)}</dd></dl>`
      : `<dl class="kv"><dt>Count</dt><dd>${vals.length}</dd><dt>Unique</dt><dd>${uniq.size}</dd>${top.map(([k, n]) => `<dt>${esc(k)}</dt><dd>${n}</dd>`).join("")}</dl>`;
    import("./util.js").then(({ infoDialog }) => infoDialog(`Stats: ${col.alias}`, html));
  };
  $("#tbCsv").onclick = () => {
    const rows = visibleRows();
    const code = T.fc?.crs || 4326;
    const xyH = isGeographic(code) ? ["lat", "lon"] : ["x", "y"];
    const head = [...T.cols.map((c) => c.alias), ...xyH];
    const lines = [head, ...rows.map(({ f }) => [...T.cols.map((c) => { const v = f.attributes[c.name]; return c.type === "date" && v ? new Date(v).toISOString() : v ?? ""; }), ...xyOf(f.geometry)])];
    const csv = lines.map((r) => r.map((v) => { v = String(v); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(",")).join("\n");
    shareOrDownload(new Blob(["﻿" + csv], { type: "text/csv" }), `${safeName(T.title)}.csv`);
  };
}
void displayValue;
