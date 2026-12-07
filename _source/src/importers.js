// "Add data": read GIS files on the phone and turn them into map layers.
// Vector: Shapefile (.zip or .shp+.dbf+.prj), KML, KMZ, GeoJSON, Esri JSON, GPX, CSV (lat/lon or WKT), GeoPackage.
// Raster (offline imagery): TPKX / TPK tile packages, MBTiles, GeoTIFF (imagery or DEM).
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils.js";
import * as geomJsonUtils from "@arcgis/core/geometry/support/jsonUtils.js";
import JSZip from "jszip";
import { db, uid } from "./db.js";
import { S, showSheet, closeSheet, measureOf, requestPersist, shareDefault } from "./state.js";
import { $, $$, esc, toast, fmtBytes } from "./util.js";
import { importTilePackage, importMbtiles, importGeoTiff, addPackLayer, zoomToPack, sqlJs } from "./tiles.js";
import { addOfflineLayer, openToc } from "./layers.js";
import { makeFieldName, saveFc, rebuildFcLayer, sortedFcs, PALETTE } from "./fclasses.js";
import { crsFromWkt } from "./crs.js";

const WGS = { code: 4326, name: "WGS 1984" };
const withMeta = (list, meta) => list.map((v) => ({ ...v, meta: { ...meta, ...(v.meta || {}) } }));

export const ACCEPT = ".zip,.shp,.dbf,.prj,.cpg,.shx,.kml,.kmz,.geojson,.json,.gpx,.csv,.txt,.gpkg,.tpkx,.tpk,.mbtiles,.tif,.tiff";
const ext = (n) => (n.match(/\.([^.]+)$/)?.[1] || "").toLowerCase();
const base = (n) => n.replace(/\.[^.]+$/, "");

// ---------------------------------------------------------------- geometry conversion
const xy = (c) => [c[0], c[1]];
export function geojsonToEsri(g) {
  if (!g) return [];
  const sr = { wkid: 4326 };
  switch (g.type) {
    case "Point": return [{ x: g.coordinates[0], y: g.coordinates[1], spatialReference: sr }];
    case "MultiPoint": return g.coordinates.map((c) => ({ x: c[0], y: c[1], spatialReference: sr }));
    case "LineString": return [{ paths: [g.coordinates.map(xy)], spatialReference: sr }];
    case "MultiLineString": return [{ paths: g.coordinates.map((l) => l.map(xy)), spatialReference: sr }];
    case "Polygon": return [{ rings: g.coordinates.map((r) => r.map(xy).reverse()), spatialReference: sr }];
    case "MultiPolygon": return [{ rings: g.coordinates.flatMap((p) => p.map((r) => r.map(xy).reverse())), spatialReference: sr }];
    case "GeometryCollection": return g.geometries.flatMap(geojsonToEsri);
    default: return [];
  }
}
function esriToGeojson(g) {
  if (!g) return null;
  if (g.x !== undefined) return { type: "Point", coordinates: [g.x, g.y] };
  if (g.points) return { type: "MultiPoint", coordinates: g.points.map(xy) };
  if (g.paths) return g.paths.length === 1 ? { type: "LineString", coordinates: g.paths[0].map(xy) } : { type: "MultiLineString", coordinates: g.paths.map((p) => p.map(xy)) };
  if (g.rings) return { type: "Polygon", coordinates: g.rings.map((r) => r.map(xy).reverse()) };
  return null;
}
const gtypeOf = (g) => {
  const t = g?.type;
  if (t === "Point" || t === "MultiPoint") return "point";
  if (t === "LineString" || t === "MultiLineString") return "polyline";
  if (t === "Polygon" || t === "MultiPolygon") return "polygon";
  return null;
};
function flattenCollections(features) {
  const out = [];
  for (const f of features) {
    if (!f?.geometry) continue;
    if (f.geometry.type === "GeometryCollection") f.geometry.geometries.forEach((g) => out.push({ ...f, geometry: g }));
    else out.push(f);
  }
  return out;
}

