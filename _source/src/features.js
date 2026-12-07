// Drawing, feature forms, feature detail, attachments, audio, shape editing, measurement.
import Graphic from "@arcgis/core/Graphic.js";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";
import SketchViewModel from "@arcgis/core/widgets/Sketch/SketchViewModel.js";
import Point from "@arcgis/core/geometry/Point.js";
import * as geomJsonUtils from "@arcgis/core/geometry/support/jsonUtils.js";
import { db, uid } from "./db.js";
import {
  S, WGS84, showSheet, closeSheet, objUrl, highlight, zoomTo, toGeo, toView, measureOf, geomCenter, coordText, requestPersist,
} from "./state.js";
import { $, $$, esc, toast, confirmDialog, fmtLength, fmtArea, fmtDate, fmtBytes, fmtDuration, extFromMime, safeName, shareOrDownload } from "./util.js";
import {
  sortedFcs, recToGraphic, layerAdd, layerUpdate, layerDelete, GEOM_LABEL, GEOM_ICON, swatchHtml, openNewFcDialog, displayValue, FIELD_TYPES,
} from "./fclasses.js";
import { getCurrentFix, onPositionError } from "./gps.js";
import { setCenterMode } from "./tools.js";
import { onMeasureComplete, showMeasureLive } from "./tools.js";
import { openCompass } from "./compass.js";
import { getCrs, fromWgs84, isGeographic } from "./crs.js";

// ---------------------------------------------------------------- sketch
export function setupSketch() {
  S.sketchLayer = new GraphicsLayer({ id: "sketch", listMode: "hide" });
  S.measureLayer = new GraphicsLayer({ id: "measure", listMode: "hide" });
  S.liveTrackLayer = new GraphicsLayer({ id: "live-track", listMode: "hide" });
  S.toolLayer = new GraphicsLayer({ id: "tool", listMode: "hide" });
  S.gpsLayer = new GraphicsLayer({ id: "gps", listMode: "hide" });
  S.map.addMany([S.liveTrackLayer, S.toolLayer, S.measureLayer, S.sketchLayer, S.gpsLayer]);
  S.svm = new SketchViewModel({
    view: S.view,
    layer: S.sketchLayer,
    updateOnGraphicClick: false,
    defaultUpdateOptions: { enableRotation: false, enableScaling: false, toggleToolOnClick: false },
    pointSymbol: { type: "simple-marker", style: "circle", size: 14, color: [31, 179, 107, 1], outline: { color: [255, 255, 255, 1], width: 2 } },
    polylineSymbol: { type: "simple-line", color: [31, 179, 107, 1], width: 3.5 },
    polygonSymbol: { type: "simple-fill", color: [31, 179, 107, 0.25], outline: { color: [31, 179, 107, 1], width: 2.5 } },
    snappingOptions: { enabled: true, featureSources: [] },
  });
  S.svm.on("create", (e) => {
    if (!S.mode) return;
    if (e.state === "active" || e.state === "start") {
      if (S.mode.startsWith("measure") || S.mode === "profile") showMeasureLive(e.graphic);
      else updateDrawInfo(e.graphic);
    } else if (e.state === "complete") {
      if (S.mode.startsWith("draw")) onDrawComplete(e.graphic);
      else onMeasureComplete(e.graphic);
    } else if (e.state === "cancel") {
      exitMode();
    }
  });
  S.svm.on("update", (e) => {
    if (S.mode !== "edit-geom" || e.state !== "complete") return;
    const g = e.graphics[0];
    if (e.aborted || !g) return exitMode(true);
    saveEditedGeometry(g.geometry);
  });
}

export function setActionBar(info, { undo = true, finish = true } = {}) {
  $("#actionInfo").textContent = info;
  $("#btnUndo").hidden = !undo;
  $("#btnRedo").hidden = !undo;
  $("#btnFinish").hidden = !finish;
  $("#actionbar").hidden = false;
}
export function hideActionBar() {
  $("#actionbar").hidden = true;
}
export function cancelSketch() {
  try { S.svm.cancel(); } catch (e) { /* idle */ }
}
export function exitMode(restoreEditing = false) {
  const wasEditing = S.mode === "edit-geom" ? S.editing : null;
  S.mode = null;
  S.drawFc = null;
  S.editing = null;
  cancelSketch();
  S.sketchLayer.removeAll();
  hideActionBar();
  if (wasEditing) {
    showLayerFeature(wasEditing.uid, true);
    if (restoreEditing) openFeatureDetail(wasEditing.uid);
  }
}
function ensure2D() {
  if (S.is3D) { toast("Drawing ke liye 2D view par jayein (Tools → 2D)", true); return false; }
  return true;
}

