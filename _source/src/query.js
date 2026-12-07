// SQL query panel with ready-made suggestions per layer.
import { db } from "./db.js";
import { S, WGS84, showSheet, highlight, zoomTo, toView, geomCenter, stamp, clearHighlight } from "./state.js";
import { $, $$, esc, toast, fmtDate, fmtLength, sqlTimestamp, safeName, shareOrDownload } from "./util.js";
import { sortedFcs, distinctLayerValues } from "./fclasses.js";
import { featureLayersOf } from "./layers.js";
import { openFeatureDetail } from "./features.js";
import { openTrackDetail } from "./gps.js";
import Extent from "@arcgis/core/geometry/Extent.js";

function queryTargets() {
  const t = sortedFcs().slice().reverse().map((fc) => ({ key: fc.id, label: `${fc.name} (${fc.geometryType})`, layer: S.fcLayers.get(fc.id), fc }));
  t.push({ key: "tracks", label: "My Tracks", layer: S.tracksLayer, tracks: true });
  S.ext.forEach((e) => featureLayersOf(e.layer).forEach((l, i) => t.push({ key: `${e.cfg.id}:${i}`, label: l.title || e.cfg.title, layer: l })));
  S.offline.forEach((o) => t.push({ key: o.rec.id, label: o.rec.title, layer: o.layer }));
  return t;
}
function dayStart(daysAgo = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d;
}
const q1 = (v) => `'${String(v).replace(/'/g, "''")}'`;
function suggestionsFor(target) {
  if (target.tracks) {
    return [["Sab tracks", "1=1"], ["1 km se lambe", "distance_m > 1000"], ["30 min se zyada", "duration_s > 1800"],
      ["Aaj ke tracks", `started_at >= ${sqlTimestamp(dayStart(0))}`], ["Pichhle 7 din", `started_at >= ${sqlTimestamp(dayStart(7))}`]];
  }
  if (target.fc) {
    const fc = target.fc;
    const s = [["Sab features", "1=1"], ["Aaj banaye gaye", `created_at >= ${sqlTimestamp(dayStart(0))}`], ["Pichhle 7 din", `created_at >= ${sqlTimestamp(dayStart(7))}`],
      ["Aaj update hue", `updated_at >= ${sqlTimestamp(dayStart(0))}`], ["Attachments wale", "att_count > 0"], ["Bina attachment", "att_count = 0"]];
    for (const f of fc.fields) {
      const nm = f.alias || f.name;
      if (f.type === "choice") (f.choices || []).slice(0, 8).forEach((c) => s.push([`${nm}: ${c}`, `${f.name} = ${q1(c)}`]));
      else if (f.type === "yesno") s.push([`${nm}: Yes`, `${f.name} = 'Yes'`], [`${nm}: No`, `${f.name} = 'No'`]);
      else if (f.type === "text") s.push([`${nm} khali`, `${f.name} IS NULL OR ${f.name} = ''`], [`${nm} mein text…`, `${f.name} LIKE '%text%'`]);
      else if (f.type === "number" || f.type === "integer") s.push([`${nm} > 0`, `${f.name} > 0`], [`${nm} khali`, `${f.name} IS NULL`]);
      else if (f.type === "date") s.push([`${nm}: pichhle 30 din`, `${f.name} >= ${sqlTimestamp(dayStart(30))}`]);
    }
    if (fc.geometryType === "polyline") s.push(["100 m se lambi", "length_m > 100"], ["1 km se lambi", "length_m > 1000"]);
    if (fc.geometryType === "polygon") s.push(["1 hectare se bara", "area_m2 > 10000"], ["1000 m² se chhota", "area_m2 < 1000"]);
    return s;
  }
  const s = [["Sab features", "1=1"]];
  const fields = (target.layer.fields || []).filter((f) => !["geometry", "blob", "raster", "xml"].includes(f.type) && !f.name.startsWith("__"));
  fields.filter((f) => f.type === "string").slice(0, 4).forEach((f) => s.push([`${f.alias || f.name} khali nahi`, `${f.name} IS NOT NULL`]));
  fields.filter((f) => ["double", "integer", "small-integer", "single", "long", "big-integer"].includes(f.type) && f.name !== target.layer.objectIdField).slice(0, 3).forEach((f) => s.push([`${f.alias || f.name} > 0`, `${f.name} > 0`]));
  fields.filter((f) => f.type === "date").slice(0, 2).forEach((f) => s.push([`${f.alias || f.name}: pichhle 30 din`, `${f.name} >= ${sqlTimestamp(dayStart(30))}`]));
  return s;
}
export function setFilter(layer, where) {
  if (where) S.filters.set(layer, where); else S.filters.delete(layer);
  layer.definitionExpression = where || null;
  const n = S.filters.size;
  $("#filterChip").hidden = n === 0;
  $("#filterChip").textContent = `Filter (${n}) ✕`;
}
export async function openQueryPanel() {
  const targets = queryTargets();
  if (!targets.find((t) => t.key === S.q.key)) S.q.key = targets[0]?.key;
  const target = targets.find((t) => t.key === S.q.key);
  if (!target) return toast("Query ke liye koi layer nahi", true);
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
      <textarea class="sql" id="qWhere" placeholder="status = 'Issue' AND floors > 2" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(S.q.where)}</textarea>
      <div class="chips" style="margin-top:6px">${["=", "<>", ">", "<", ">=", "<=", "LIKE '%%'", "IN ()", "IS NULL", "IS NOT NULL", "AND", "OR", "NOT", "( )"].map((o) => `<button class="op" data-op="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      <div class="sec">Fields (tap = insert)</div>
      <div class="chips">${fields.map((f) => `<button data-field="${esc(f.name)}" title="${esc(f.alias || "")}">${esc(f.alias && f.alias !== f.name ? `${f.alias} (${f.name})` : f.name)}</button>`).join("")}</div>
      <button class="btn sm" id="qValues" style="margin-top:6px" ${S.q.lastField ? "" : "disabled"}>${S.q.lastField ? `"${esc(S.q.lastField)}" ki values dekhein` : "Field chunein, phir values dekhein"}</button>
      <div class="chips" id="qValueChips" style="margin-top:6px"></div>
      <label class="row" style="margin-top:12px"><label class="switch"><input type="checkbox" id="qExtent" ${S.q.inExtent ? "checked" : ""}><span></span></label><span>Sirf current map view mein</span></label>
      <div class="grid2" style="margin-top:12px"><button class="btn primary" id="qRun">Run query</button><button class="btn" id="qClear">Clear</button></div>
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
        else if (text === "IN ()" || text === "()") pos = (before + pad + text).length - 1;
        ta.focus();
        ta.setSelectionRange(pos, pos);
        S.q.where = ta.value;
      };
      ta.oninput = () => (S.q.where = ta.value);
      $("#qLayer").onchange = (e) => { S.q.key = e.target.value; S.q.lastField = null; openQueryPanel(); };
      $$("[data-sug]", el).forEach((b) => (b.onclick = () => { ta.value = sugg[+b.dataset.sug][1]; S.q.where = ta.value; if (!ta.value.includes("%text%")) runQuery(); else ta.focus(); }));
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
        const vals = await distinctLayerValues(target.layer, fname, target.fc?.fields.find((x) => x.name === fname)?.choices);
        const isStr = f.type === "string" || f.type === "guid";
        $("#qValueChips").innerHTML = vals.length
          ? vals.slice(0, 150).map((v) => `<button data-val="${esc(isStr ? q1(v) : f.type === "date" ? sqlTimestamp(new Date(+v)) : v)}">${esc(f.type === "date" ? fmtDate(+v) : v)}</button>`).join("")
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
    q.outFields = ["*"]; q.returnGeometry = true; q.num = 300; q.outSpatialReference = WGS84;
    const res = await L.queryFeatures(q);
    const hist = (await db.kvGet("qhistory", [])).filter((h) => !(h.key === S.q.key && h.where === where));
    hist.unshift({ key: S.q.key, where });
    await db.kvSet("qhistory", hist.slice(0, 40));
    const oidF = L.objectIdField;
    const fc = target.fc;
    const disp = fc ? (fc.labelField || fc.fields.find((f) => f.type === "text")?.name) : target.tracks ? "name" : L.displayField || L.fields.find((f) => f.type === "string" && !f.name.startsWith("__"))?.name || oidF;
    const sub = (a) => target.tracks ? `${fmtLength(a.distance_m)} • ${fmtDate(a.started_at)}`
      : fc ? fc.fields.filter((f) => f.type === "choice").slice(0, 2).map((f) => a[f.name]).filter(Boolean).concat(fmtDate(a.updated_at)).join(" • ") : `${oidF}: ${a[oidF]}`;
    out.innerHTML = `
      <div class="result-count">${total} result${total === 1 ? "" : "s"}${total > res.features.length ? ` (pehle ${res.features.length})` : ""}</div>
      <div class="grid3"><button class="btn sm" id="rZoom" ${total ? "" : "disabled"}>Zoom all</button><button class="btn sm" id="rFilter">Map filter</button><button class="btn sm" id="rCsv" ${total ? "" : "disabled"}>CSV</button></div>
      <div class="list" style="margin-top:8px">${res.features.map((f, i) => `
        <div class="item tap" data-i="${i}"><div class="body"><div class="t">${esc((disp && f.attributes[disp]) ?? `(${oidF} ${f.attributes[oidF]})`)}</div><div class="s">${esc(sub(f.attributes))}</div></div></div>`).join("")}</div>`;
    const oids = res.features.map((f) => f.attributes[oidF]);
    if (oids.length) highlight(L, oids);
    $("#rZoom").onclick = async () => {
      try { const ext = await L.queryExtent(base); zoomTo(ext.extent); }
      catch (e) {
        const cs = res.features.map((f) => geomCenter(f.geometry)).filter(Boolean);
        if (cs.length) zoomTo(toView(new Extent({ xmin: Math.min(...cs.map((c) => c.x)), ymin: Math.min(...cs.map((c) => c.y)), xmax: Math.max(...cs.map((c) => c.x)), ymax: Math.max(...cs.map((c) => c.y)), spatialReference: WGS84 })));
      }
    };
    $("#rFilter").onclick = () => { setFilter(L, where === "1=1" ? null : where); toast(where === "1=1" ? "Filter hata diya" : "Map par filter lag gaya"); };
    $("#rCsv").onclick = () => {
      const cols = L.fields.map((f) => f.name).filter((n) => !n.startsWith("__"));
      const lines = [[...cols, "lat", "lon"].join(",")];
      res.features.forEach((f) => {
        const c = geomCenter(f.geometry);
        const row = cols.map((k) => {
          let v = f.attributes[k];
          if (L.fields.find((x) => x.name === k)?.type === "date" && v != null) v = new Date(v).toISOString();
          v = v == null ? "" : String(v);
          return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
        });
        row.push(c ? c.y.toFixed(7) : "", c ? c.x.toFixed(7) : "");
        lines.push(row.join(","));
      });
      shareOrDownload(new Blob(["﻿" + lines.join("\n")], { type: "text/csv" }), `query_${safeName(target.label)}_${stamp()}.csv`);
    };
    $$(".item[data-i]", out).forEach((it) => (it.onclick = async () => {
      const f = res.features[+it.dataset.i];
      if (target.tracks) return openTrackDetail(f.attributes.uid, openQueryPanel);
      if (fc) return openFeatureDetail(f.attributes.uid, { zoom: true, onBack: openQueryPanel });
      highlight(L, [f.attributes[oidF]]);
      zoomTo(toView(f.geometry));
      const { openExternalInfo } = await import("./main.js");
      openExternalInfo(f, L, openQueryPanel);
    }));
  } catch (e) {
    console.warn(e);
    out.innerHTML = `<div class="note warn" style="margin-top:10px">Query error: ${esc(e.details?.messages?.[0] || e.message || e)}<br/>Syntax check karein: text single quotes mein ('Issue'), field names bina quotes.</div>`;
  }
}