// ---------------------------------------------------------------- WKB / WKT
function parseWkb(view, offset = 0) {
  let o = offset;
  const le = view.getUint8(o) === 1; o += 1;
  let type = view.getUint32(o, le); o += 4;
  let hasZ = false, hasM = false;
  if (type & 0x80000000) hasZ = true;
  if (type & 0x40000000) hasM = true;
  if (type & 0x20000000) { o += 4; } // EWKB SRID
  type &= 0x0fffffff;
  if (type > 3000) { hasZ = true; hasM = true; type -= 3000; } else if (type > 2000) { hasM = true; type -= 2000; } else if (type > 1000) { hasZ = true; type -= 1000; }
  const dims = 2 + (hasZ ? 1 : 0) + (hasM ? 1 : 0);
  const pt = () => { const x = view.getFloat64(o, le), y = view.getFloat64(o + 8, le); o += 8 * dims; return [x, y]; };
  const pts = () => { const n = view.getUint32(o, le); o += 4; const a = []; for (let i = 0; i < n; i++) a.push(pt()); return a; };
  const rings = () => { const n = view.getUint32(o, le); o += 4; const a = []; for (let i = 0; i < n; i++) a.push(pts()); return a; };
  const multi = () => { const n = view.getUint32(o, le); o += 4; const a = []; for (let i = 0; i < n; i++) { const r = parseWkb(view, o); o = r.offset; a.push(r.geom); } return a; };
  let geom;
  switch (type) {
    case 1: geom = { type: "Point", coordinates: pt() }; break;
    case 2: geom = { type: "LineString", coordinates: pts() }; break;
    case 3: geom = { type: "Polygon", coordinates: rings() }; break;
    case 4: geom = { type: "MultiPoint", coordinates: multi().map((g) => g.coordinates) }; break;
    case 5: geom = { type: "MultiLineString", coordinates: multi().map((g) => g.coordinates) }; break;
    case 6: geom = { type: "MultiPolygon", coordinates: multi().map((g) => g.coordinates) }; break;
    case 7: geom = { type: "GeometryCollection", geometries: multi() }; break;
    default: throw new Error(`WKB type ${type} supported nahi`);
  }
  return { geom, offset: o };
}
function gpkgGeom(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (v.getUint8(0) !== 0x47 || v.getUint8(1) !== 0x50) return parseWkb(v, 0).geom; // plain WKB
  const flags = v.getUint8(3);
  if (flags & 0x10) return null; // empty
  const env = (flags >> 1) & 7;
  const envLen = [0, 32, 48, 48, 64][env] || 0;
  return parseWkb(v, 8 + envLen).geom;
}
export function parseWkt(s) {
  s = String(s).trim();
  const m = s.match(/^(\w+)\s*(Z|M|ZM)?\s*(\(.*\))$/is);
  if (!m) return null;
  const type = m[1].toUpperCase();
  const body = m[3];
  const nums = (t) => t.trim().split(/\s*,\s*/).map((p) => p.trim().replace(/^\(|\)$/g, "").split(/\s+/).map(Number).slice(0, 2));
  const groups = (t) => { const out = []; let depth = 0, cur = ""; for (const ch of t) { if (ch === "(") { depth++; if (depth === 1) { cur = ""; continue; } } if (ch === ")") { depth--; if (depth === 0) { out.push(cur); continue; } } if (depth >= 1) cur += ch; } return out; };
  const inner = body.slice(1, -1);
  switch (type) {
    case "POINT": return { type: "Point", coordinates: nums(inner)[0] };
    case "LINESTRING": return { type: "LineString", coordinates: nums(inner) };
    case "POLYGON": return { type: "Polygon", coordinates: groups(inner).map(nums) };
    case "MULTIPOINT": return { type: "MultiPoint", coordinates: nums(inner.replace(/[()]/g, "")) };
    case "MULTILINESTRING": return { type: "MultiLineString", coordinates: groups(inner).map(nums) };
    case "MULTIPOLYGON": return { type: "MultiPolygon", coordinates: groups(inner).map((p) => groups(p).map(nums)) };
    default: return null;
  }
}