export function startDraw(fcId) {
  if (!ensure2D()) return;
  const fc = S.fcs.get(fcId);
  if (!fc) return;
  if (fc._remote) return toast(`"${fc.name}" team member ki layer hai — sirf dekh sakte hain`, true);
  closeSheet();
  cancelSketch();
  S.mode = `draw-${fc.geometryType}`;
  S.drawFc = fc.id;
  S.svm.layer = S.sketchLayer;
  S.svm.create(fc.geometryType, { mode: "click" });
  const msg = { point: `${fc.name}: map par tap karein`, polyline: `${fc.name}: vertices tap karein, phir Finish`, polygon: `${fc.name}: corners tap karein, phir Finish` }[fc.geometryType];
  setActionBar(msg, { undo: fc.geometryType !== "point", finish: fc.geometryType !== "point" });
}
function updateDrawInfo(graphic) {
  const geo = toGeo(graphic?.geometry);
  if (!geo || geo.type === "point") return;
  const m = measureOf(geo);
  $("#actionInfo").textContent = `${geo.type === "polyline" ? `Length: ${fmtLength(m.length_m)}` : `Area: ${fmtArea(m.area_m2)}`}  •  Finish dabayein`;
}
function onDrawComplete(graphic) {
  const geo = toGeo(graphic.geometry);
  const fcId = S.drawFc;
  S.sketchLayer.removeAll();
  exitMode();
  if (!geo || (geo.type === "polyline" && !geo.paths?.[0]?.length) || (geo.type === "polygon" && !geo.rings?.[0]?.length)) return;
  openFeatureForm({ isNew: true, fcId, geometry: geo });
}
export function addPointAt(fcId, lon, lat, extra = {}) {
  openFeatureForm({ isNew: true, fcId, geometry: new Point({ x: lon, y: lat, spatialReference: WGS84 }), extra });
}

// ---------------------------------------------------------------- draw panel
export async function openDrawPanel() {
  const fcs = sortedFcs().filter((f) => !f._remote);
  const counts = {};
  for (const fc of fcs) counts[fc.id] = await db.countByIndex("features", "fcId", fc.id);
  const pointFcs = fcs.filter((f) => f.geometryType === "point");
  const lastPt = S.lastPointFc && S.fcs.has(S.lastPointFc) ? S.lastPointFc : pointFcs[0]?.id;
  showSheet({
    title: "Feature banayein",
    panel: "draw",
    tall: true,
    html: `
      <div class="muted" style="margin-bottom:8px">Feature class chunein, phir map par draw karein.</div>
      <div class="list">${fcs.map((fc) => `
        <div class="item tap" data-fc="${esc(fc.id)}">
          <div class="gicon">${swatchHtml(fc.geometryType, fc.symbol)}</div>
          <div class="body"><div class="t">${esc(fc.name)}</div><div class="s">${GEOM_LABEL[fc.geometryType]} • ${counts[fc.id]} features • ${fc.fields.length} fields</div></div>
          <span class="badge">${GEOM_ICON[fc.geometryType]} Draw</span>
        </div>`).join("") || `<div class="item"><div class="muted">Koi feature class nahi. Neeche "Nayi feature class" banayein.</div></div>`}</div>
      <button class="btn" id="dNewFc" style="width:100%;margin-top:8px">+ Nayi feature class</button>
      ${pointFcs.length ? `
      <div class="sec">Point precise tareeqe se</div>
      <label class="field">Point feature class<select id="dPtFc">${pointFcs.map((f) => `<option value="${esc(f.id)}" ${f.id === lastPt ? "selected" : ""}>${esc(f.name)}</option>`).join("")}</select></label>
      <div class="grid2" style="margin-top:8px">
        <button class="btn primary" id="ptGps">GPS location par</button>
        <button class="btn" id="ptCenter">Crosshair par</button>
      </div>` : ""}`,
    bind: (el) => {
      $$("[data-fc]", el).forEach((it) => (it.onclick = () => startDraw(it.dataset.fc)));
      $("#dNewFc").onclick = () => openNewFcDialog();
      const ptFc = () => { S.lastPointFc = $("#dPtFc").value; return S.lastPointFc; };
      $("#ptGps") && ($("#ptGps").onclick = async () => {
        const fcId = ptFc();
        toast("GPS fix le rahe hain…", false, 20000);
        try {
          const fix = await getCurrentFix();
          toast(`Fix mil gaya ±${fix.acc.toFixed(0)} m`);
          zoomTo(toView(new Point({ x: fix.lon, y: fix.lat, spatialReference: WGS84 })));
          addPointAt(fcId, fix.lon, fix.lat, { accuracy: fix.acc });
        } catch (e) { onPositionError(e); }
      });
      $("#ptCenter") && ($("#ptCenter").onclick = () => { ptFc(); closeSheet(); setCenterMode(true); toast("Crosshair ko jagah par layein, phir 'Point yahan'"); });
    },
  });
}

