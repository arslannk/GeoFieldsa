// Minimal ESRI Shapefile writer (Point / PolyLine / Polygon) with .prj in the feature class CRS and UTF-8 DBF.
import { fromWgs84, prjWkt } from "./crs.js";

const SHP_TYPE = { point: 1, polyline: 3, polygon: 5 };

function parts(rec) {
  const g = rec.geometry;
  if (g.x !== undefined) return [[[g.x, g.y]]];
  return (g.paths || g.rings || []).map((p) => p.map((c) => [c[0], c[1]]));
}
function dbfFieldsFor(fc) {
  const used = new Set();
  const short = (n) => {
    let b = n.replace(/[^A-Za-z0-9_]/g, "_").slice(0, 10) || "F";
    let s = b, i = 1;
    while (used.has(s.toUpperCase())) { const suf = String(i++); s = b.slice(0, 10 - suf.length) + suf; }
    used.add(s.toUpperCase());
    return s;
  };
  const out = [{ src: "__uid", name: short("UID"), type: "C", len: 36, dec: 0 }];
  for (const f of fc.fields) {
    if (f.type === "number") out.push({ src: f.name, name: short(f.name), type: "N", len: 19, dec: 8 });
    else if (f.type === "integer") out.push({ src: f.name, name: short(f.name), type: "N", len: 12, dec: 0 });
    else if (f.type === "date") out.push({ src: f.name, name: short(f.name), type: "D", len: 8, dec: 0 });
    else out.push({ src: f.name, name: short(f.name), type: "C", len: 254, dec: 0 });
  }
  if (fc.geometryType !== "point") out.push({ src: "__len", name: short(fc.geometryType === "polygon" ? "PERIM_M" : "LENGTH_M"), type: "N", len: 19, dec: 3 });
  if (fc.geometryType === "polygon") out.push({ src: "__area", name: short("AREA_M2"), type: "N", len: 19, dec: 3 });
  out.push({ src: "__created", name: short("CREATED"), type: "C", len: 25, dec: 0 });
  return out;
}
const enc = new TextEncoder();
function fit(str, len) {
  const b = enc.encode(str);
  if (b.length <= len) { const o = new Uint8Array(len).fill(0x20); o.set(b); return o; }
  let cut = len;
  while (cut > 0 && (b[cut] & 0xc0) === 0x80) cut--; // do not split a UTF-8 character
  const o = new Uint8Array(len).fill(0x20); o.set(b.subarray(0, cut)); return o;
}

export function writeShapefile(fc, recs) {
  const code = fc.crs || 4326;
  const type = SHP_TYPE[fc.geometryType];
  const geoms = recs.map((r) => parts(r).map((p) => p.map(([lon, lat]) => fromWgs84(code, lon, lat))));
  // ---- .shp / .shx
  const recBodies = geoms.map((ps) => {
    if (type === 1) { const b = new DataView(new ArrayBuffer(20)); b.setInt32(0, 1, true); b.setFloat64(4, ps[0][0][0], true); b.setFloat64(12, ps[0][0][1], true); return b.buffer; }
    const pts = ps.flat();
    const len = 44 + 4 * ps.length + 16 * pts.length;
    const b = new DataView(new ArrayBuffer(len));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    b.setInt32(0, type, true);
    b.setFloat64(4, Math.min(...xs), true); b.setFloat64(12, Math.min(...ys), true); b.setFloat64(20, Math.max(...xs), true); b.setFloat64(28, Math.max(...ys), true);
    b.setInt32(36, ps.length, true); b.setInt32(40, pts.length, true);
    let off = 44, start = 0;
    ps.forEach((p) => { b.setInt32(off, start, true); off += 4; start += p.length; });
    pts.forEach(([x, y]) => { b.setFloat64(off, x, true); b.setFloat64(off + 8, y, true); off += 16; });
    return b.buffer;
  });
  const all = geoms.flat(2);
  const bbox = all.length ? [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1]))] : [0, 0, 0, 0];
  const shpLen = 100 + recBodies.reduce((s, b) => s + 8 + b.byteLength, 0);
  const shp = new DataView(new ArrayBuffer(shpLen)), shx = new DataView(new ArrayBuffer(100 + 8 * recBodies.length));
  const header = (dv, lenBytes) => {
    dv.setInt32(0, 9994, false); dv.setInt32(24, lenBytes / 2, false); dv.setInt32(28, 1000, true); dv.setInt32(32, type, true);
    bbox.forEach((v, i) => dv.setFloat64(36 + i * 8, v, true));
  };
  header(shp, shpLen); header(shx, 100 + 8 * recBodies.length);
  let off = 100;
  recBodies.forEach((b, i) => {
    shx.setInt32(100 + i * 8, off / 2, false); shx.setInt32(104 + i * 8, b.byteLength / 2, false);
    shp.setInt32(off, i + 1, false); shp.setInt32(off + 4, b.byteLength / 2, false);
    new Uint8Array(shp.buffer, off + 8, b.byteLength).set(new Uint8Array(b));
    off += 8 + b.byteLength;
  });
  // ---- .dbf (dBase III, UTF-8 text)
  const fields = dbfFieldsFor(fc);
  const recLen = 1 + fields.reduce((s, f) => s + f.len, 0);
  const hdrLen = 32 + 32 * fields.length + 1;
  const dbf = new Uint8Array(hdrLen + recLen * recs.length + 1);
  const dv = new DataView(dbf.buffer);
  const now = new Date();
  dbf[0] = 0x03; dbf[1] = now.getFullYear() - 1900; dbf[2] = now.getMonth() + 1; dbf[3] = now.getDate();
  dv.setUint32(4, recs.length, true); dv.setUint16(8, hdrLen, true); dv.setUint16(10, recLen, true); dbf[29] = 0x00;
  fields.forEach((f, i) => {
    const o = 32 + i * 32;
    dbf.set(enc.encode(f.name).subarray(0, 10), o);
    dbf[o + 11] = f.type.charCodeAt(0); dbf[o + 16] = f.len; dbf[o + 17] = f.dec;
  });
  dbf[hdrLen - 1] = 0x0d;
  recs.forEach((r, ri) => {
    let o = hdrLen + ri * recLen;
    dbf[o++] = 0x20;
    for (const f of fields) {
      let v;
      if (f.src === "__uid") v = r.uid;
      else if (f.src === "__len") v = r.length_m;
      else if (f.src === "__area") v = r.area_m2;
      else if (f.src === "__created") v = new Date(r.created_at).toISOString();
      else v = r.attrs?.[f.src];
      let bytes;
      if (v === null || v === undefined || v === "") bytes = new Uint8Array(f.len).fill(0x20);
      else if (f.type === "N") { const s = (+v).toFixed(f.dec); bytes = fit(s.length > f.len ? s.slice(0, f.len) : s.padStart(f.len, " "), f.len); }
      else if (f.type === "D") { const d = new Date(v); bytes = isNaN(d) ? new Uint8Array(8).fill(0x20) : fit(`${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`, 8); }
      else bytes = fit(String(v), f.len);
      dbf.set(bytes, o);
      o += f.len;
    }
  });
  dbf[dbf.length - 1] = 0x1a;
  return { shp: shp.buffer, shx: shx.buffer, dbf: dbf.buffer, prj: prjWkt(code), cpg: "UTF-8", fieldMap: fields.map((f) => `${f.name} = ${f.src}`) };
}