// ---------------------------------------------------------------- readers
async function readShapefile(input, name) {
  const shp = (await import("shpjs")).default;
  const out = await shp(input);
  const arr = Array.isArray(out) ? out : [out];
  return arr.map((fc, i) => ({ name: fc.fileName ? base(fc.fileName.split("/").pop()) : arr.length > 1 ? `${name}_${i + 1}` : name, features: fc.features }));
}
async function readKml(text, name) {
  const { kml } = await import("@tmcw/togeojson");
  const dom = new DOMParser().parseFromString(text, "text/xml");
  const fc = kml(dom);
  fc.features.forEach((f) => { if (f.properties) { delete f.properties.styleUrl; delete f.properties.styleHash; delete f.properties.styleMapHash; delete f.properties["icon-scale"]; } });
  return [{ name, features: fc.features }];
}
async function readGpx(text, name) {
  const { gpx } = await import("@tmcw/togeojson");
  const fc = gpx(new DOMParser().parseFromString(text, "text/xml"));
  fc.features.forEach((f) => { if (f.properties) { delete f.properties.coordinateProperties; delete f.properties._gpxType; } });
  return [{ name, features: fc.features }];
}
function readJson(text, name) {
  const j = JSON.parse(text);
  if (j.type === "FeatureCollection") return [{ name, features: j.features }];
  if (j.type === "Feature") return [{ name, features: [j] }];
  if (j.type && j.coordinates) return [{ name, features: [{ type: "Feature", properties: {}, geometry: j }] }];
  if (Array.isArray(j.features) && j.features[0]?.attributes !== undefined) {
    const sr = j.spatialReference?.latestWkid || j.spatialReference?.wkid || j.features[0]?.geometry?.spatialReference?.wkid || 4326;
    if (![4326, 3857, 102100].includes(sr)) throw new Error(`Esri JSON ka SR ${sr} supported nahi (4326 / 3857 chahiye)`);
    return [{
      name,
      features: j.features.map((f) => {
        let g = f.geometry;
        if (g && sr !== 4326) g = webMercatorUtils.webMercatorToGeographic(geomJsonUtils.fromJSON({ ...g, spatialReference: { wkid: 102100 } })).toJSON();
        return { type: "Feature", properties: f.attributes || {}, geometry: esriToGeojson(g) };
      }),
    }];
  }
  throw new Error("JSON GeoJSON ya Esri JSON nahi");
}
async function readCsv(text, name) {
  const Papa = (await import("papaparse")).default;
  const r = Papa.parse(text.replace(/^﻿/, ""), { header: true, dynamicTyping: true, skipEmptyLines: true });
  const cols = r.meta.fields || [];
  const find = (re) => cols.find((c) => re.test(c.trim()));
  const latC = find(/^(lat|latitude|y|lat_dd|point_y)$/i), lonC = find(/^(lon|lng|long|longitude|x|lon_dd|point_x)$/i);
  const wktC = find(/^(wkt|geom|geometry|the_geom|shape)$/i);
  if (!(latC && lonC) && !wktC) throw new Error("CSV mein lat/lon (ya WKT) column nahi mila");
  const features = [];
  for (const row of r.data) {
    let geometry = null;
    if (latC && lonC && Number.isFinite(+row[latC]) && Number.isFinite(+row[lonC])) geometry = { type: "Point", coordinates: [+row[lonC], +row[latC]] };
    else if (wktC && row[wktC]) geometry = parseWkt(row[wktC]);
    if (!geometry) continue;
    const props = { ...row };
    [latC, lonC, wktC].forEach((c) => c && geometry.type !== "Point" && delete props[c]);
    if (wktC) delete props[wktC];
    features.push({ type: "Feature", properties: props, geometry });
  }
  return [{ name, features }];
}
async function readGpkg(file, name) {
  if (file.size > 300 * 1048576) throw new Error("GeoPackage 300 MB se bari hai: phone memory ke liye bohat bari");
  const SQL = await sqlJs();
  const d = new SQL.Database(new Uint8Array(await file.arrayBuffer()));
  const proj4 = (await import("proj4")).default;
  try {
    const rows = d.exec("SELECT c.table_name, g.column_name, g.srs_id, s.definition, s.organization, s.organization_coordsys_id FROM gpkg_contents c JOIN gpkg_geometry_columns g ON g.table_name=c.table_name LEFT JOIN gpkg_spatial_ref_sys s ON s.srs_id=g.srs_id WHERE c.data_type='features'")[0]?.values || [];
    if (!rows.length) throw new Error("GeoPackage mein vector layer nahi mili");
    const out = [];
    for (const [table, gcol, srsId, defn, org, orgId] of rows) {
      const epsg = String(org).toUpperCase() === "EPSG" ? +orgId : +srsId;
      let tf = null;
      if (epsg !== 4326) {
        if (epsg === 3857) tf = (c) => proj4("EPSG:3857", "EPSG:4326", c);
        else if (defn && defn !== "undefined") tf = (c) => proj4(defn, "EPSG:4326", c);
        else throw new Error(`Layer "${table}" ka SRS ${epsg} samajh nahi aaya`);
      }
      const res = d.exec(`SELECT * FROM "${table.replace(/"/g, '""')}"`)[0];
      if (!res) { out.push({ name: table, features: [], meta: { crs: { code: epsg, name: String(defn || "").slice(0, 60) } } }); continue; }
      const gi = res.columns.indexOf(gcol);
      const mapCoords = (g) => {
        if (!tf || !g) return g;
        const m = (c) => (typeof c[0] === "number" ? tf([c[0], c[1]]) : c.map(m));
        return g.type === "GeometryCollection" ? { ...g, geometries: g.geometries.map(mapCoords) } : { ...g, coordinates: m(g.coordinates) };
      };
      const features = res.values.map((v) => {
        const props = {};
        res.columns.forEach((c, i) => { if (i !== gi && !(v[i] instanceof Uint8Array)) props[c] = v[i]; });
        let geometry = null;
        try { geometry = v[gi] ? mapCoords(gpkgGeom(v[gi])) : null; } catch (e) { geometry = null; }
        return { type: "Feature", properties: props, geometry };
      }).filter((f) => f.geometry);
      out.push({ name: table, features, meta: { crs: { ...crsFromWkt(defn), code: epsg || crsFromWkt(defn).code, wkt: defn } } });
    }
    return out;
  } finally { d.close(); }
}

