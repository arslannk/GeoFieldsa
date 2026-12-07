// Layer / feature metadata (source, format, coordinate system, extent, fields, counts).
import { S } from "./state.js";
import { esc, fmtDate } from "./util.js";
import { crsName, getCrs } from "./crs.js";
import { db } from "./db.js";

const row = (k, v) => (v === undefined || v === null || v === "" ? "" : `<dt>${esc(k)}</dt><dd>${v}</dd>`);
const extentText = (e) => (e ? `${e.ymin.toFixed(5)}, ${e.xmin.toFixed(5)} → ${e.ymax.toFixed(5)}, ${e.xmax.toFixed(5)}` : "");
async function extentOf(layer) {
  try {
    const r = await layer.queryExtent();
    if (!r.count) return null;
    const { toGeo } = await import("./state.js");
    return toGeo(r.extent);
  } catch (e) { return null; }
}

export async function fcMetadataHtml(fc) {
  const L = S.fcLayers.get(fc.id);
  const n = await db.countByIndex("features", "fcId", fc.id);
  const ext = L ? await extentOf(L) : null;
  const src = fc.source || { kind: "app" };
  return `<dl class="kv meta">
    ${row("Layer", esc(fc.name))}
    ${row("Type", `Feature class (${fc.geometryType})`)}
    ${row("Coordinate system", esc(crsName(fc.crs || 4326)))}
    ${row("Storage", "WGS 1984 (EPSG:4326) phone par, output/coordinates upar wale system mein")}
    ${row("Source", src.kind === "import" ? `Imported: ${esc(src.file || "file")} (${esc(src.format || "")})` : "GeoField mein banaya")}
    ${src.crs ? row("Source CRS", esc(`${src.crs.name || ""}${src.crs.code ? ` (EPSG:${src.crs.code})` : ""}`)) : ""}
    ${row("Features", n)}
    ${row("Fields", `${fc.fields.length}: ${fc.fields.map((f) => esc(f.alias || f.name)).join(", ")}`)}
    ${row("Extent", extentText(ext))}
    ${row("Created", fmtDate(fc.created))}
  </dl>`;
}

export async function layerMetadataHtml(layer) {
  if (!layer) return "";
  const off = S.offline.find((o) => o.layer === layer);
  const ext = S.ext.find((e) => e.layer === layer || e.layer?.allLayers?.includes?.(layer));
  const sr = layer.spatialReference;
  const srText = sr ? (getCrs(sr.latestWkid || sr.wkid) ? crsName(sr.latestWkid || sr.wkid) : sr.wkid ? `EPSG:${sr.latestWkid || sr.wkid}` : sr.wkt ? "Custom (WKT)" : "") : "";
  let src = "";
  if (off) {
    const m = off.rec.source || {};
    src = off.rec.kind === "geojson"
      ? `${row("Source", `Imported: ${esc(m.file || off.rec.title)}${m.format ? ` (${esc(m.format)})` : ""}`)}${m.crs ? row("Source CRS", esc(`${m.crs.name || ""}${m.crs.code ? ` (EPSG:${m.crs.code})` : ""}`)) : ""}${row("Display / storage", "WGS 1984 (EPSG:4326)")}`
      : `${row("Source", "ArcGIS service ki offline copy")}${row("Copied", fmtDate(off.rec.created))}`;
  } else if (ext) {
    src = `${row("Source", "ArcGIS service")}${row("URL", `<span style="word-break:break-all">${esc(layer.url ? `${layer.url}${layer.layerId != null ? `/${layer.layerId}` : ""}` : ext.cfg.url || ext.cfg.itemId || "")}</span>`)}${layer.portalItem?.id ? row("Portal item", esc(layer.portalItem.id)) : ""}${layer.capabilities?.operations ? row("Editing", layer.capabilities.operations.supportsAdd ? "Haan" : "Nahi") : ""}${layer.copyright ? row("Copyright", esc(layer.copyright)) : ""}`;
  } else if (layer === S.tracksLayer) src = row("Source", "GeoField GPS tracks");
  else if (layer === S.bookmarksLayer) src = row("Source", "GeoField bookmarks");
  let count = null;
  try { count = await layer.queryFeatureCount(); } catch (e) { /* */ }
  const e = await extentOf(layer);
  return `<dl class="kv meta">
    ${row("Layer", esc(layer.title || ""))}
    ${row("Type", esc(`${layer.type || ""}${layer.geometryType ? ` (${layer.geometryType})` : ""}`))}
    ${src}
    ${row("Coordinate system", esc(srText))}
    ${row("Features", count)}
    ${row("Fields", layer.fields ? layer.fields.filter((f) => !f.name.startsWith("__")).length : "")}
    ${row("Extent", extentText(e))}
  </dl>`;
}
