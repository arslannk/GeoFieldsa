// Bookmarks: save places / views, show them on the map, import Google Maps saved places, export.
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import { db, uid } from "./db.js";
import { S, WGS84, showSheet, toGeo, toView, stamp, shareDefault, saveSettings } from "./state.js";
import { $, $$, esc, toast, confirmDialog, promptDialog, choiceDialog, fmtDate, coordsFromMapsUrl, shareOrDownload } from "./util.js";
import { orderLayers } from "./layers.js";
import { labelingFor } from "./labels.js";
import { ICONS, iconSymbol, iconImg, iconPickerHtml, QUICK_COLORS } from "./icons.js";

export const BM_DEFAULT = { icon: "star", color: "#f59e0b" };
const symKey = (b) => `${ICONS[b.icon] ? b.icon : BM_DEFAULT.icon}|${b.color || BM_DEFAULT.color}`;
const bmStyle = () => S.settings?.bmIconStyle || "pin";
// one unique-value class per icon+colour combination in use
async function applyBmRenderer() {
  if (!S.bookmarksLayer) return;
  const keys = [...new Set((await db.all("bookmarks")).map(symKey))];
  const st = bmStyle();
  S.bookmarksLayer.renderer = {
    type: "unique-value", field: "sym",
    defaultSymbol: iconSymbol(BM_DEFAULT.icon, BM_DEFAULT.color, st, 24),
    uniqueValueInfos: keys.map((k) => { const [i, c] = k.split("|"); return { value: k, symbol: iconSymbol(i, c, st, 24) }; }),
  };
}
export const bmIconHtml = (b, px = 22) => iconImg(ICONS[b.icon] ? b.icon : BM_DEFAULT.icon, b.color || BM_DEFAULT.color, "badge", px);

const FIELDS = [
  { name: "OBJECTID", type: "oid" },
  { name: "bid", type: "string", length: 64 },
  { name: "name", type: "string", length: 255, alias: "Name" },
  { name: "note", type: "string", length: 2000, alias: "Note" },
  { name: "source", type: "string", length: 50, alias: "Source" },
  { name: "created", type: "date", alias: "Created" },
  { name: "sym", type: "string", length: 64 },
];
const bmOids = new Map();