// ---------------------------------------------------------------- main entry
// Returns { vectors: [{name, features}], packs: [rec] }
export async function readFiles(files) {
  files = [...files];
  const vectors = [], packs = [];
  // shapefile parts selected together
  const shpParts = files.filter((f) => ["shp", "dbf", "prj", "cpg", "shx"].includes(ext(f.name)));
  const groups = new Map();
  shpParts.forEach((f) => { const b = base(f.name); if (!groups.has(b)) groups.set(b, {}); groups.get(b)[ext(f.name)] = f; });
  for (const [b, g] of groups) {
    if (!g.shp) { toast(`${b}.shp nahi mili (sirf .dbf/.prj chuni)`, true, 5000); continue; }
    const input = { shp: await g.shp.arrayBuffer() };
    if (g.dbf) input.dbf = await g.dbf.arrayBuffer();
    if (g.prj) input.prj = await g.prj.text();
    if (g.cpg) input.cpg = await g.cpg.text();
    const crs = g.prj ? { ...crsFromWkt(input.prj), wkt: input.prj } : { code: null, name: "Unknown (.prj nahi): WGS 84 maana gaya" };
    vectors.push(...withMeta(await readShapefile(input, b), { format: "Shapefile", file: `${b}.shp`, crs }));
  }
  for (const f of files.filter((x) => !shpParts.includes(x))) {
    const e = ext(f.name), n = base(f.name);
    toast(`Parh rahe hain: ${f.name} (${fmtBytes(f.size)})`, false, 20000);
    if (e === "tpkx" || e === "tpk") packs.push(await importTilePackage(f));
    else if (e === "mbtiles") packs.push(await importMbtiles(f));
    else if (e === "tif" || e === "tiff") packs.push(await importGeoTiff(f));
    else if (e === "kml") vectors.push(...withMeta(await readKml(await f.text(), n), { format: "KML", file: f.name, crs: WGS }));
    else if (e === "gpx") vectors.push(...withMeta(await readGpx(await f.text(), n), { format: "GPX", file: f.name, crs: WGS }));
    else if (e === "geojson" || e === "json") vectors.push(...withMeta(readJson(await f.text(), n), { format: "GeoJSON / Esri JSON", file: f.name, crs: WGS }));
    else if (e === "csv" || e === "txt") vectors.push(...withMeta(await readCsv(await f.text(), n), { format: "CSV", file: f.name, crs: WGS }));
    else if (e === "gpkg") vectors.push(...withMeta(await readGpkg(f, n), { format: "GeoPackage", file: f.name }));
    else if (e === "kmz" || e === "zip") {
      if (f.size > 250 * 1048576) {
        // probably a tile package renamed to .zip
        packs.push(await importTilePackage(f));
        continue;
      }
      const zip = await JSZip.loadAsync(await f.arrayBuffer());
      const names = Object.keys(zip.files);
      if (names.some((x) => /root\.json$|conf\.xml$/i.test(x))) packs.push(await importTilePackage(f));
      else if (names.some((x) => /\.shp$/i.test(x))) {
        const prjName = names.find((x) => /\.prj$/i.test(x));
        const prj = prjName ? await zip.file(prjName).async("string") : null;
        const crs = prj ? { ...crsFromWkt(prj), wkt: prj } : { code: null, name: "Unknown (.prj nahi): WGS 84 maana gaya" };
        vectors.push(...withMeta(await readShapefile(await f.arrayBuffer(), n), { format: "Shapefile (zip)", file: f.name, crs }));
      } else if (names.some((x) => /\.kml$/i.test(x))) {
        const k = names.find((x) => /(^|\/)doc\.kml$/i.test(x)) || names.find((x) => /\.kml$/i.test(x));
        vectors.push(...withMeta(await readKml(await zip.file(k).async("string"), n), { format: e === "kmz" ? "KMZ" : "KML (zip)", file: f.name, crs: WGS }));
      } else if (names.some((x) => /\.(geo)?json$/i.test(x))) {
        for (const k of names.filter((x) => /\.(geo)?json$/i.test(x))) vectors.push(...withMeta(readJson(await zip.file(k).async("string"), base(k.split("/").pop())), { format: "GeoJSON (zip)", file: f.name, crs: WGS }));
      } else throw new Error(`${f.name}: zip mein shapefile / KML / GeoJSON nahi mila`);
    } else throw new Error(`${f.name}: ye format supported nahi`);
  }
  return { vectors, packs };
}

