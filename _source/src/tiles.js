// Offline imagery: ArcGIS tile packages (.tpkx / .tpk), MBTiles, GeoTIFF (imagery + DEM),
// and in-app download through the ArcGIS exportTiles operation (e.g. World Imagery (for Export)).
import BaseTileLayer from "@arcgis/core/layers/BaseTileLayer.js";
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils.js";
import Extent from "@arcgis/core/geometry/Extent.js";
import { db, uid } from "./db.js";
import { S, WGS84, showSheet, zoomTo, toView, toGeo, requestPersist } from "./state.js";
import { $, esc, toast, fmtBytes } from "./util.js";
import { orderLayers } from "./layers.js";
import { tokenFor, authStatusHtml, openSignIn } from "./auth.js";

const ORIGIN = 20037508.342787;
const R0 = 156543.03392804097; // web mercator resolution at z0 (256 px tiles)

// ---------------------------------------------------------------- blob cache
const blobCache = new Map();
async function packBlob(key) {
  if (blobCache.has(key)) return blobCache.get(key);
  const b = await db.get("blobs", key);
  if (b) blobCache.set(key, b);
  return b;
}
const readSlice = async (blob, start, len) => new Uint8Array(await blob.slice(start, start + len).arrayBuffer());

// ---------------------------------------------------------------- minimal zip reader (no full-file load)
async function zipIndex(blob) {
  const tailLen = Math.min(blob.size, 65557 + 20);
  const tail = await readSlice(blob, blob.size - tailLen, tailLen);
  const dv = new DataView(tail.buffer);
  let eocd = -1;
  for (let i = tail.length - 22; i >= 0; i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("Zip file sahi nahi (EOCD nahi mila)");
  let cdCount = dv.getUint16(eocd + 10, true);
  let cdSize = dv.getUint32(eocd + 12, true);
  let cdOffset = dv.getUint32(eocd + 16, true);
  if (cdOffset === 0xffffffff || cdCount === 0xffff) { // zip64
    const loc = eocd - 20;
    if (loc >= 0 && dv.getUint32(loc, true) === 0x07064b50) {
      const z64off = Number(dv.getBigUint64(loc + 8, true));
      const z = new DataView((await readSlice(blob, z64off, 56)).buffer);
      cdCount = Number(z.getBigUint64(32, true));
      cdSize = Number(z.getBigUint64(40, true));
      cdOffset = Number(z.getBigUint64(48, true));
    }
  }
  const cd = await readSlice(blob, cdOffset, cdSize);
  const cv = new DataView(cd.buffer);
  const dec = new TextDecoder();
  const entries = new Map();
  let p = 0;
  for (let i = 0; i < cdCount && p < cd.length; i++) {
    if (cv.getUint32(p, true) !== 0x02014b50) break;
    const method = cv.getUint16(p + 10, true);
    let csize = cv.getUint32(p + 20, true);
    let usize = cv.getUint32(p + 24, true);
    const nlen = cv.getUint16(p + 28, true), xlen = cv.getUint16(p + 30, true), clen = cv.getUint16(p + 32, true);
    let lho = cv.getUint32(p + 42, true);
    const name = dec.decode(cd.subarray(p + 46, p + 46 + nlen));
    // zip64 extra field
    let x = p + 46 + nlen;
    const xend = x + xlen;
    while (x + 4 <= xend) {
      const id = cv.getUint16(x, true), sz = cv.getUint16(x + 2, true);
      if (id === 0x0001) {
        let q = x + 4;
        if (usize === 0xffffffff) { usize = Number(cv.getBigUint64(q, true)); q += 8; }
        if (csize === 0xffffffff) { csize = Number(cv.getBigUint64(q, true)); q += 8; }
        if (lho === 0xffffffff) { lho = Number(cv.getBigUint64(q, true)); q += 8; }
      }
      x += 4 + sz;
    }
    entries.set(name.replace(/\\/g, "/"), { method, csize, usize, lho });
    p += 46 + nlen + xlen + clen;
  }
  return entries;
}
async function entryDataOffset(blob, e) {
  const h = new DataView((await readSlice(blob, e.lho, 30)).buffer);
  return e.lho + 30 + h.getUint16(26, true) + h.getUint16(28, true);
}
async function entryBlob(blob, e) {
  const off = await entryDataOffset(blob, e);
  const raw = blob.slice(off, off + e.csize);
  if (e.method === 0) return raw;
  if (e.method === 8) {
    if (typeof DecompressionStream === "undefined") throw new Error("Is browser mein zip decompress available nahi");
    return new Response(raw.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob();
  }
  throw new Error(`Zip compression method ${e.method} supported nahi`);
}
async function entryText(blob, e) {
  return (await entryBlob(blob, e)).text();
}

// ---------------------------------------------------------------- tile package import (.tpkx v2 / .tpk v1)
function zFromResolution(res) {
  return Math.round(Math.log2(R0 / res));
}
function mercExtentToGeo(xmin, ymin, xmax, ymax) {
  const e = webMercatorUtils.webMercatorToGeographic(new Extent({ xmin, ymin, xmax, ymax, spatialReference: { wkid: 3857 } }));
  return { xmin: e.xmin, ymin: e.ymin, xmax: e.xmax, ymax: e.ymax };
}
export async function importTilePackage(file, name = null) {
  const entries = await zipIndex(file);
  const names = [...entries.keys()];
  const id = `pack-${uid().slice(0, 8)}`;
  let version, lods, extent, format = "MIXED", bundleRe, sr;
  const rootJson = names.find((n) => /(^|\/)root\.json$/i.test(n));
  const confXml = names.find((n) => /conf\.xml$/i.test(n));
  if (rootJson) {
    version = 2;
    const root = JSON.parse(await entryText(file, entries.get(rootJson)));
    sr = root.tileInfo?.spatialReference || root.spatialReference;
    lods = (root.tileInfo?.lods || []).map((l) => ({ level: l.level, z: zFromResolution(l.resolution) }));
    format = root.tileImageInfo?.format || root.tileInfo?.format || "MIXED";
    const fe = root.fullExtent || root.initialExtent;
    if (fe) extent = mercExtentToGeo(fe.xmin, fe.ymin, fe.xmax, fe.ymax);
    if ((root.tileInfo?.rows || 256) !== 256) throw new Error("Sirf 256×256 tiles supported hain");
  } else if (confXml) {
    version = 1;
    const xml = new DOMParser().parseFromString(await entryText(file, entries.get(confXml)), "text/xml");
    const wkid = +(xml.querySelector("SpatialReference LatestWKID, SpatialReference WKID")?.textContent || 0);
    sr = { wkid };
    lods = [...xml.querySelectorAll("LODInfo")].map((l) => ({ level: +l.querySelector("LevelID").textContent, z: zFromResolution(+l.querySelector("Resolution").textContent) }));
    format = xml.querySelector("CacheTileFormat")?.textContent || "MIXED";
    if (+(xml.querySelector("TileCols")?.textContent || 256) !== 256) throw new Error("Sirf 256×256 tiles supported hain");
    const cdi = names.find((n) => /conf\.cdi$/i.test(n));
    if (cdi) {
      const x2 = new DOMParser().parseFromString(await entryText(file, entries.get(cdi)), "text/xml");
      const g = (t) => +x2.querySelector(t)?.textContent;
      if (!isNaN(g("XMin"))) extent = mercExtentToGeo(g("XMin"), g("YMin"), g("XMax"), g("YMax"));
    }
  } else throw new Error("Ye tile package nahi lagta (root.json / conf.xml nahi mila)");
  const wk = sr?.latestWkid || sr?.wkid;
  if (![102100, 3857, 102113, 900913].includes(wk)) throw new Error(`Tiling scheme Web Mercator (3857) honi chahiye, ye ${wk || "unknown"} hai. ArcGIS Pro mein "ArcGIS Online / Bing Maps / Google Maps" tiling scheme chunein.`);
  // index bundles
  const bundles = {};
  const blobKey = `${id}|file`;
  let decompressed = 0;
  for (const [n, e] of entries) {
    const m = n.match(/L(\d{2})\/R([0-9a-f]{4,})C([0-9a-f]{4,})\.(bundle|bundlx)$/i);
    if (!m) continue;
    const key = `${+m[1]}/${parseInt(m[2], 16)}/${parseInt(m[3], 16)}`;
    const kind = m[4].toLowerCase();
    bundles[key] ||= {};
    if (e.method === 0) {
      bundles[key][kind] = { off: await entryDataOffset(file, e), size: e.csize };
    } else {
      const b = await entryBlob(file, e);
      const k = `${id}|${n}`;
      await db.put("blobs", b, k);
      bundles[key][kind] = { blob: k, off: 0, size: b.size };
      decompressed++;
    }
  }
  if (!Object.keys(bundles).length) throw new Error("Package mein koi tile bundle nahi mila");
  await db.put("blobs", file, blobKey);
  const zs = lods.map((l) => l.z);
  const usedLevels = [...new Set(Object.keys(bundles).map((k) => +k.split("/")[0]))];
  const usedZ = usedLevels.map((lv) => lods.find((l) => l.level === lv)?.z).filter((z) => z != null);
  const rec = {
    id, kind: "compact", version, name: name || file.name.replace(/\.(tpkx?|zip)$/i, ""), lods, format, bundles, blobKey,
    extent, minZ: Math.min(...(usedZ.length ? usedZ : zs)), maxZ: Math.max(...(usedZ.length ? usedZ : zs)),
    size: file.size, created: Date.now(), visible: true, opacity: 1,
  };
  await db.put("tilepacks", rec);
  requestPersist();
  void decompressed;
  return rec;
}

// read one tile from a compact cache bundle (v1 or v2)
const bundleIdx = new Map();
async function compactTile(rec, z, row, col) {
  const lod = rec.lods.find((l) => l.z === z);
  if (!lod) return null;
  const r0 = Math.floor(row / 128) * 128, c0 = Math.floor(col / 128) * 128;
  const b = rec.bundles[`${lod.level}/${r0}/${c0}`];
  if (!b?.bundle) return null;
  const file = await packBlob(b.bundle.blob || rec.blobKey);
  const base = b.bundle.off;
  if (rec.version === 2) {
    const ck = `${rec.id}/${lod.level}/${r0}/${c0}`;
    let idx = bundleIdx.get(ck);
    if (!idx) { idx = await readSlice(file, base + 64, 16384 * 8); bundleIdx.set(ck, idx); }
    const i = (row - r0) * 128 + (col - c0);
    const dv = new DataView(idx.buffer, i * 8, 8);
    const lo = dv.getUint32(0, true), hi = dv.getUint32(4, true);
    const offset = lo + (hi & 0xff) * 4294967296;
    const size = hi >>> 8;
    if (!size) return null;
    return file.slice(base + offset, base + offset + size);
  }
  // v1: index in .bundlx (16-byte header, 5-byte offsets, column-major)
  if (!b.bundlx) return null;
  const ck = `${rec.id}/${lod.level}/${r0}/${c0}/x`;
  let idx = bundleIdx.get(ck);
  if (!idx) {
    const fx = await packBlob(b.bundlx.blob || rec.blobKey);
    idx = await readSlice(fx, b.bundlx.off + 16, 16384 * 5);
    bundleIdx.set(ck, idx);
  }
  const i = (col - c0) * 128 + (row - r0);
  const o = idx[i * 5] + idx[i * 5 + 1] * 256 + idx[i * 5 + 2] * 65536 + idx[i * 5 + 3] * 16777216 + idx[i * 5 + 4] * 4294967296;
  const sz = new DataView((await readSlice(file, base + o, 4)).buffer).getUint32(0, true);
  if (!sz) return null;
  return file.slice(base + o + 4, base + o + 4 + sz);
}

// ---------------------------------------------------------------- MBTiles (raster)
let SQL = null;
export async function sqlJs() {
  if (SQL) return SQL;
  const initSqlJs = (await import("sql.js")).default;
  SQL = await initSqlJs({ locateFile: (f) => new URL(`lib/${f}`, document.baseURI).href });
  return SQL;
}
const mbDbs = new Map();
async function mbDb(rec) {
  if (mbDbs.has(rec.id)) return mbDbs.get(rec.id);
  const blob = await packBlob(rec.blobKey);
  const SQLm = await sqlJs();
  const d = new SQLm.Database(new Uint8Array(await blob.arrayBuffer()));
  mbDbs.set(rec.id, d);
  return d;
}
export async function importMbtiles(file) {
  if (file.size > 400 * 1048576) throw new Error("MBTiles 400 MB se bari hai: phone memory ke liye bohat bari. TPKX use karein.");
  const SQLm = await sqlJs();
  const d = new SQLm.Database(new Uint8Array(await file.arrayBuffer()));
  const meta = {};
  try { d.exec("SELECT name, value FROM metadata")[0]?.values.forEach(([k, v]) => (meta[k] = v)); } catch (e) { /* */ }
  if (meta.format === "pbf") throw new Error("Vector MBTiles supported nahi, sirf raster (png/jpg)");
  const zr = d.exec("SELECT MIN(zoom_level), MAX(zoom_level) FROM tiles")[0].values[0];
  let extent = null;
  if (meta.bounds) { const [a, b, c, e] = meta.bounds.split(",").map(Number); extent = { xmin: a, ymin: b, xmax: c, ymax: e }; }
  d.close();
  const id = `pack-${uid().slice(0, 8)}`;
  const blobKey = `${id}|file`;
  await db.put("blobs", file, blobKey);
  const rec = { id, kind: "mbtiles", name: meta.name || file.name.replace(/\.mbtiles$/i, ""), blobKey, extent, minZ: zr[0], maxZ: zr[1], size: file.size, created: Date.now(), visible: true, opacity: 1 };
  await db.put("tilepacks", rec);
  requestPersist();
  return rec;
}
async function mbTile(rec, z, row, col) {
  const d = await mbDb(rec);
  const st = d.prepare("SELECT tile_data FROM tiles WHERE zoom_level=? AND tile_column=? AND tile_row=?");
  st.bind([z, col, (1 << z) - 1 - row]);
  let out = null;
  if (st.step()) out = new Blob([st.get()[0]]);
  st.free();
  return out;
}

// ---------------------------------------------------------------- GeoTIFF (imagery / DEM)
let proj4lib = null;
async function proj4() {
  if (!proj4lib) proj4lib = (await import("proj4")).default;
  return proj4lib;
}
function epsgDef(epsg) {
  if (epsg === 4326) return "EPSG:4326";
  if (epsg === 3857 || epsg === 102100) return "EPSG:3857";
  if (epsg >= 32601 && epsg <= 32660) return `+proj=utm +zone=${epsg - 32600} +datum=WGS84 +units=m +no_defs`;
  if (epsg >= 32701 && epsg <= 32760) return `+proj=utm +zone=${epsg - 32700} +south +datum=WGS84 +units=m +no_defs`;
  if (epsg === 4269) return "EPSG:4269";
  return null;
}
const tiffs = new Map();
async function openTiff(rec) {
  if (tiffs.has(rec.id)) return tiffs.get(rec.id);
  const GeoTIFF = await import("geotiff");
  const blob = await packBlob(rec.blobKey);
  const tiff = await GeoTIFF.fromBlob(blob);
  const image = await tiff.getImage();
  const p = await proj4();
  const def = epsgDef(rec.epsg);
  const t = { tiff, image, fwd: (lon, lat) => (rec.epsg === 4326 ? [lon, lat] : p("EPSG:4326", def, [lon, lat])) };
  tiffs.set(rec.id, t);
  return t;
}
export async function importGeoTiff(file) {
  const GeoTIFF = await import("geotiff");
  const tiff = await GeoTIFF.fromBlob(file);
  const image = await tiff.getImage();
  const keys = image.getGeoKeys() || {};
  const epsg = keys.ProjectedCSTypeGeoKey || keys.GeographicTypeGeoKey || 0;
  const def = epsgDef(epsg);
  if (!def) throw new Error(`GeoTIFF ka coordinate system (EPSG ${epsg || "?"}) supported nahi. ArcGIS Pro se WGS 1984 (4326), Web Mercator ya UTM mein export karein.`);
  const bbox = image.getBoundingBox();
  const p = await proj4();
  const inv = (x, y) => (epsg === 4326 ? [x, y] : p(def, "EPSG:4326", [x, y]));
  const corners = [inv(bbox[0], bbox[1]), inv(bbox[2], bbox[3]), inv(bbox[0], bbox[3]), inv(bbox[2], bbox[1])];
  const extent = { xmin: Math.min(...corners.map((c) => c[0])), ymin: Math.min(...corners.map((c) => c[1])), xmax: Math.max(...corners.map((c) => c[0])), ymax: Math.max(...corners.map((c) => c[1])) };
  const spp = image.getSamplesPerPixel();
  const fmt = image.getSampleFormat?.() ?? 1;
  const bps = image.getBitsPerSample?.() ?? 8;
  const isDEM = spp === 1 && (fmt === 3 || bps >= 16);
  const nodata = image.getGDALNoData();
  let stats = null;
  if (isDEM) {
    const n = await tiff.getImageCount();
    const small = await tiff.getImage(n - 1);
    const w = small.getWidth(), h = small.getHeight();
    const sc = Math.min(1, 512 / Math.max(w, h));
    const r = await small.readRasters({ width: Math.max(1, Math.round(w * sc)), height: Math.max(1, Math.round(h * sc)), samples: [0] });
    let mn = Infinity, mx = -Infinity;
    for (const v of r[0]) { if (v === nodata || !isFinite(v) || v < -1e4) continue; if (v < mn) mn = v; if (v > mx) mx = v; }
    stats = { min: mn, max: mx };
  }
  const overviews = (await tiff.getImageCount()) - 1;
  const id = `pack-${uid().slice(0, 8)}`;
  const blobKey = `${id}|file`;
  await db.put("blobs", file, blobKey);
  const rec = {
    id, kind: "geotiff", name: file.name.replace(/\.tiff?$/i, ""), blobKey, epsg, bbox, extent, spp, isDEM, nodata, stats, overviews,
    width: image.getWidth(), height: image.getHeight(), res: image.getResolution(), origin: image.getOrigin(),
    minZ: 0, maxZ: 24, size: file.size, created: Date.now(), visible: true, opacity: isDEM ? 0.7 : 1,
  };
  await db.put("tilepacks", rec);
  requestPersist();
  return rec;
}
function demColor(v, mn, mx) {
  const t = Math.max(0, Math.min(1, (v - mn) / Math.max(1e-6, mx - mn)));
  const stops = [[0, [56, 120, 60]], [0.3, [170, 190, 110]], [0.55, [215, 190, 130]], [0.8, [160, 110, 70]], [1, [245, 245, 245]]];
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, c0] = stops[i - 1], [t1, c1] = stops[i];
      const k = (t - t0) / (t1 - t0);
      return c0.map((c, j) => Math.round(c + (c1[j] - c) * k));
    }
  }
  return stops[stops.length - 1][1];
}
function tileLonLat(z, row, col) {
  const n = 2 ** z;
  const lon = (c) => (c / n) * 360 - 180;
  const lat = (r) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * r) / n))) * 180) / Math.PI;
  return { w: lon(col), e: lon(col + 1), n: lat(row), s: lat(row + 1) };
}
async function tiffTile(rec, z, row, col, ctx) {
  const t = await openTiff(rec);
  const b = tileLonLat(z, row, col);
  const ex = rec.extent;
  if (b.e < ex.xmin || b.w > ex.xmax || b.n < ex.ymin || b.s > ex.ymax) return false;
  const cs = [t.fwd(b.w, b.n), t.fwd(b.e, b.n), t.fwd(b.w, b.s), t.fwd(b.e, b.s)];
  const tb = [Math.min(...cs.map((c) => c[0])), Math.min(...cs.map((c) => c[1])), Math.max(...cs.map((c) => c[0])), Math.max(...cs.map((c) => c[1]))];
  const rb = rec.bbox;
  const ib = [Math.max(tb[0], rb[0]), Math.max(tb[1], rb[1]), Math.min(tb[2], rb[2]), Math.min(tb[3], rb[3])];
  if (ib[2] <= ib[0] || ib[3] <= ib[1]) return false;
  const fx = (x) => ((x - tb[0]) / (tb[2] - tb[0])) * 256;
  const fy = (y) => ((tb[3] - y) / (tb[3] - tb[1])) * 256;
  const px0 = Math.floor(fx(ib[0])), px1 = Math.ceil(fx(ib[2])), py0 = Math.floor(fy(ib[3])), py1 = Math.ceil(fy(ib[1]));
  const w = Math.max(1, Math.min(256, px1 - px0)), h = Math.max(1, Math.min(256, py1 - py0));
  const samples = rec.isDEM ? [0] : rec.spp >= 3 ? [0, 1, 2] : [0];
  const data = await t.tiff.readRasters({ bbox: ib, width: w, height: h, samples, resampleMethod: rec.isDEM ? "bilinear" : "nearest", fillValue: rec.nodata ?? 0 });
  const img = ctx.createImageData(w, h);
  const o = img.data;
  const nd = rec.nodata;
  for (let i = 0; i < w * h; i++) {
    if (rec.isDEM) {
      const v = data[0][i];
      if (v === nd || !isFinite(v) || v < -1e4) { o[i * 4 + 3] = 0; continue; }
      const c = demColor(v, rec.stats?.min ?? 0, rec.stats?.max ?? 1000);
      o[i * 4] = c[0]; o[i * 4 + 1] = c[1]; o[i * 4 + 2] = c[2]; o[i * 4 + 3] = 255;
    } else if (samples.length === 3) {
      const r = data[0][i], g = data[1][i], bl = data[2][i];
      if (nd != null && r === nd && g === nd && bl === nd) { o[i * 4 + 3] = 0; continue; }
      o[i * 4] = r; o[i * 4 + 1] = g; o[i * 4 + 2] = bl; o[i * 4 + 3] = 255;
    } else {
      const v = data[0][i];
      if (v === nd) { o[i * 4 + 3] = 0; continue; }
      o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = v; o[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, px0, py0);
  return true;
}
export async function demAt(lon, lat) {
  for (const p of S.packs) {
    const rec = p.rec;
    if (rec.kind !== "geotiff" || !rec.isDEM) continue;
    const ex = rec.extent;
    if (lon < ex.xmin || lon > ex.xmax || lat < ex.ymin || lat > ex.ymax) continue;
    try {
      const t = await openTiff(rec);
      const [x, y] = t.fwd(lon, lat);
      const [ox, oy] = rec.origin, [rx, ry] = rec.res;
      const px = Math.floor((x - ox) / rx), py = Math.floor((y - oy) / ry);
      if (px < 0 || py < 0 || px >= rec.width || py >= rec.height) continue;
      const r = await t.image.readRasters({ window: [px, py, px + 1, py + 1], samples: [0] });
      const v = r[0][0];
      if (v === rec.nodata || !isFinite(v) || v < -1e4) continue;
      return v;
    } catch (e) { console.warn("dem", e); }
  }
  return null;
}

S.debug = { ...(S.debug || {}), demAt };

// ---------------------------------------------------------------- layer
const OfflineTileLayer = BaseTileLayer.createSubclass({
  properties: { pack: null },
  async fetchTile(level, row, col, options) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const rec = this.pack;
    if (options?.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    try {
      if (rec.kind === "geotiff") { await tiffTile(rec, level, row, col, ctx); return canvas; }
      let z = level, r = row, c = col, dz = 0;
      if (level > rec.maxZ) { dz = level - rec.maxZ; z = rec.maxZ; r = row >> dz; c = col >> dz; }
      if (level < rec.minZ) return canvas;
      const blob = rec.kind === "mbtiles" ? await mbTile(rec, z, r, c) : await compactTile(rec, z, r, c);
      if (!blob) return canvas;
      const bmp = await createImageBitmap(blob);
      if (dz) {
        const size = 256 >> dz, sx = (col - (c << dz)) * size, sy = (row - (r << dz)) * size;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(bmp, sx, sy, Math.max(1, size), Math.max(1, size), 0, 0, 256, 256);
      } else ctx.drawImage(bmp, 0, 0, 256, 256);
      bmp.close?.();
    } catch (e) {
      if (e?.name === "AbortError") throw e;
      console.warn("tile", e);
    }
    return canvas;
  },
});

export function addPackLayer(rec) {
  const layer = new OfflineTileLayer({ id: rec.id, title: rec.name, pack: rec, visible: rec.visible !== false, opacity: rec.opacity ?? 1 });
  if (rec.extent) layer.fullExtent = webMercatorUtils.geographicToWebMercator(new Extent({ ...rec.extent, spatialReference: WGS84 }));
  S.packs.push({ rec, layer });
  S.map.add(layer);
  orderLayers();
  return layer;
}
export async function loadPacks() {
  for (const rec of await db.all("tilepacks")) {
    try { addPackLayer(rec); } catch (e) { console.warn("pack", e); }
  }
}
export async function savePack(rec) {
  await db.put("tilepacks", rec);
}
export async function removePack(p) {
  S.map.remove(p.layer);
  S.packs = S.packs.filter((x) => x !== p);
  const keys = (await db.keys("blobs")).filter((k) => String(k).startsWith(`${p.rec.id}|`));
  for (const k of keys) await db.del("blobs", k);
  [...blobCache.keys()].filter((k) => k.startsWith(`${p.rec.id}|`)).forEach((k) => blobCache.delete(k));
  mbDbs.get(p.rec.id)?.close?.();
  mbDbs.delete(p.rec.id);
  tiffs.delete(p.rec.id);
  await db.del("tilepacks", p.rec.id);
}
export function zoomToPack(p) {
  if (p.rec.extent) zoomTo(toView(new Extent({ ...p.rec.extent, spatialReference: WGS84 })));
}
export function packInfo(rec) {
  if (rec.kind === "geotiff") return `${rec.isDEM ? "DEM" : "GeoTIFF"} • ${rec.width}×${rec.height}px • EPSG ${rec.epsg}${rec.overviews ? ` • ${rec.overviews} overviews` : " • overviews nahi"} • ${fmtBytes(rec.size)}`;
  return `${rec.kind === "mbtiles" ? "MBTiles" : rec.version === 2 ? "TPKX" : "TPK"} • zoom ${rec.minZ}–${rec.maxZ} • ${fmtBytes(rec.size)}`;
}

// ---------------------------------------------------------------- download via exportTiles
function tileRange(ext3857, z) {
  const n = 2 ** z, size = (2 * ORIGIN) / n;
  return {
    c0: Math.max(0, Math.floor((ext3857.xmin + ORIGIN) / size)), c1: Math.min(n - 1, Math.floor((ext3857.xmax + ORIGIN) / size)),
    r0: Math.max(0, Math.floor((ORIGIN - ext3857.ymax) / size)), r1: Math.min(n - 1, Math.floor((ORIGIN - ext3857.ymin) / size)),
  };
}
function countTiles(ext3857, z0, z1) {
  let n = 0;
  for (let z = z0; z <= z1; z++) { const r = tileRange(ext3857, z); n += (r.c1 - r.c0 + 1) * (r.r1 - r.r0 + 1); }
  return n;
}
let dlArea = null;
export function setDownloadArea(ext3857) { dlArea = ext3857; }

export function openImageryDownload(onBack = null) {
  const st = S.settings;
  const view = S.view;
  const area = dlArea || (view.extent.spatialReference.isWebMercator ? view.extent : webMercatorUtils.geographicToWebMercator(view.extent));
  const g = toGeo(area);
  const wkm = (g.xmax - g.xmin) * 111.32 * Math.cos(((g.ymin + g.ymax) / 2) * Math.PI / 180);
  const hkm = (g.ymax - g.ymin) * 110.57;
  const zNow = Math.round(S.mapView.zoom || 14);
  showSheet({
    title: "Offline imagery download",
    tall: true,
    onBack,
    html: `
      <div class="note">Imagery aap ke ArcGIS account se <b>exportTiles</b> ke zariye tile package ban kar phone mein save hoti hai, phir bina network ke chalti hai. Esri <b>World Imagery (for Export)</b> ke liye ArcGIS Online <b>organizational account</b> chahiye (credits nahi lagte). Apni ArcGIS Enterprise tiled service bhi de sakte hain jis par "Allow clients to export cache tiles" on ho.</div>
      <div class="note" style="margin-top:8px">${authStatusHtml()} <button class="btn sm" id="dlSign">Sign in</button></div>
      <div class="stack" style="margin-top:10px">
        <label class="field">Service URL<input type="url" id="dlUrl" value="${esc(st.exportUrl)}" autocapitalize="off" autocorrect="off" /></label>
        <label class="field">Naam<input type="text" id="dlName" value="Imagery ${new Date().toLocaleDateString("en-GB")}" /></label>
        <div class="note">Area: <b>${wkm.toFixed(1)} × ${hkm.toFixed(1)} km</b> (${dlArea ? "draw kiya hua rectangle" : "abhi ka map view"})</div>
        <div class="grid2"><button class="btn" id="dlRect">Rectangle draw karein</button><button class="btn" id="dlView">Map view use karein</button></div>
        <div class="grid2">
          <label class="field">Min zoom<input type="number" id="dlZ0" min="0" max="22" value="${Math.max(8, zNow - 4)}" /></label>
          <label class="field">Max zoom (detail)<input type="number" id="dlZ1" min="0" max="23" value="${Math.min(18, Math.max(zNow, 16))}" /></label>
        </div>
        <div class="note" id="dlEst">—</div>
        <button class="btn primary" id="dlGo">Download shuru karein</button>
        <div id="dlStatus" class="muted"></div>
      </div>
      <div class="sec">Ya ArcGIS Pro se (sab se reliable)</div>
      <div class="muted">ArcGIS Pro: <b>Create Map Tile Package</b> → format <b>TPKX</b>, tiling scheme "ArcGIS Online / Bing Maps / Google Maps", area of interest aur level of detail chunein. File iPhone par (AirDrop / Files / WhatsApp) bhej kar GeoField mein <b>+ Add data</b> se kholein. GeoTIFF (WGS84, overviews ke saath) bhi chalti hai.</div>`,
    bind: () => {
      const est = () => {
        const z0 = +$("#dlZ0").value, z1 = +$("#dlZ1").value;
        if (!(z1 >= z0)) { $("#dlEst").textContent = "Max zoom ≥ Min zoom hona chahiye"; return 0; }
        const n = countTiles(area, z0, z1);
        const mb = (n * 22) / 1024;
        const zres = (R0 / 2 ** z1) * Math.cos(((g.ymin + g.ymax) / 2) * Math.PI / 180);
        $("#dlEst").innerHTML = `Taqreeban <b>${n.toLocaleString("en")}</b> tiles, ~<b>${mb < 1024 ? `${mb.toFixed(0)} MB` : `${(mb / 1024).toFixed(1)} GB`}</b> • zoom ${z1} par ~${zres.toFixed(2)} m/pixel${n > 150000 ? `<br><b style="color:#b42318">150,000 tiles se zyada: area chhota karein ya max zoom kam karein.</b>` : ""}`;
        return n;
      };
      $("#dlZ0").oninput = est; $("#dlZ1").oninput = est; est();
      $("#dlSign").onclick = () => openSignIn(() => openImageryDownload(onBack), () => openImageryDownload(onBack));
      $("#dlView").onclick = () => { dlArea = null; openImageryDownload(onBack); };
      $("#dlRect").onclick = async () => {
        const { drawRectangle } = await import("./layers.js");
        drawRectangle((ext) => { dlArea = ext; openImageryDownload(onBack); });
      };
      $("#dlGo").onclick = async () => {
        const n = est();
        if (!n || n > 150000) return;
        st.exportUrl = $("#dlUrl").value.trim().replace(/\/$/, "");
        const { saveSettings } = await import("./state.js");
        await saveSettings();
        const btn = $("#dlGo");
        btn.disabled = true;
        const status = (t) => { const e = $("#dlStatus"); if (e) e.textContent = t; toast(t, false, 8000); };
        try {
          const rec = await exportTilesJob(st.exportUrl, area, +$("#dlZ0").value, +$("#dlZ1").value, $("#dlName").value.trim() || "Imagery", status);
          const layer = addPackLayer(rec);
          dlArea = null;
          toast(`Offline imagery tayyar: ${rec.name} ✓`, false, 5000);
          zoomToPack({ rec, layer });
          const { openToc } = await import("./layers.js");
          openToc();
        } catch (e) {
          console.error(e);
          status(`Error: ${e.message}`);
          btn.disabled = false;
        }
      };
    },
  });
}

async function jsonGet(url, params) {
  const u = new URL(url);
  Object.entries(params).forEach(([k, v]) => v != null && u.searchParams.set(k, v));
  const r = await fetch(u.href);
  const j = await r.json();
  if (j.error) throw new Error(j.error.message || JSON.stringify(j.error));
  return j;
}
async function exportTilesJob(url, ext3857, z0, z1, name, status) {
  if (!navigator.onLine) throw new Error("Download ke liye internet chahiye");
  const token = tokenFor(url);
  const info = await jsonGet(url, { f: "json", token });
  if (!info.exportTilesAllowed && !/tiledbasemaps/i.test(url)) throw new Error("Is service par exportTiles allowed nahi");
  const lodLevels = (info.tileInfo?.lods || []).filter((l) => { const z = zFromResolution(l.resolution); return z >= z0 && z <= z1; }).map((l) => l.level);
  if (!lodLevels.length) throw new Error("Service mein ye zoom levels nahi");
  status("Server par tile package ban raha hai…");
  const job = await jsonGet(`${url}/exportTiles`, {
    f: "json", token, tilePackage: "true", exportBy: "LevelID", levels: lodLevels.join(","),
    exportExtent: JSON.stringify({ xmin: ext3857.xmin, ymin: ext3857.ymin, xmax: ext3857.xmax, ymax: ext3857.ymax, spatialReference: { wkid: 102100 } }),
    optimizeTilesForSize: "true", compressionQuality: "75",
  });
  const jobId = job.jobId;
  if (!jobId) throw new Error("Job start nahi hua");
  let js;
  for (let i = 0; i < 720; i++) {
    await new Promise((r) => setTimeout(r, 4000));
    js = await jsonGet(`${url}/jobs/${jobId}`, { f: "json", token });
    const msg = js.messages?.length ? js.messages[js.messages.length - 1].description : js.jobStatus;
    status(`Server: ${String(msg).slice(0, 90)}`);
    if (js.jobStatus === "esriJobSucceeded") break;
    if (/Failed|Cancelled|TimedOut/.test(js.jobStatus)) throw new Error(`Job fail: ${msg}`);
  }
  if (js?.jobStatus !== "esriJobSucceeded") throw new Error("Job ka time khatam");
  const res = await jsonGet(`${url}/jobs/${jobId}/results/out_service_url`, { f: "json", token });
  let fileUrl = res.value?.url || res.value;
  if (!/\.tpkx?(\?|$)/i.test(fileUrl)) {
    try {
      const list = await jsonGet(fileUrl, { f: "json", token });
      const f = (list.files || []).find((x) => /\.tpkx?$/i.test(x.name || x.url || x));
      fileUrl = f ? (f.url || `${fileUrl}/${f.name || f}`) : `${fileUrl}/Layers.tpk`;
    } catch (e) { fileUrl = `${fileUrl}/Layers.tpk`; }
  }
  status("Package download ho raha hai…");
  const blob = await downloadWithProgress(fileUrl, token, status);
  status("Phone mein save ho raha hai…");
  const file = new File([blob], `${name}.${/\.tpkx/i.test(fileUrl) ? "tpkx" : "tpk"}`);
  const rec = await importTilePackage(file, name);
  rec.source = url;
  await savePack(rec);
  return rec;
}
async function downloadWithProgress(url, token, status) {
  const u = new URL(url);
  if (token && !u.searchParams.has("token")) u.searchParams.set("token", token);
  const r = await fetch(u.href);
  if (!r.ok) throw new Error(`Download fail (HTTP ${r.status})`);
  const total = +r.headers.get("content-length") || 0;
  const reader = r.body.getReader();
  const parts = [];
  let got = 0, last = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    if (Date.now() - last > 700) { last = Date.now(); status(`Download: ${fmtBytes(got)}${total ? ` / ${fmtBytes(total)} (${Math.round((got / total) * 100)}%)` : ""}`); }
  }
  return new Blob(parts);
}