export async function loadBookmarks() {
  S.bookmarksLayer = new FeatureLayer({
    id: "bookmarks", title: "Bookmarks", source: [], fields: FIELDS, objectIdField: "OBJECTID", geometryType: "point", spatialReference: WGS84,
    outFields: ["*"], popupEnabled: false, visible: (await db.kvGet("bookmarksVisible", true)) !== false,
    renderer: { type: "simple", symbol: iconSymbol(BM_DEFAULT.icon, BM_DEFAULT.color, "pin", 24) },
    labelingInfo: labelingFor("point", { on: true, template: "{name}", size: 10, color: "#7a3e00", minZoom: 12, bold: true }),
  });
  S.map.add(S.bookmarksLayer);
  orderLayers();
  const all = await db.all("bookmarks");
  if (all.length) await addToLayer(all);
  await applyBmRenderer();
}
export async function reloadBookmarks() {
  if (!S.bookmarksLayer) return;
  const oids = [...bmOids.values()];
  if (oids.length) await S.bookmarksLayer.applyEdits({ deleteFeatures: oids.map((objectId) => ({ objectId })) });
  bmOids.clear();
  const all = await db.all("bookmarks");
  if (all.length) await addToLayer(all);
  await applyBmRenderer();
}
async function addToLayer(list) {
  const r = await S.bookmarksLayer.applyEdits({ addFeatures: list.map((b) => new Graphic({ geometry: new Point({ x: b.lon, y: b.lat, spatialReference: WGS84 }), attributes: { bid: b.id, name: b.name, note: b.note || null, source: b.source || "app", created: b.created, sym: symKey(b) } })) });
  r.addFeatureResults.forEach((res, i) => bmOids.set(list[i].id, res.objectId));
}
async function refreshOne(b) { await removeFromLayer(b.id); await addToLayer([b]); await applyBmRenderer(); }
async function removeFromLayer(id) {
  const oid = bmOids.get(id);
  if (oid != null) await S.bookmarksLayer.applyEdits({ deleteFeatures: [{ objectId: oid }] });
  bmOids.delete(id);
}
export async function addBookmark({ name, lon, lat, zoom = null, note = "", source = "app", icon = null, color = null }) {
  const b = { id: `bm-${uid().slice(0, 10)}`, name: name || "Bookmark", lon, lat, zoom, note, source, created: Date.now(), shared: shareDefault("bookmark"),
    icon: icon || S.settings?.bmLastIcon || BM_DEFAULT.icon, color: color || S.settings?.bmLastColor || BM_DEFAULT.color };
  await db.put("bookmarks", b);
  await addToLayer([b]);
  await applyBmRenderer();
  return b;
}
// icon + colour picker for one bookmark (also remembers the choice for the next new bookmark)
export function openBookmarkIcon(b, onDone) {
  let icon = ICONS[b.icon] ? b.icon : BM_DEFAULT.icon, color = b.color || BM_DEFAULT.color;
  const render = () => showSheet({
    title: `Icon: ${b.name}`,
    tall: true,
    onBack: onDone,
    html: `
      <div class="row" style="gap:12px;margin-bottom:8px"><span id="biPrev">${iconImg(icon, color, bmStyle(), 34)}</span><span class="muted">Icon aur rang chunein, phir Save.</span></div>
      <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:6px">${QUICK_COLORS.map((qc) => `<button type="button" class="qc ${qc === color ? "on" : ""}" data-qc="${qc}" style="background:${qc}"></button>`).join("")}<input type="color" id="biColor" value="${esc(color)}" style="width:40px;height:32px;padding:0;border:0;background:none"/></div>
      <label class="field">Map par style<select id="biStyle"><option value="pin" ${bmStyle() === "pin" ? "selected" : ""}>Pin (sab bookmarks)</option><option value="badge" ${bmStyle() === "badge" ? "selected" : ""}>Badge (sab bookmarks)</option><option value="plain" ${bmStyle() === "plain" ? "selected" : ""}>Sirf icon (sab bookmarks)</option></select></label>
      <div class="ico-pick">${iconPickerHtml(icon, color, "badge")}</div>
      <button class="btn primary" id="biSave" style="width:100%;margin-top:10px">Save</button>`,
    bind: (el) => {
      const prev = () => ($("#biPrev").innerHTML = iconImg(icon, color, bmStyle(), 34));
      $$("[data-ico]", el).forEach((x) => (x.onclick = () => { icon = x.dataset.ico; $$("[data-ico]", el).forEach((y) => y.classList.toggle("on", y === x)); prev(); }));
      $$("[data-qc]", el).forEach((x) => (x.onclick = () => { color = x.dataset.qc; render(); }));
      $("#biColor").onchange = (e) => { color = e.target.value; render(); };
      $("#biStyle").onchange = async (e) => { S.settings.bmIconStyle = e.target.value; await saveSettings(); await applyBmRenderer(); prev(); };
      $("#biSave").onclick = async () => {
        const cur = (await db.get("bookmarks", b.id)) || b;
        Object.assign(cur, { icon, color });
        Object.assign(b, { icon, color });
        await db.put("bookmarks", cur);
        S.settings.bmLastIcon = icon; S.settings.bmLastColor = color; await saveSettings();
        await refreshOne(cur);
        toast("Icon save ho gaya");
        onDone?.();
      };
    },
  });
  render();
}
export async function bookmarkHere(lon, lat, defName = "") {
  const name = await promptDialog("Bookmark ka naam", defName || `Bookmark ${new Date().toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}`);
  if (name === null) return null;
  const b = await addBookmark({ name: name.trim(), lon, lat, zoom: Math.round(S.view.zoom || 16) });
  toast(`Bookmark save: ${b.name}`);
  return b;
}
export async function goToBookmark(b) {
  try { await S.view.goTo({ target: toView(new Point({ x: b.lon, y: b.lat, spatialReference: WGS84 })), zoom: b.zoom || Math.max(S.view.zoom, 16) }); } catch (e) { /* */ }
  const { showPin } = await import("./pin.js");
  showPin(b.lon, b.lat, { title: b.name, note: b.note, bookmark: b, noZoom: true });
}