// split mixed geometry layers into point / line / polygon parts
function splitByType(vec) {
  const parts = { point: [], polyline: [], polygon: [] };
  for (const f of flattenCollections(vec.features)) { const t = gtypeOf(f.geometry); if (t) parts[t].push(f); }
  const label = { point: "points", polyline: "lines", polygon: "polygons" };
  const nonEmpty = Object.entries(parts).filter(([, a]) => a.length);
  return nonEmpty.map(([t, a]) => ({ name: nonEmpty.length > 1 ? `${vec.name} (${label[t]})` : vec.name, gtype: t, features: a, meta: vec.meta || {} }));
}

export async function addAsReference(part) {
  const color = PALETTE[(S.offline.length + 3) % PALETTE.length];
  const rec = {
    id: `off-${uid().slice(0, 8)}`, kind: "geojson", title: part.name, geometryType: part.gtype, created: Date.now(), visible: true, source: part.meta || {}, shared: shareDefault("layer"),
    text: JSON.stringify({ type: "FeatureCollection", features: part.features.map((f, i) => ({ type: "Feature", id: i + 1, properties: f.properties || {}, geometry: f.geometry })) }),
    symbol: part.gtype === "point" ? { color, size: 9, marker: "circle", opacity: 1, outlineColor: "#ffffff", outlineWidth: 1.5 }
      : part.gtype === "polyline" ? { color, width: 2.5, lineStyle: "solid", opacity: 1 }
      : { color, fillOpacity: 0.15, noFill: false, outlineColor: color, outlineWidth: 2, outlineStyle: "solid" },
  };
  await db.put("offline", rec);
  return addOfflineLayer(rec);
}