// ---------------------------------------------------------------- feature form
function inputFor(f, value) {
  const id = `ff_${f.name}`;
  const req = f.required ? " *" : "";
  const lbl = `${esc(f.alias || f.name)}${req}`;
  const v = value ?? "";
  switch (f.type) {
    case "number":
      return `<label class="field">${lbl}<input type="number" step="any" inputmode="decimal" id="${id}" value="${esc(v)}" /></label>`;
    case "integer":
      return `<label class="field">${lbl}<input type="number" step="1" inputmode="numeric" id="${id}" value="${esc(v)}" /></label>`;
    case "date": {
      const d = v ? new Date(typeof v === "number" ? v : Date.parse(v)) : null;
      const local = d && !isNaN(d) ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
      return `<label class="field">${lbl}<div class="row"><input type="datetime-local" class="grow" id="${id}" value="${local}" /><button type="button" class="btn sm" data-now="${id}">Ab</button></div></label>`;
    }
    case "choice":
      return `<label class="field">${lbl}<select id="${id}"><option value="">—</option>${(f.choices || []).map((c) => `<option ${String(c) === String(v) ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>`;
    case "yesno":
      return `<label class="field">${lbl}<select id="${id}"><option value="">—</option><option ${v === "Yes" ? "selected" : ""}>Yes</option><option ${v === "No" ? "selected" : ""}>No</option></select></label>`;
    default:
      return f.multiline
        ? `<label class="field">${lbl}<textarea id="${id}">${esc(v)}</textarea></label>`
        : `<label class="field">${lbl}<input type="text" id="${id}" value="${esc(v)}" /></label>`;
  }
}
function readInput(f) {
  const el = $(`#ff_${f.name}`);
  if (!el) return undefined;
  const v = el.value.trim();
  if (v === "") return null;
  if (f.type === "number") return Number.isFinite(+v) ? +v : null;
  if (f.type === "integer") return Number.isFinite(+v) ? Math.round(+v) : null;
  if (f.type === "date") return Date.parse(v) || null;
  return v;
}
export function openFeatureForm({ isNew, fcId, geometry, rec, extra = {} }) {
  const fc = S.fcs.get(fcId || rec?.fcId);
  if (!fc) return toast("Feature class nahi mili", true);
  const last = S.lastValues.get(fc.id) || {};
  const initial = {};
  fc.fields.forEach((f) => (initial[f.name] = rec ? rec.attrs?.[f.name] : f.default ?? null));
  showSheet({
    title: isNew ? `Naya: ${fc.name}` : `Edit: ${fc.name}`,
    panel: "draw",
    tall: true,
    html: `
      <div class="stack" id="ffBox">${fc.fields.map((f) => inputFor(f, initial[f.name])).join("") || `<div class="muted">Is class mein koi field nahi. Layers → class → Fields se add karein.</div>`}</div>
      ${isNew && Object.keys(last).length ? `<button class="btn sm" id="ffLast" style="margin-top:8px">Pichhli values copy karein</button>` : ""}
      ${extra.accuracy ? `<div class="note" style="margin-top:8px">GPS accuracy: ±${extra.accuracy.toFixed(1)} m</div>` : ""}
      <div class="grid2" style="margin-top:12px">
        <button class="btn" id="fCancel">${isNew ? "Discard" : "Cancel"}</button>
        <button class="btn primary" id="fSave">Save</button>
      </div>
      ${isNew ? `<div class="muted" style="margin-top:6px">Save ke baad photo, video, audio attach kar sakte hain.</div>` : ""}`,
    bind: (el) => {
      $$("[data-now]", el).forEach((b) => (b.onclick = () => {
        const d = new Date();
        $(`#${b.dataset.now}`).value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      }));
      $("#ffLast") && ($("#ffLast").onclick = () => {
        fc.fields.forEach((f) => {
          const e = $(`#ff_${f.name}`);
          if (!e || last[f.name] == null) return;
          if (f.type === "date") { const d = new Date(last[f.name]); e.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
          else e.value = last[f.name];
        });
      });
      $("#fCancel").onclick = () => (isNew ? closeSheet() : openFeatureDetail(rec.uid));
      $("#fSave").onclick = async () => {
        const attrs = {};
        for (const f of fc.fields) {
          attrs[f.name] = readInput(f);
          if (f.required && (attrs[f.name] === null || attrs[f.name] === undefined)) {
            $(`#ff_${f.name}`)?.focus();
            return toast(`"${f.alias || f.name}" zaroori hai`, true);
          }
        }
        S.lastValues.set(fc.id, attrs);
        // new choice values typed elsewhere are not possible; choices are fixed by schema
        let saved;
        if (isNew) {
          const now = Date.now();
          saved = { uid: uid(), fcId: fc.id, gtype: fc.geometryType, geometry: geometry.toJSON(), attrs, created_at: now, updated_at: now, ...measureOf(geometry) };
          if (extra.accuracy) saved.gps_accuracy = extra.accuracy;
          await db.put("features", saved);
          await layerAdd(fc.id, recToGraphic(saved, fc, 0), saved.uid);
          requestPersist();
          toast(`${fc.name}: save ho gaya`);
        } else {
          saved = { ...rec, attrs: { ...rec.attrs, ...attrs }, updated_at: Date.now() };
          await db.put("features", saved);
          await refreshFeatureInLayer(saved);
          toast("Update ho gaya");
        }
        openFeatureDetail(saved.uid);
      };
      if (isNew) setTimeout(() => $("#ffBox input, #ffBox select, #ffBox textarea")?.focus(), 250);
    },
  });
}

async function attCount(featureUid) {
  return db.countByIndex("attachments", "featureUid", featureUid);
}
export async function refreshFeatureInLayer(rec) {
  const fc = S.fcs.get(rec.fcId);
  if (!fc) return;
  await layerUpdate(fc.id, recToGraphic(rec, fc, await attCount(rec.uid)), rec.uid);
}

// ---------------------------------------------------------------- detail
export async function openFeatureDetail(featureUid, { zoom = false, onBack = null } = {}) {
  const rec = await db.get("features", featureUid);
  if (!rec) return toast("Feature nahi mila", true);
  const fc = S.fcs.get(rec.fcId);
  const geo = geomJsonUtils.fromJSON(rec.geometry);
  const c = geomCenter(geo);
  const atts = await db.byIndex("attachments", "featureUid", featureUid);
  atts.sort((a, b) => a.created - b.created);
  const measures = rec.gtype === "polyline" ? `<dt>Length</dt><dd>${fmtLength(rec.length_m)}</dd>`
    : rec.gtype === "polygon" ? `<dt>Area</dt><dd>${fmtArea(rec.area_m2)}</dd><dt>Perimeter</dt><dd>${fmtLength(rec.length_m)}</dd>` : "";
  const titleField = fc?.labelField || fc?.fields.find((f) => f.type === "text")?.name;
  const title = (titleField && rec.attrs?.[titleField]) || `${fc?.name || "Feature"}`;
  const ro = !!rec._remote;
  const shareSel = rec.share || "inherit";
  const html = `
    <div class="row" style="margin-bottom:8px"><span class="badge">${esc(fc?.name || "?")}</span><span class="badge">${GEOM_LABEL[rec.gtype]}</span>${ro ? `<span class="badge team">👥 ${esc(rec._ownerName || "Team")}</span>` : ""}</div>
    ${ro ? `<div class="note">Ye <b>${esc(rec._ownerName || "team member")}</b> ka shared data hai — aap dekh, export aur navigate kar sakte hain, edit sirf owner kar sakta hai.</div>` : ""}
    <dl class="kv">
      ${(fc?.fields || []).map((f) => `<dt>${esc(f.alias || f.name)}</dt><dd>${esc(displayValue(f, rec.attrs?.[f.name]))}</dd>`).join("")}
      ${measures}
      <dt>${rec.gtype === "point" ? "Location" : "Center"}</dt><dd>${c ? esc(coordText(c.y, c.x)) : "—"}</dd>
      ${c && fc?.crs && fc.crs !== 4326 ? `<dt>${esc(getCrs(fc.crs)?.name || `EPSG:${fc.crs}`)}</dt><dd>${(() => { const [x, y] = fromWgs84(fc.crs, c.x, c.y); return isGeographic(fc.crs) ? `${y.toFixed(7)}, ${x.toFixed(7)}` : `${x.toFixed(2)} E, ${y.toFixed(2)} N`; })()}</dd>` : ""}
      ${rec.gps_accuracy ? `<dt>GPS acc.</dt><dd>±${rec.gps_accuracy.toFixed(1)} m</dd>` : ""}
      <dt>Created</dt><dd>${fmtDate(rec.created_at)}</dd>
      <dt>Updated</dt><dd>${fmtDate(rec.updated_at)}</dd>
    </dl>
    <div class="grid2" style="margin-top:12px">
      ${ro ? "" : `<button class="btn" id="dEdit">Edit info</button>
      <button class="btn" id="dShape">Edit shape</button>`}
      <button class="btn" id="dZoom">Zoom</button>
      <button class="btn" id="dNav">Compass se jayein</button>
      <button class="btn" id="dShare">Location share</button>
      ${ro ? "" : `<button class="btn danger" id="dDel">Delete</button>`}
    </div>
    ${ro ? "" : `<label class="field" style="margin-top:10px">Team ke saath sharing
      <select id="dTeam">
        <option value="inherit" ${shareSel === "inherit" ? "selected" : ""}>Layer ke mutabiq (${fc?.shared ? "abhi: Shared" : "abhi: Private"})</option>
        <option value="shared" ${shareSel === "shared" ? "selected" : ""}>Ye feature hamesha share karein</option>
        <option value="private" ${shareSel === "private" ? "selected" : ""}>Private — sirf meri devices</option>
      </select></label>`}
    <details class="meta-box" style="margin-top:12px"><summary>Metadata (layer, coordinate system, source)</summary><div id="fdMeta" class="muted">…</div></details>
    <div class="sec">Attachments (${atts.length})</div>
    ${ro ? "" : `<div class="grid2">
      <button class="btn" id="aPhoto">Photo</button>
      <button class="btn" id="aVideo">Video</button>
      <button class="btn" id="aAudio">Audio record</button>
      <button class="btn" id="aFile">File / Gallery</button>
    </div>`}
    <div class="att" id="attList" style="margin-top:10px">
      ${atts.map((a) => attHtml(a)).join("") || `<div class="muted">Abhi koi attachment nahi.</div>`}
    </div>`;
  showSheet({
    title,
    html,
    tall: true,
    onBack,
    bind: (el) => {
      if (!ro) {
        $("#dEdit").onclick = () => openFeatureForm({ isNew: false, rec });
        $("#dShape").onclick = () => startEditGeometry(rec.uid);
        $("#dTeam").onchange = async (e) => {
          const cur = await db.get("features", rec.uid);
          cur.share = e.target.value;
          await db.put("features", cur);
          rec.share = cur.share;
          const { isSignedIn } = await import("./cloud.js");
          toast(isSignedIn() ? "Sharing update — agli sync par team tak pohanch jayegi" : "Save ho gaya — team sync ke liye More → Team sync mein sign in karein", false, 3500);
        };
      }
      $("#dZoom").onclick = () => zoomTo(toView(geo));
      $("#dNav").onclick = () => openCompass({ target: { lon: c.x, lat: c.y, name: title } });
      $("#dShare").onclick = async () => { const { shareLocationText } = await import("./share.js"); shareLocationText({ lat: c.y, lon: c.x, label: `${fc?.name}: ${title}` }); };
      if (!ro) $("#dDel").onclick = async () => {
        if (!(await confirmDialog("Delete feature?", `"${title}" aur iske ${atts.length} attachments hamesha ke liye delete ho jayenge.`, "Delete", true))) return;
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
          if (files.length) openFeatureDetail(rec.uid, { onBack });
        };
        inp.click();
      };
      if (!ro) {
        $("#aPhoto").onclick = () => pick("#inPhoto");
        $("#aVideo").onclick = () => pick("#inVideo");
        $("#aFile").onclick = () => pick("#inFile");
        $("#aAudio").onclick = () => openAudioRecorder(rec.uid);
      }
      bindAttachmentList(el, rec.uid, atts, ro);
      if (fc) import("./metadata.js").then(({ fcMetadataHtml }) => fcMetadataHtml(fc)).then((h) => { const m = $("#fdMeta"); if (m) m.outerHTML = h; });
    },
  });
  const ref = S.oids.get(rec.uid);
  if (ref) highlight(S.fcLayers.get(ref.fcId), [ref.oid]);
  if (zoom) zoomTo(toView(geo));
}

function attHtml(a) {
  if (!a.blob) {
    return `<div class="att-item" data-id="${esc(a.id)}"><div class="att-ph" data-dl="1">${a._path ? "☁ Tap karke download karein" : "⏳ Owner ki device se abhi upload nahi hua"}</div>
      <div class="att-meta"><span class="grow">${esc(a.name)} • ${fmtBytes(a.size)}</span></div></div>`;
  }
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
function bindAttachmentList(el, featureUid, atts, ro = false) {
  $$(".att-item", el).forEach((item) => {
    const a = atts.find((x) => x.id === item.dataset.id);
    const ph = $("[data-dl]", item);
    if (ph) {
      const get = async () => {
        if (!a._path) return;
        ph.textContent = "Download ho raha hai…";
        try {
          const { ensureAttachmentBlob } = await import("./sync.js");
          const full = await ensureAttachmentBlob(a);
          Object.assign(a, full);
          item.outerHTML = attHtml(a);
          bindAttachmentList(el, featureUid, atts, ro);
        } catch (e) { ph.textContent = `⚠ ${e.message || e} — dobara tap karein`; }
      };
      ph.onclick = get;
      if (a._path && navigator.onLine && !(a.type || "").startsWith("video/")) get();
      return;
    }
    $("[data-act=share]", item).onclick = () => shareOrDownload(a.blob, a.name);
    if (ro) { $("[data-act=del]", item)?.remove(); return; }
    $("[data-act=del]", item).onclick = async () => {
      if (!(await confirmDialog("Attachment delete?", a.name, "Delete", true))) return;
      await db.del("attachments", a.id);
      const rec = await db.get("features", featureUid);
      if (rec) await refreshFeatureInLayer(rec);
      openFeatureDetail(featureUid);
    };
  });
}
export async function addAttachment(featureUid, blob, name) {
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

// ---------------------------------------------------------------- audio
let audioRec = null;
export function stopAudioRecorder() {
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
        if (audioRec && audioRec.mr.state === "recording") { audioRec.mr.stop(); return; }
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

// ---------------------------------------------------------------- shape editing
async function startEditGeometry(featureUid) {
  if (!ensure2D()) return;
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
  const L = S.fcLayers.get(ref.fcId);
  if (!L) return;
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

// ---------------------------------------------------------------- my data list
export async function openDataList(filter = "all", search = "", onBack = null) {
  const features = (await db.all("features")).sort((a, b) => b.updated_at - a.updated_at);
  const s = search.toLowerCase();
  const fcs = sortedFcs();
  const titleOf = (f) => {
    const fc = S.fcs.get(f.fcId);
    const tf = fc?.labelField || fc?.fields.find((x) => x.type === "text")?.name;
    return (tf && f.attrs?.[tf]) || "(bina naam)";
  };
  const list = features.filter((f) => (filter === "all" || f.fcId === filter) && (!s || JSON.stringify(f.attrs || {}).toLowerCase().includes(s)));
  showSheet({
    title: "Mera data",
    tall: true,
    onBack,
    html: `
      <input type="search" id="dlSearch" placeholder="Search attributes…" value="${esc(search)}" />
      <div class="tabs" style="margin-top:8px"><button data-f="all" class="${filter === "all" ? "on" : ""}">All</button>${fcs.map((fc) => `<button data-f="${esc(fc.id)}" class="${fc.id === filter ? "on" : ""}">${esc(fc.name)}</button>`).join("")}</div>
      <div class="list">${list.slice(0, 500).map((f) => `
        <div class="item tap" data-uid="${esc(f.uid)}"><div class="gicon">${GEOM_ICON[f.gtype]}</div>
          <div class="body"><div class="t">${esc(titleOf(f))}</div><div class="s">${esc(S.fcs.get(f.fcId)?.name || "?")} • ${fmtDate(f.updated_at)}</div></div></div>`).join("") || `<div class="item"><div class="muted">Kuch nahi mila.</div></div>`}</div>`,
    bind: (el) => {
      let t;
      $("#dlSearch").oninput = (e) => { clearTimeout(t); t = setTimeout(() => openDataList(filter, e.target.value, onBack).then(() => { const i = $("#dlSearch"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }), 350); };
      $$("[data-f]", el).forEach((b) => (b.onclick = () => openDataList(b.dataset.f, $("#dlSearch").value, onBack)));
      $$("[data-uid]", el).forEach((it) => (it.onclick = () => openFeatureDetail(it.dataset.uid, { zoom: true, onBack: () => openDataList(filter, search, onBack) })));
    },
  });
}
void FIELD_TYPES;