// ---------------------------------------------------------------- import
function parseTakeoutJson(j) {
  const out = [];
  let skipped = 0;
  for (const f of j.features || []) {
    const p = f.properties || {};
    let lon = f.geometry?.coordinates?.[0], lat = f.geometry?.coordinates?.[1];
    if ((!lon && !lat) || (lon === 0 && lat === 0)) {
      const u = coordsFromMapsUrl(p.google_maps_url || p["Google Maps URL"] || "");
      if (u) { lon = u.lon; lat = u.lat; }
    }
    if (!Number.isFinite(lon) || !Number.isFinite(lat) || (lon === 0 && lat === 0)) { skipped++; continue; }
    const name = p.Title || p.title || p.name || p.location?.name || p.Location?.["Business Name"] || p.location?.address || "Saved place";
    const note = [p.location?.address || p.Location?.Address, p.Comment || p.comment].filter(Boolean).join(" • ");
    out.push({ name, lon, lat, note, source: "google" });
  }
  return { out, skipped };
}
function parseCsvList(text) {
  const rows = [];
  let cur = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; } else if (ch === '"') q = false; else field += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { cur.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; cur.push(field); rows.push(cur); cur = []; field = ""; }
    else field += ch;
  }
  if (field || cur.length) { cur.push(field); rows.push(cur); }
  const head = (rows.shift() || []).map((h) => h.trim().toLowerCase());
  const ix = (re) => head.findIndex((h) => re.test(h));
  const iT = ix(/^(title|name)$/), iN = ix(/^(note|comment|description)$/), iU = ix(/^url$/), iLat = ix(/^(lat|latitude)$/), iLon = ix(/^(lon|lng|long|longitude)$/);
  const out = [];
  let skipped = 0;
  for (const r of rows) {
    if (!r.some((v) => v.trim())) continue;
    let lat = iLat >= 0 ? +r[iLat] : NaN, lon = iLon >= 0 ? +r[iLon] : NaN;
    if (!Number.isFinite(lat)) { const c = coordsFromMapsUrl((iU >= 0 && r[iU]) || "") || coordsFromMapsUrl(r.join(",")); if (c) { lat = c.lat; lon = c.lon; } }
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) { skipped++; continue; }
    out.push({ name: (iT >= 0 && r[iT]) || "Saved place", lon, lat, note: iN >= 0 ? r[iN] : "", source: "google" });
  }
  return { out, skipped };
}
async function parseBookmarkFile(f) {
  const ext = (f.name.split(".").pop() || "").toLowerCase();
  if (ext === "json" || ext === "geojson") {
    const j = JSON.parse(await f.text());
    if (j.type === "FeatureCollection") return parseTakeoutJson(j);
    throw new Error("JSON FeatureCollection nahi");
  }
  if (ext === "csv") return parseCsvList((await f.text()).replace(/^﻿/, ""));
  if (["kml", "kmz", "gpx"].includes(ext)) {
    const { readFiles } = await import("./importers.js");
    const { vectors } = await readFiles([f]);
    const out = [];
    vectors.forEach((v) => v.features.forEach((ft) => {
      const g = ft.geometry;
      if (g?.type !== "Point") return;
      out.push({ name: ft.properties?.name || ft.properties?.title || "Place", lon: g.coordinates[0], lat: g.coordinates[1], note: ft.properties?.description ? String(ft.properties.description).replace(/<[^>]+>/g, " ").slice(0, 500) : "", source: ext });
    }));
    return { out, skipped: 0 };
  }
  throw new Error("Format supported nahi (Saved Places.json, CSV, KML, KMZ, GPX)");
}
async function importBookmarks(files) {
  let total = 0, skipped = 0;
  for (const f of files) {
    try {
      const r = await parseBookmarkFile(f);
      const existing = await db.all("bookmarks");
      const fresh = r.out.filter((b) => !existing.some((e) => Math.abs(e.lon - b.lon) < 1e-6 && Math.abs(e.lat - b.lat) < 1e-6 && e.name === b.name));
      for (const b of fresh) await addBookmark(b);
      total += fresh.length;
      skipped += r.skipped + (r.out.length - fresh.length);
    } catch (e) { toast(`${f.name}: ${e.message}`, true, 6000); }
  }
  toast(`${total} bookmarks import${skipped ? ` • ${skipped} skip (coordinates nahi / duplicate)` : ""}`, false, 6000);
}