export async function addAsFeatureClass(part, fcName) {
  const keys = [];
  part.features.forEach((f) => Object.keys(f.properties || {}).forEach((k) => { if (!keys.includes(k) && keys.length < 60) keys.push(k); }));
  const fields = [];
  const map = {};
  for (const k of keys) {
    const vals = part.features.map((f) => f.properties?.[k]).filter((v) => v !== null && v !== undefined && v !== "");
    if (vals.some((v) => typeof v === "object")) continue;
    const numeric = vals.length && vals.every((v) => typeof v === "number" || (typeof v === "string" && v.trim() !== "" && Number.isFinite(+v)));
    const integer = numeric && vals.every((v) => Number.isInteger(+v));
    const name = makeFieldName(k, fields.map((x) => x.name));
    fields.push({ name, alias: k, type: numeric ? (integer ? "integer" : "number") : "text" });
    map[k] = name;
  }
  const color = PALETTE[S.fcs.size % PALETTE.length];
  const gt = part.gtype;
  const fc = {
    id: `fc-${uid().slice(0, 8)}`, name: fcName, geometryType: gt, fields, created: Date.now(), shared: shareDefault("fc"), order: Math.max(-1, ...sortedFcs().map((x) => x.order ?? 0)) + 1,
    labelField: null, renderer: { type: "simple" }, imported: true,
    crs: part.meta?.crs?.code && (await import("./crs.js")).getCrs(part.meta.crs.code) ? part.meta.crs.code : 4326,
    source: { kind: "import", format: part.meta?.format, file: part.meta?.file, crs: part.meta?.crs ? { code: part.meta.crs.code, name: part.meta.crs.name } : null, date: Date.now() },
    symbol: gt === "point" ? { color, size: 11, marker: "circle", opacity: 1, outlineColor: "#ffffff", outlineWidth: 1.5 }
      : gt === "polyline" ? { color, width: 3, lineStyle: "solid", opacity: 1 }
      : { color, fillOpacity: 0.2, noFill: false, outlineColor: color, outlineWidth: 2, outlineStyle: "solid" },
  };
  await saveFc(fc);
  const now = Date.now();
  let n = 0;
  for (const f of part.features) {
    for (const ej of geojsonToEsri(f.geometry)) {
      const geo = geomJsonUtils.fromJSON(ej);
      const attrs = {};
      for (const [k, fname] of Object.entries(map)) {
        const fd = fields.find((x) => x.name === fname);
        const v = f.properties?.[k];
        attrs[fname] = v === undefined || v === "" ? null : fd.type === "text" ? String(v) : +v;
      }
      await db.put("features", { uid: uid(), fcId: fc.id, gtype: gt, geometry: ej, attrs, created_at: now, updated_at: now, ...measureOf(geo), imported: true });
      n++;
    }
  }
  await rebuildFcLayer(fc.id);
  requestPersist();
  return { fc, n };
}

