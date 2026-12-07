// More panel: export, settings, account, storage, app offline download.
import JSZip from "jszip";
import { db } from "./db.js";
import { S, APP_VERSION, DEFAULT_SETTINGS, showSheet, saveSettings, stamp } from "./state.js";
import { $, esc, toast, confirmDialog, fmtBytes, safeName, shareOrDownload } from "./util.js";
import { sortedFcs, displayValue } from "./fclasses.js";
import { openDataList } from "./features.js";
import { trackPolyline } from "./gps.js";
import { trackToGpx, trackToKml } from "./share.js";
import { authStatusHtml, openSignIn } from "./auth.js";
import { writeShapefile } from "./shpwrite.js";
import { crsName } from "./crs.js";

function addShapefile(zip, folder, fc, recs) {
  const w = writeShapefile(fc, recs);
  const b = `${folder}${safeName(fc.name).replace(/\s+/g, "_")}`;
  zip.file(`${b}.shp`, w.shp); zip.file(`${b}.shx`, w.shx); zip.file(`${b}.dbf`, w.dbf); zip.file(`${b}.cpg`, w.cpg);
  if (w.prj) zip.file(`${b}.prj`, w.prj);
  zip.file(`${b}_fields.txt`, `Coordinate system: ${crsName(fc.crs || 4326)}\nDBF field names (10 chars) = GeoField fields:\n${w.fieldMap.join("\n")}\n`);
}
export async function exportFcShapefile(fc) {
  const recs = await db.byIndex("features", "fcId", fc.id);
  if (!recs.length) return toast("Is class mein koi feature nahi", true);
  const zip = new JSZip();
  addShapefile(zip, "", fc, recs);
  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
  shareOrDownload(blob, `${safeName(fc.name)}_shp_${stamp()}.zip`);
  toast(`Shapefile: ${crsName(fc.crs || 4326)}`, false, 4000);
}