// ---------------------------------------------------------------- export
function exportAs(list, fmt) {
  let text, type;
  if (fmt === "geojson") {
    text = JSON.stringify({ type: "FeatureCollection", features: list.map((b) => ({ type: "Feature", geometry: { type: "Point", coordinates: [b.lon, b.lat] }, properties: { name: b.name, note: b.note || "", created: new Date(b.created).toISOString(), google_maps_url: `https://maps.google.com/?q=${b.lat},${b.lon}` } })) }, null, 1);
    type = "application/geo+json";
  } else if (fmt === "kml") {
    text = `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>GeoField bookmarks</name>\n${list.map((b) => `<Placemark><name>${esc(b.name)}</name><description>${esc(b.note || "")}</description><Point><coordinates>${b.lon},${b.lat}</coordinates></Point></Placemark>`).join("\n")}\n</Document></kml>`;
    type = "application/vnd.google-earth.kml+xml";
  } else if (fmt === "gpx") {
    text = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="GeoField" xmlns="http://www.topografix.com/GPX/1/1">\n${list.map((b) => `  <wpt lat="${b.lat}" lon="${b.lon}"><name>${esc(b.name)}</name>${b.note ? `<desc>${esc(b.note)}</desc>` : ""}</wpt>`).join("\n")}\n</gpx>`;
    type = "application/gpx+xml";
  } else {
    const q = (v) => { v = String(v ?? ""); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    text = "﻿name,latitude,longitude,note,google_maps_url\n" + list.map((b) => [b.name, b.lat, b.lon, b.note, `https://maps.google.com/?q=${b.lat},${b.lon}`].map(q).join(",")).join("\n");
    type = "text/csv";
  }
  shareOrDownload(new Blob([text], { type }), `GeoField_bookmarks_${stamp()}.${fmt}`);
}