// ---------------------------------------------------------------- UI
export function openAddData() {
  showSheet({
    title: "Add data",
    tall: true,
    html: `
      <button class="btn primary" id="adPick" style="width:100%;min-height:56px">Phone / Files se file chunein</button>
      <div class="sec">Supported formats</div>
      <div class="list">
        <div class="item"><div class="body"><div class="t">Vector</div><div class="s">Shapefile (.zip, ya .shp + .dbf + .prj ek saath chunein), KML, KMZ, GeoJSON, Esri JSON, GPX, CSV (lat/lon ya WKT), GeoPackage (.gpkg)</div></div></div>
        <div class="item"><div class="body"><div class="t">Offline imagery</div><div class="s">ArcGIS tile package (.tpkx / .tpk, Web Mercator), MBTiles (raster), GeoTIFF (imagery ya DEM: WGS84 / Web Mercator / UTM)</div></div></div>
      </div>
      <div class="sec">Download</div>
      <button class="btn" id="adDownload" style="width:100%">Offline imagery download (ArcGIS se)</button>
      <button class="btn" id="adService" style="width:100%;margin-top:8px">ArcGIS service URL add karein</button>
      <div class="note" style="margin-top:10px">File Geodatabase (.gdb) phone browser mein nahi khul sakta. ArcGIS Pro se Shapefile (zip), GeoPackage ya KMZ mein export karein.</div>`,
    bind: () => {
      $("#adPick").onclick = () => {
        const inp = $("#inData");
        inp.value = "";
        inp.onchange = () => inp.files.length && processFiles(inp.files);
        inp.click();
      };
      $("#adDownload").onclick = async () => { const { openImageryDownload } = await import("./tiles.js"); openImageryDownload(openAddData); };
      $("#adService").onclick = async () => { const { openServiceAdd } = await import("./layers.js"); openServiceAdd(openAddData); };
    },
  });
}
async function processFiles(files) {
  let result;
  try {
    result = await readFiles(files);
  } catch (e) {
    console.error(e);
    return toast(`Import error: ${e.message}`, true, 7000);
  }
  for (const rec of result.packs) {
    const layer = addPackLayer(rec);
    zoomToPack({ rec, layer });
    toast(`Offline imagery add: ${rec.name}`, false, 4000);
  }
  const parts = result.vectors.flatMap(splitByType);
  if (!parts.length) {
    if (result.packs.length) return openToc();
    return toast("File mein koi feature nahi mila", true, 5000);
  }
  showSheet({
    title: "Import options",
    tall: true,
    onBack: openAddData,
    html: `
      <div class="muted">Har layer ke liye chunein: <b>Reference</b> (sirf dekhne / query ke liye, jaisa hai) ya <b>Editable</b> (nayi feature class ban jayegi jis mein aap edit, attachments, symbology sab kar sakte hain).</div>
      <div class="list" style="margin-top:10px">${parts.map((p, i) => `
        <div class="item" style="flex-direction:column;align-items:stretch" data-i="${i}">
          <div class="row"><div class="grow"><div class="t">${esc(p.name)}</div><div class="s">${p.features.length} ${p.gtype === "point" ? "points" : p.gtype === "polyline" ? "lines" : "polygons"} • ${Object.keys(p.features[0]?.properties || {}).length} fields</div></div></div>
          <div class="tabs" style="margin-top:6px"><button class="on" data-mode="ref">Reference</button><button data-mode="edit">Editable</button></div>
        </div>`).join("")}</div>
      <button class="btn primary" id="ipGo" style="width:100%;margin-top:12px">Import karein</button>`,
    bind: (el) => {
      const modes = parts.map(() => "ref");
      $$(".item[data-i]", el).forEach((it) => {
        const i = +it.dataset.i;
        $$("[data-mode]", it).forEach((b) => (b.onclick = () => { modes[i] = b.dataset.mode; $$("[data-mode]", it).forEach((x) => x.classList.toggle("on", x === b)); }));
      });
      $("#ipGo").onclick = async () => {
        $("#ipGo").disabled = true;
        let lastLayer = null;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          try {
            if (modes[i] === "ref") { lastLayer = await addAsReference(p); }
            else {
              let nm = p.name, k = 2;
              while ([...S.fcs.values()].some((f) => f.name.toLowerCase() === nm.toLowerCase())) nm = `${p.name} ${k++}`;
              const r = await addAsFeatureClass(p, nm);
              lastLayer = S.fcLayers.get(r.fc.id);
              toast(`${r.n} features "${nm}" mein`, false, 4000);
            }
          } catch (e) { console.error(e); toast(`${p.name}: ${e.message}`, true, 6000); }
        }
        try { await lastLayer?.load(); if (lastLayer?.fullExtent) { const { zoomTo } = await import("./state.js"); zoomTo(lastLayer.fullExtent); } } catch (e) { /* */ }
        toast("Import mukammal ✓");
        openToc();
      };
    },
  });
}
void closeSheet;