// Esri JSON / geometry object (WGS84) → GeoJSON geometry (RFC 7946 ring order)
export function geojsonFromGraphic(g) {
  if (!g) return null;
  const j = g.toJSON ? g.toJSON() : g;
  if (j.x !== undefined) return { type: "Point", coordinates: [j.x, j.y] };
  if (j.points) return { type: "MultiPoint", coordinates: j.points.map((p) => [p[0], p[1]]) };
  if (j.paths) return j.paths.length === 1 ? { type: "LineString", coordinates: j.paths[0].map((p) => [p[0], p[1]]) } : { type: "MultiLineString", coordinates: j.paths.map((l) => l.map((p) => [p[0], p[1]])) };
  if (j.rings) {
    const signed = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + (q[0] - p[0]) * (q[1] + p[1]); }, 0);
    const inside = (pt, ring) => { let c = false; for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) { const [xi, yi] = ring[i], [xk, yk] = ring[k]; if ((yi > pt[1]) !== (yk > pt[1]) && pt[0] < ((xk - xi) * (pt[1] - yi)) / (yk - yi) + xi) c = !c; } return c; };
    const outers = [], holes = [];
    j.rings.forEach((r) => (signed(r) > 0 ? outers : holes).push(r.map((p) => [p[0], p[1]])));
    if (!outers.length) outers.push(...holes.splice(0));
    const polys = outers.map((o) => [[...o].reverse()]);
    holes.forEach((h) => (polys.find((p) => inside(h[0], p[0])) || polys[0]).push([...h].reverse()));
    return polys.length === 1 ? { type: "Polygon", coordinates: polys[0] } : { type: "MultiPolygon", coordinates: polys };
  }
  return null;
}
function fcToGeoJSON(fc, recs, attsBy = {}, folderOf = null) {
  return {
    type: "FeatureCollection",
    name: fc.name,
    features: recs.map((r) => {
      const props = { uid: r.uid };
      fc.fields.forEach((f) => {
        const v = r.attrs?.[f.name];
        props[f.alias || f.name] = f.type === "date" && v ? new Date(v).toISOString() : v ?? null;
      });
      Object.assign(props, {
        created_at: new Date(r.created_at).toISOString(), updated_at: new Date(r.updated_at).toISOString(),
        length_m: r.length_m != null ? +r.length_m.toFixed(3) : null, area_m2: r.area_m2 != null ? +r.area_m2.toFixed(3) : null,
        gps_accuracy_m: r.gps_accuracy ?? null,
      });
      if (folderOf) props.attachments = (attsBy[r.uid] || []).map((a) => `attachments/${folderOf(fc, r)}/${a.name}`);
      return { type: "Feature", id: r.uid, geometry: geojsonFromGraphic(r.geometry), properties: props };
    }),
  };
}
export async function exportFcGeoJSON(fc) {
  const recs = await db.byIndex("features", "fcId", fc.id);
  shareOrDownload(new Blob([JSON.stringify(fcToGeoJSON(fc, recs), null, 1)], { type: "application/geo+json" }), `${safeName(fc.name)}_${stamp()}.geojson`);
}
function fcToKml(fc, recs) {
  const coords = (cs) => cs.map((c) => `${c[0]},${c[1]}`).join(" ");
  const geomKml = (g) => {
    if (!g) return "";
    if (g.type === "Point") return `<Point><coordinates>${g.coordinates[0]},${g.coordinates[1]}</coordinates></Point>`;
    if (g.type === "LineString") return `<LineString><tessellate>1</tessellate><coordinates>${coords(g.coordinates)}</coordinates></LineString>`;
    if (g.type === "MultiLineString") return `<MultiGeometry>${g.coordinates.map((l) => `<LineString><coordinates>${coords(l)}</coordinates></LineString>`).join("")}</MultiGeometry>`;
    const poly = (p) => `<Polygon><outerBoundaryIs><LinearRing><coordinates>${coords(p[0])}</coordinates></LinearRing></outerBoundaryIs>${p.slice(1).map((h) => `<innerBoundaryIs><LinearRing><coordinates>${coords(h)}</coordinates></LinearRing></innerBoundaryIs>`).join("")}</Polygon>`;
    if (g.type === "Polygon") return poly(g.coordinates);
    if (g.type === "MultiPolygon") return `<MultiGeometry>${g.coordinates.map(poly).join("")}</MultiGeometry>`;
    return "";
  };
  const tf = fc.labelField || fc.fields.find((f) => f.type === "text")?.name;
  const pm = recs.map((r) => `<Placemark><name>${esc(tf ? r.attrs?.[tf] ?? "" : "")}</name><ExtendedData>${fc.fields.map((f) => `<Data name="${esc(f.alias || f.name)}"><value>${esc(displayValue(f, r.attrs?.[f.name]))}</value></Data>`).join("")}</ExtendedData>${geomKml(geojsonFromGraphic(r.geometry))}</Placemark>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${esc(fc.name)}</name>\n${pm}\n</Document></kml>`;
}
export async function exportZip(withMedia) {
  toast("Export tayyar ho raha hai…", false, 30000);
  const [features, tracks, atts] = await Promise.all([db.all("features"), db.all("tracks"), withMedia ? db.all("attachments") : Promise.resolve([])]);
  const attsBy = {};
  atts.forEach((a) => (attsBy[a.featureUid] ||= []).push(a));
  const folderOf = (fc, r) => `${safeName(fc.name)}/${r.uid.slice(0, 8)}`;
  const zip = new JSZip();
  const schema = [];
  for (const fc of sortedFcs()) {
    const recs = features.filter((f) => f.fcId === fc.id);
    schema.push({ name: fc.name, geometryType: fc.geometryType, crs: crsName(fc.crs || 4326), fields: fc.fields, count: recs.length });
    if (!recs.length) continue;
    zip.file(`${safeName(fc.name)}.geojson`, JSON.stringify(fcToGeoJSON(fc, recs, attsBy, withMedia ? folderOf : null), null, 1));
    zip.file(`kml/${safeName(fc.name)}.kml`, fcToKml(fc, recs));
    addShapefile(zip, "shapefile/", fc, recs);
    if (withMedia) recs.forEach((r) => (attsBy[r.uid] || []).filter((a) => a.blob).forEach((a) => zip.file(`attachments/${folderOf(fc, r)}/${a.name}`, a.blob)));
  }
  zip.file("schema.json", JSON.stringify(schema, null, 1));
  const done = tracks.filter((t) => t.status === "done");
  if (done.length) {
    zip.file("tracks.gpx", trackToGpx(done));
    zip.file("kml/tracks.kml", trackToKml(done));
    zip.file("tracks.geojson", JSON.stringify({
      type: "FeatureCollection",
      features: done.map((t) => ({ type: "Feature", id: t.uid, geometry: geojsonFromGraphic(trackPolyline(t.points)), properties: { name: t.name, started_at: new Date(t.started_at).toISOString(), ended_at: new Date(t.ended_at).toISOString(), distance_m: +t.distance_m.toFixed(2), duration_s: Math.round(t.duration_s), points: t.points.length } })),
    }, null, 1));
  }
  zip.file("README.txt", `GeoField export ${new Date().toISOString()}\nCoordinate system: WGS 1984 (EPSG:4326)\n<FeatureClass>.geojson: one file per feature class, WGS 84 (ArcGIS Pro: JSON To Features)\nshapefile/: one shapefile per feature class in its own coordinate system (.prj included)\nkml/: same data as KML (Google Earth / ArcGIS Pro: KML To Layer)\nschema.json: field definitions\ntracks.gpx / tracks.geojson: GPS tracks\nattachments/<class>/<feature>/: photos, videos, audio\n`);
  const blob = await zip.generateAsync({ type: "blob", compression: withMedia ? "STORE" : "DEFLATE" });
  await shareOrDownload(blob, `GeoField_export_${stamp()}.zip`);
  toast(`Export: ${fmtBytes(blob.size)}`);
}

export async function openMorePanel() {
  const [nFeat, tracks, atts] = await Promise.all([db.all("features").then((a) => a.length), db.all("tracks"), db.all("attachments").then((a) => a.length)]);
  let est = null;
  try { est = await navigator.storage?.estimate?.(); } catch (e) { /* */ }
  const persisted = await navigator.storage?.persisted?.().catch(() => false);
  showSheet({
    title: "More",
    panel: "more",
    tall: true,
    html: `
      <div class="stats">
        <div class="stat"><b>${nFeat}</b><small>Features</small></div>
        <div class="stat"><b>${tracks.filter((t) => t.status === "done").length}</b><small>Tracks</small></div>
        <div class="stat"><b>${atts}</b><small>Attachments</small></div>
      </div>
      <div class="stack" style="margin-top:12px">
        <button class="btn primary" id="mList">Mera data (list)</button>
        <button class="btn" id="mZip">Export ZIP (Shapefile + GeoJSON + KML + GPX + media)</button>
        <button class="btn" id="mZipLite">Export ZIP (bina media)</button>
        <button class="btn" id="mTeam">👥 Team sync (sab devices / team members)</button>
        <button class="btn" id="mSign">ArcGIS account</button>
        <button class="btn" id="mSettings">Settings</button>
        <button class="btn" id="mOffline">App offline ke liye download karein</button>
      </div>
      <div class="note" style="margin-top:10px">${authStatusHtml()}</div>
      <div class="sec">Storage</div>
      <div class="note">Use: ${fmtBytes(est?.usage)} / ${fmtBytes(est?.quota)} • ${persisted ? "Persistent storage ON" : "Persistent storage OFF: iOS khali jagah ke liye purana data saaf kar sakta hai; home screen app use karein aur export karte rahein."}</div>
      <div class="sec">About</div>
      <div class="muted">GeoField ${APP_VERSION} • ArcGIS Maps SDK for JavaScript 5.2 • Data WGS 1984 (WKID 4326) mein save hota hai.</div>`,
    bind: () => {
      $("#mList").onclick = () => openDataList("all", "", openMorePanel);
      $("#mZip").onclick = () => exportZip(true);
      $("#mZipLite").onclick = () => exportZip(false);
      $("#mSign").onclick = () => openSignIn(openMorePanel, openMorePanel);
      $("#mTeam").onclick = async () => { const { openTeam } = await import("./team.js"); openTeam(openMorePanel); };
      $("#mSettings").onclick = () => openSettings();
      $("#mOffline").onclick = () => downloadAppForOffline();
    },
  });
}
function openSettings() {
  const st = S.settings;
  showSheet({
    title: "Settings",
    tall: true,
    onBack: openMorePanel,
    html: `
      <div class="stack">
        <label class="field">Coordinate format<select id="sFmt"><option value="dd" ${st.coordFormat === "dd" ? "selected" : ""}>Decimal degrees</option><option value="dms" ${st.coordFormat === "dms" ? "selected" : ""}>Deg Min Sec</option></select></label>
        <div class="grid2">
          <label class="field">Track min distance (m)<input type="number" id="sMin" value="${st.minDist}" /></label>
          <label class="field">Max GPS error (m)<input type="number" id="sAcc" value="${st.maxAcc}" /></label>
        </div>
        <label class="field">Compass declination (°, East +)<input type="number" step="0.1" id="sDecl" value="${st.declination || 0}" /></label>
        <label class="field">Default portal URL<input type="url" id="sPortal" value="${esc(st.portalUrl)}" autocapitalize="off" /></label>
        <label class="field">Imagery export service<input type="url" id="sExport" value="${esc(st.exportUrl)}" autocapitalize="off" /></label>
        <label class="field">ArcGIS API key (optional)<input type="text" id="sKey" value="${esc(st.apiKey)}" placeholder="AAPK… / AAPT…" autocapitalize="off" autocorrect="off" spellcheck="false" /></label>
        <div class="muted">API key sirf un services ke liye chahiye jo token maangti hain. Key sirf is phone par save hoti hai.</div>
        <button class="btn primary" id="sSave">Save settings</button>
        <div class="sec">Danger zone</div>
        <button class="btn danger" id="sWipe">Sara local data delete karein</button>
      </div>`,
    bind: async () => {
      const { default: esriConfig } = await import("@arcgis/core/config.js");
      $("#sSave").onclick = async () => {
        st.coordFormat = $("#sFmt").value;
        st.minDist = Math.max(0, +$("#sMin").value || 0);
        st.maxAcc = Math.max(5, +$("#sAcc").value || 30);
        st.declination = +$("#sDecl").value || 0;
        st.portalUrl = $("#sPortal").value.trim() || DEFAULT_SETTINGS.portalUrl;
        st.exportUrl = $("#sExport").value.trim() || DEFAULT_SETTINGS.exportUrl;
        st.apiKey = $("#sKey").value.trim();
        esriConfig.apiKey = st.apiKey || null;
        await saveSettings();
        toast("Settings save ho gayin");
      };
      $("#sWipe").onclick = async () => {
        if (!(await confirmDialog("Sab data delete?", "Tamam feature classes, features, attachments, tracks, bookmarks, layers aur offline imagery is phone se delete ho jayengi. Pehle Export kar lein. (Team server par jo data ja chuka hai wo wahan rahega aur sign in par wapas aa jayega.)", "Delete all", true))) return;
        if (!(await confirmDialog("Pakka?", "Ye wapas nahi ho sakta.", "Haan, delete", true))) return;
        for (const s of ["features", "attachments", "tracks", "layers", "offline", "fclasses", "tilepacks", "blobs", "livequeue", "bookmarks", "syncdel"]) await db.clear(s);
        for (const k of await db.keys("kv")) if (/^(sync\.|cloud\.lastUser)/.test(String(k))) await db.rawDel("kv", k);
        await db.kvSet("seeded", false);
        location.reload();
      };
    },
  });
}
async function downloadAppForOffline() {
  if (!("caches" in window)) return toast("Is browser mein offline cache available nahi", true);
  try {
    const list = await (await fetch("asset-manifest.json", { cache: "no-store" })).json();
    const cache = await caches.open(`geofield-sdk-${list.version}`);
    let done = 0;
    const files = list.files;
    for (let i = 0; i < files.length; i += 12) {
      await Promise.all(files.slice(i, i + 12).map(async (f) => {
        const req = new Request(f);
        if (!(await cache.match(req))) { const r = await fetch(req); if (r.ok) await cache.put(req, r); }
        done++;
      }));
      toast(`Offline download: ${Math.round((done / files.length) * 100)}%`, false, 10000);
    }
    // label fonts (static.arcgis.com) for offline labels: Latin + Arabic ranges
    try {
      const fcache = await caches.open("geofield-fonts");
      const stacks = ["arial-unicode-ms-regular", "arial-unicode-ms-bold", "noto-sans-regular", "noto-sans-bold", "noto-sans-italic", "noto-sans-bold-italic", "noto-serif-regular", "noto-serif-bold"];
      const ranges = ["0-255", "256-511", "1536-1791", "1792-2047", "8192-8447", "64256-64511", "65024-65279", "65280-65535"];
      const urls = stacks.flatMap((st) => ranges.map((r) => `https://static.arcgis.com/fonts/${st}/${r}.pbf`));
      for (let i = 0; i < urls.length; i += 8) {
        await Promise.all(urls.slice(i, i + 8).map(async (u) => { if (!(await fcache.match(u))) { const r = await fetch(u, { mode: "cors" }); if (r.ok) await fcache.put(u, r); } }));
      }
    } catch (e) { console.warn("fonts", e); }
    toast("App offline ke liye tayyar hai ✓", false, 4000);
  } catch (e) {
    toast(`Offline download fail: ${e.message}`, true, 5000);
  }
}
