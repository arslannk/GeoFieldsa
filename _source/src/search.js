// Search bar: coordinates in any form (DD, DMS, DDM, UTM, MGRS, metres in any supported CRS, Google/Apple Maps links),
// places (ArcGIS World Geocoding, OpenStreetMap fallback) and everything in the app (features, tracks, bookmarks, imported layers).
import { db } from "./db.js";
import { S, toGeo, zoomTo, toView } from "./state.js";
import { $, $$, esc, toast, coordsFromMapsUrl } from "./util.js";
import { toWgs84, fromMgrs, getCrs, CRS_LIST, utmZoneOf } from "./crs.js";
import { tokenFor } from "./auth.js";
import { showPin } from "./pin.js";

const validLL = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

// ---------------------------------------------------------------- coordinate parsing
function parseAngleParts(nums) {
  if (nums.length === 1) return nums[0];
  if (nums.length === 2) return nums[0] + nums[1] / 60;
  return nums[0] + nums[1] / 60 + nums[2] / 3600;
}
export function parseCoordinates(input) {
  const out = [];
  let s = String(input || "").trim();
  if (!s) return out;
  // maps links
  if (/^https?:\/\//i.test(s) || /maps\.(google|apple)|goo\.gl|@-?\d/.test(s)) {
    const c = coordsFromMapsUrl(s);
    if (c) out.push({ lat: c.lat, lon: c.lon, label: "Maps link", kind: "Maps link" });
    else if (/goo\.gl|maps\.app/i.test(s)) out.push({ error: "Google ka short link (maps.app.goo.gl) phone browser khol nahi sakta. Google Maps mein link khol kar 'Share' ki jagah coordinates copy karein, ya poora lamba link paste karein." });
    return out;
  }
  // explicit EPSG: "EPSG:32638 669459 2734271" or "32638: x y"
  const ep = s.match(/^(?:epsg:?\s*)?(\d{4,5})\s*[:;]?\s+(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/i);
  if (ep && getCrs(+ep[1])) {
    const [lon, lat] = toWgs84(+ep[1], +ep[2], +ep[3]);
    if (validLL(lat, lon)) out.push({ lat, lon, label: `${getCrs(+ep[1]).name}`, kind: "Projected" });
    return out;
  }
  // MGRS
  const mg = s.replace(/\s+/g, "").toUpperCase();
  if (/^\d{1,2}[C-HJ-NP-X][A-HJ-NP-Z]{2}(\d{2}|\d{4}|\d{6}|\d{8}|\d{10})$/.test(mg)) {
    try { const [lon, lat] = fromMgrs(mg); if (validLL(lat, lon)) out.push({ lat, lon, label: `MGRS ${mg}`, kind: "MGRS" }); } catch (e) { /* */ }
    if (out.length) return out;
  }
  // UTM with zone: "38R 669459 2734271", "38N 669459E 2734271N", "zone 38 669459 2734271"
  const um = s.match(/^(?:zone\s*)?(\d{1,2})\s*([C-HJ-NP-X])?\s*[, ]+\s*(\d{5,7}(?:\.\d+)?)\s*(?:m\s*)?E?\s*[, ]+\s*(\d{6,8}(?:\.\d+)?)\s*(?:m\s*)?N?$/i);
  if (um) {
    const zone = +um[1], band = (um[2] || "N").toUpperCase(), e = +um[3], n = +um[4];
    if (zone >= 1 && zone <= 60) {
      const south = band < "N";
      const [lon, lat] = toWgs84((south ? 32700 : 32600) + zone, e, n);
      if (validLL(lat, lon)) out.push({ lat, lon, label: `UTM ${zone}${band} (WGS 84)`, kind: "UTM" });
      if (band === "S") { const [lo2, la2] = toWgs84(32700 + zone, e, n); if (validLL(la2, lo2)) out.push({ lat: la2, lon: lo2, label: `UTM ${zone} South (WGS 84)`, kind: "UTM" }); }
      if (zone >= 36 && zone <= 40 && !south) {
        const [lo3, la3] = toWgs84(9356 + zone - 36, e, n);
        if (validLL(la3, lo3)) out.push({ lat: la3, lon: lo3, label: `KSA-GRF17 / UTM ${zone}N`, kind: "UTM" });
        if (zone >= 37) { const [lo4, la4] = toWgs84(20400 + zone, e, n); if (validLL(la4, lo4)) out.push({ lat: la4, lon: lo4, label: `Ain el Abd / UTM ${zone}N`, kind: "UTM" }); }
      }
      return out;
    }
  }
  // angles with hemisphere letters (DD / DMS / DDM)
  const norm = s.replace(/[°º˚]/g, " ").replace(/[′'’]/g, " ").replace(/[″"”]/g, " ").replace(/\s+/g, " ").trim();
  const hemi = [...norm.matchAll(/([NSEW])/gi)];
  if (hemi.length === 2) {
    const groups = [];
    const lead = /^[NSEW]/i.test(norm.replace(/^[^A-Za-z0-9-]+/, ""));
    const re = lead ? /([NSEW])\s*((?:-?\d+(?:\.\d+)?[\s,]*){1,3})/gi : /((?:-?\d+(?:\.\d+)?\s*){1,3})\s*([NSEW])/gi;
    let m;
    while ((m = re.exec(norm)) && groups.length < 2) {
      const h = (lead ? m[1] : m[2]).toUpperCase();
      const nums = (lead ? m[2] : m[1]).replace(/,/g, " ").trim().split(/\s+/).filter(Boolean).map(Number);
      if (!h || !nums.length) continue;
      groups.push({ h, v: parseAngleParts(nums) });
    }
    if (groups.length === 2) {
      let lat = null, lon = null;
      for (const g of groups) {
        if (g.h === "N" || g.h === "S") lat = g.v * (g.h === "S" ? -1 : 1);
        else lon = g.v * (g.h === "W" ? -1 : 1);
      }
      if (validLL(lat, lon)) out.push({ lat, lon, label: "Degrees (N/S/E/W)", kind: "Geographic" });
      return out;
    }
  }
  // plain numbers
  const nums = norm.replace(/,/g, " ").split(/\s+/).filter(Boolean).map(Number);
  if (nums.length && nums.every(Number.isFinite)) {
    if (nums.length === 2 && nums.every((v) => Math.abs(v) <= 180)) {
      const [a, b] = nums;
      if (validLL(a, b)) out.push({ lat: a, lon: b, label: "Lat, Lon", kind: "Decimal degrees" });
      if (validLL(b, a) && Math.abs(a - b) > 1e-9) out.push({ lat: b, lon: a, label: "Lon, Lat (ulta)", kind: "Decimal degrees" });
      return out;
    }
    if (nums.length === 4 && Math.abs(nums[0]) <= 180 && Math.abs(nums[2]) <= 180) {
      const lat = Math.sign(nums[0] || 1) * (Math.abs(nums[0]) + nums[1] / 60), lon = Math.sign(nums[2] || 1) * (Math.abs(nums[2]) + nums[3] / 60);
      if (validLL(lat, lon)) out.push({ lat, lon, label: "Degrees decimal minutes", kind: "DDM" });
      return out;
    }
    if (nums.length === 6 && Math.abs(nums[0]) <= 180 && Math.abs(nums[3]) <= 180) {
      const lat = Math.sign(nums[0] || 1) * (Math.abs(nums[0]) + nums[1] / 60 + nums[2] / 3600), lon = Math.sign(nums[3] || 1) * (Math.abs(nums[3]) + nums[4] / 60 + nums[5] / 3600);
      if (validLL(lat, lon)) out.push({ lat, lon, label: "DMS", kind: "DMS" });
      return out;
    }
    if (nums.length === 2 && nums.some((v) => Math.abs(v) > 180)) {
      // metres without a zone: try every projected system we know, nearest to the map first
      const [x, y] = nums;
      const c = toGeo(S.view.center);
      const zHere = utmZoneOf(c.x, c.y);
      const codes = new Set([zHere, 9356 + (zHere % 100) - 36, 20400 + (zHere % 100), 3857, ...CRS_LIST.filter((k) => !/longlat/.test(k.def)).map((k) => k.code)]);
      const cands = [];
      for (const code of codes) {
        const k = getCrs(code);
        if (!k) continue;
        try {
          const [lon, lat] = toWgs84(code, x, y);
          if (!validLL(lat, lon)) continue;
          // UTM results far outside their zone are not plausible
          if (k.wkt?.zone) { const cm = k.wkt.zone * 6 - 183; if (Math.abs(lon - cm) > 4.5) continue; }
          cands.push({ lat, lon, label: k.name, kind: "Projected (m)", dist: Math.hypot(lon - c.x, lat - c.y) });
        } catch (e) { /* */ }
      }
      cands.sort((p, q) => p.dist - q.dist);
      out.push(...cands.slice(0, 8));
      return out;
    }
  }
  return out;
}

// ---------------------------------------------------------------- places
export async function geocode(text) {
  if (!navigator.onLine) return { items: [], note: "Internet nahi: place search online hoti hai" };
  const c = toGeo(S.view.center);
  const token = tokenFor("https://geocode-api.arcgis.com/arcgis/rest/services/World/GeocodeServer") || S.settings.apiKey || null;
  const base = token ? "https://geocode-api.arcgis.com/arcgis/rest/services/World/GeocodeServer" : "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer";
  try {
    const u = new URL(`${base}/findAddressCandidates`);
    u.search = new URLSearchParams({ f: "json", SingleLine: text, maxLocations: "8", outFields: "PlaceName,Place_addr,Type,Country", location: `${c.x},${c.y}`, ...(token ? { token } : {}) });
    const r = await fetch(u.href);
    const j = await r.json();
    if (!j.error && j.candidates?.length) {
      return { items: j.candidates.map((k) => ({ lon: k.location.x, lat: k.location.y, title: k.attributes?.PlaceName || k.address, sub: k.attributes?.Place_addr || k.address, kind: k.attributes?.Type || "Place" })), source: "Esri World Geocoding" };
    }
  } catch (e) { /* fall through */ }
  try {
    const u = new URL("https://nominatim.openstreetmap.org/search");
    u.search = new URLSearchParams({ format: "jsonv2", q: text, limit: "8", "accept-language": "en,ar", viewbox: `${c.x - 3},${c.y + 3},${c.x + 3},${c.y - 3}` });
    const j = await (await fetch(u.href)).json();
    return { items: j.map((k) => ({ lon: +k.lon, lat: +k.lat, title: k.name || k.display_name.split(",")[0], sub: k.display_name, kind: k.type })), source: "© OpenStreetMap (Nominatim)" };
  } catch (e) {
    return { items: [], note: "Place search abhi available nahi" };
  }
}
export async function reverseGeocode(lon, lat) {
  if (!navigator.onLine) return null;
  const token = tokenFor("https://geocode-api.arcgis.com/arcgis/rest/services/World/GeocodeServer") || S.settings.apiKey || null;
  try {
    const base = token ? "https://geocode-api.arcgis.com/arcgis/rest/services/World/GeocodeServer" : "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer";
    const u = new URL(`${base}/reverseGeocode`);
    u.search = new URLSearchParams({ f: "json", location: `${lon},${lat}`, ...(token ? { token } : {}) });
    const j = await (await fetch(u.href)).json();
    if (j.address?.LongLabel || j.address?.Match_addr) return j.address.LongLabel || j.address.Match_addr;
  } catch (e) { /* */ }
  try {
    const j = await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=en,ar`)).json();
    return j.display_name ? `${j.display_name} (© OpenStreetMap)` : null;
  } catch (e) { return null; }
}

// ---------------------------------------------------------------- my data
async function searchLocal(text) {
  const q = text.toLowerCase();
  const out = [];
  const feats = await db.all("features");
  for (const f of feats) {
    const fc = S.fcs.get(f.fcId);
    const vals = Object.values(f.attrs || {}).filter((v) => v != null).map(String);
    const hit = vals.find((v) => v.toLowerCase().includes(q));
    if (!hit) continue;
    const tf = fc?.labelField || fc?.fields.find((x) => x.type === "text")?.name;
    out.push({ type: "feature", uid: f.uid, title: (tf && f.attrs?.[tf]) || hit, sub: `${fc?.name || "Feature"} • ${hit}` });
    if (out.length > 40) break;
  }
  for (const fc of S.fcs.values()) if (fc.name.toLowerCase().includes(q)) out.push({ type: "fc", fcId: fc.id, title: fc.name, sub: "Feature class" });
  for (const t of await db.all("tracks")) if (t.status === "done" && t.name?.toLowerCase().includes(q)) out.push({ type: "track", uid: t.uid, title: t.name, sub: "GPS track" });
  for (const b of await db.all("bookmarks")) if (`${b.name} ${b.note || ""}`.toLowerCase().includes(q)) out.push({ type: "bookmark", b, title: b.name, sub: "Bookmark" });
  // imported / offline layers + services
  const layers = [...S.offline.map((o) => o.layer), ...S.ext.flatMap((e) => (e.layer && ["feature", "geojson"].includes(e.layer.type) ? [e.layer] : []))];
  for (const L of layers) {
    try {
      await L.load();
      const sf = L.fields.filter((f) => f.type === "string" && !f.name.startsWith("__")).slice(0, 8);
      if (!sf.length) continue;
      const qq = L.createQuery();
      const lit = text.replace(/'/g, "''");
      qq.where = sf.map((f) => `UPPER(${f.name}) LIKE '%${lit.toUpperCase()}%'`).join(" OR ");
      qq.outFields = ["*"]; qq.returnGeometry = true; qq.num = 8; qq.outSpatialReference = { wkid: 4326 };
      const r = await Promise.race([L.queryFeatures(qq), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 6000))]);
      for (const f of r.features) {
        const v = sf.map((x) => f.attributes[x.name]).find((x) => x && String(x).toLowerCase().includes(q));
        out.push({ type: "layerfeature", layer: L, graphic: f, title: v || L.title, sub: L.title });
      }
    } catch (e) { /* skip */ }
  }
  return out;
}

// ---------------------------------------------------------------- UI
let lastResults = [];
let seq = 0;
function renderResults(groups) {
  const box = $("#searchResults");
  lastResults = [];
  const html = groups.filter((g) => g.items.length || g.note).map((g) => `
    <div class="sr-head">${esc(g.title)}${g.source ? ` <span class="muted">• ${esc(g.source)}</span>` : ""}</div>
    ${g.note ? `<div class="sr-note">${esc(g.note)}</div>` : ""}
    ${g.items.map((it) => { lastResults.push(it); return `<button class="sr-item" data-r="${lastResults.length - 1}"><span class="t">${esc(it.title)}</span><span class="s">${esc(it.sub || "")}</span></button>`; }).join("")}`).join("");
  box.innerHTML = html || `<div class="sr-note">Kuch nahi mila</div>`;
  box.hidden = false;
  $$("[data-r]", box).forEach((b) => (b.onclick = () => pick(lastResults[+b.dataset.r])));
}
async function pick(it) {
  $("#searchResults").hidden = true;
  $("#searchInput").blur();
  if (it.lat != null) return showPin(it.lon, it.lat, { title: it.title, address: it.sub, noZoom: false });
  if (it.type === "feature") { const { openFeatureDetail } = await import("./features.js"); return openFeatureDetail(it.uid, { zoom: true }); }
  if (it.type === "track") { const { openTrackDetail } = await import("./gps.js"); return openTrackDetail(it.uid, null); }
  if (it.type === "bookmark") { const { goToBookmark } = await import("./bookmarks.js"); return goToBookmark(it.b); }
  if (it.type === "fc") { const L = S.fcLayers.get(it.fcId); const r = await L.queryExtent(); if (r.count) zoomTo(r.extent); return; }
  if (it.type === "layerfeature") {
    zoomTo(toView(it.graphic.geometry));
    const { openExternalInfo } = await import("./main.js");
    return openExternalInfo(it.graphic, it.layer);
  }
}
async function runSearch(text, full) {
  const my = ++seq;
  text = text.trim();
  if (!text) { $("#searchResults").hidden = true; return; }
  const coords = parseCoordinates(text);
  const groups = [];
  if (coords.length) {
    const err = coords.find((c) => c.error);
    if (err) groups.push({ title: "Link", items: [], note: err.error });
    const ok = coords.filter((c) => !c.error);
    if (ok.length) groups.push({ title: ok.length > 1 ? "Coordinates: system chunein" : "Coordinates", items: ok.map((c) => ({ ...c, title: `${c.lat.toFixed(6)}, ${c.lon.toFixed(6)}`, sub: c.label })) });
    renderResults(groups);
    return;
  }
  if (text.length < 2) return;
  const local = await searchLocal(text);
  if (my !== seq) return;
  groups.push({ title: "Mera data", items: local.slice(0, 25) });
  if (!full) { groups.push({ title: "Places", items: [], note: "Jagah dhoondne ke liye keyboard par Search / Go dabayein" }); renderResults(groups); return; }
  renderResults([...groups, { title: "Places", items: [], note: "Dhoond rahe hain…" }]);
  const g = await geocode(text);
  if (my !== seq) return;
  groups.push({ title: "Places", items: g.items, note: g.note, source: g.source });
  renderResults(groups);
}
export function bindSearch() {
  const inp = $("#searchInput");
  let t;
  inp.oninput = () => { clearTimeout(t); $("#searchClear").hidden = !inp.value; t = setTimeout(() => runSearch(inp.value, false), 250); };
  inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); clearTimeout(t); runSearch(inp.value, true); } };
  $("#searchForm").onsubmit = (e) => { e.preventDefault(); runSearch(inp.value, true); };
  inp.onfocus = () => { if (inp.value.trim()) runSearch(inp.value, false); };
  $("#searchClear").onclick = () => { inp.value = ""; $("#searchClear").hidden = true; $("#searchResults").hidden = true; };
  $("#btnBookmarks").onclick = async () => { $("#searchResults").hidden = true; const { openBookmarks } = await import("./bookmarks.js"); openBookmarks(); };
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest("#searchWrap")) $("#searchResults").hidden = true; });
}
S.debug = { ...(S.debug || {}), parseCoordinates };
void toast;