// ---------------------------------------------------------------- panel
export async function openBookmarks(search = "") {
  const all = (await db.all("bookmarks")).sort((a, b) => b.created - a.created);
  const s = search.toLowerCase();
  const list = all.filter((b) => !s || `${b.name} ${b.note}`.toLowerCase().includes(s));
  showSheet({
    title: `Bookmarks (${all.length})`,
    tall: true,
    html: `
      <div class="grid2">
        <button class="btn primary" id="bmCenter">+ Map center</button>
        <button class="btn" id="bmGps">+ Meri GPS location</button>
      </div>
      <label class="row" style="margin:10px 0"><label class="switch"><input type="checkbox" id="bmVis" ${S.bookmarksLayer.visible ? "checked" : ""}><span></span></label><span>Map par stars dikhayein</span></label>
      <label class="row" style="margin:0 0 6px"><label class="switch"><input type="checkbox" id="bmShareNew" ${shareDefault("bookmark") ? "checked" : ""}><span></span></label><span>Naye bookmarks team ke saath share hon</span></label>
      ${all.some((b) => !b._remote) ? `<div class="grid2" style="margin-bottom:10px"><button class="btn sm" id="bmShareAll">Mere sab bookmarks share</button><button class="btn sm" id="bmPrivAll">Sab private</button></div>` : ""}
      <input type="search" id="bmSearch" placeholder="Bookmarks mein search…" value="${esc(search)}" />
      <div class="list" style="margin-top:8px">${list.slice(0, 400).map((b) => `
        <div class="item tap" data-id="${esc(b.id)}"><div class="gicon">${bmIconHtml(b)}</div>
          <div class="body"><div class="t">${esc(b.name)}</div><div class="s">${b._remote ? `👥 ${esc(b._ownerName || "Team")} • ` : b.shared ? "Shared • " : ""}${b.lat.toFixed(5)}, ${b.lon.toFixed(5)}${b.source === "google" ? " • Google" : ""}${b.note ? ` • ${esc(b.note)}` : ""}</div></div>
          <button class="btn sm" data-act="menu">⋯</button></div>`).join("") || `<div class="item"><div class="muted">Koi bookmark nahi.</div></div>`}</div>
      <div class="sec">Import</div>
      <button class="btn" id="bmImport" style="width:100%">Google Maps saved places / KML / GPX / CSV import</button>
      <div class="muted" style="margin-top:6px">Google Maps se: <b>takeout.google.com</b> → sirf "Maps (your places)" chunein → export → zip mein <b>Saved Places.json</b> (stars wali jagahein) phone par save kar ke yahan chunein. "Saved" folder ki lists CSV mein aati hain; unmein aksar coordinates nahi hote, wo skip ho jati hain. Google My Maps ki KML/KMZ bhi chalti hai.</div>
      <div class="sec">Export</div>
      <div class="grid2">
        <button class="btn" data-exp="kml">KML (Google Earth / My Maps)</button>
        <button class="btn" data-exp="geojson">GeoJSON</button>
        <button class="btn" data-exp="gpx">GPX waypoints</button>
        <button class="btn" data-exp="csv">CSV</button>
      </div>`,
    bind: (el) => {
      $("#bmCenter").onclick = async () => { const c = toGeo(S.view.center); if (await bookmarkHere(c.x, c.y)) openBookmarks(); };
      $("#bmGps").onclick = async () => {
        const { getCurrentFix } = await import("./gps.js");
        try { const f = await getCurrentFix(); if (await bookmarkHere(f.lon, f.lat, "Meri location")) openBookmarks(); } catch (e) { toast("GPS location nahi mili", true); }
      };
      $("#bmShareNew").onchange = async (e) => { S.settings.shareDefaults = { ...(S.settings.shareDefaults || {}), bookmark: e.target.checked }; await saveSettings(); };
      const bulk = async (on) => {
        let n = 0;
        for (const b of await db.all("bookmarks")) if (!b._remote && !!b.shared !== on) { b.shared = on; await db.put("bookmarks", b); n++; }
        toast(on ? `${n} bookmarks team ke saath share` : `${n} bookmarks private`);
        openBookmarks(search);
      };
      $("#bmShareAll") && ($("#bmShareAll").onclick = () => bulk(true));
      $("#bmPrivAll") && ($("#bmPrivAll").onclick = () => bulk(false));
      $("#bmVis").onchange = async (e) => { S.bookmarksLayer.visible = e.target.checked; await db.kvSet("bookmarksVisible", e.target.checked); };
      let t;
      $("#bmSearch").oninput = (e) => { clearTimeout(t); t = setTimeout(() => openBookmarks(e.target.value).then(() => { const i = $("#bmSearch"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }), 300); };
      $$("[data-id]", el).forEach((it) => {
        const b = list.find((x) => x.id === it.dataset.id);
        it.onclick = async (e) => {
          if (!e.target.closest("[data-act]")) return goToBookmark(b);
          const act = await choiceDialog(b.name, b._remote ? [{ label: "Share", value: "share" }] : [{ label: "Icon / rang badlein", value: "icon" }, { label: "Rename", value: "ren" }, { label: "Note likhein", value: "note" }, { label: b.shared ? "Team sharing band karein" : "Team ke saath share karein", value: "team" }, { label: "Share", value: "share" }, { label: "Delete", value: "del" }]);
          if (act === "icon") return openBookmarkIcon(b, () => openBookmarks(search));
          if (act === "team") { b.shared = !b.shared; await db.put("bookmarks", b); toast(b.shared ? "Bookmark team ke saath share hoga" : "Bookmark private"); }
          if (act === "ren") { const n = await promptDialog("Naya naam", b.name); if (n) { b.name = n.trim(); await db.put("bookmarks", b); await refreshOne(b); } }
          if (act === "note") { const n = await promptDialog("Note", b.note || ""); if (n !== null) { b.note = n; await db.put("bookmarks", b); await refreshOne(b); } }
          if (act === "share") { const { shareLocationText } = await import("./share.js"); shareLocationText({ lat: b.lat, lon: b.lon, label: b.name }); }
          if (act === "del" && (await confirmDialog("Bookmark delete?", b.name, "Delete", true))) { await db.del("bookmarks", b.id); await removeFromLayer(b.id); }
          openBookmarks(search);
        };
      });
      $("#bmImport").onclick = () => {
        const inp = $("#inData");
        inp.value = "";
        inp.onchange = async () => { if (inp.files.length) { await importBookmarks([...inp.files]); openBookmarks(); } };
        inp.click();
      };
      $$("[data-exp]", el).forEach((b) => (b.onclick = () => (all.length ? exportAs(all, b.dataset.exp) : toast("Koi bookmark nahi", true))));
    },
  });
}
void fmtDate; void toView;
