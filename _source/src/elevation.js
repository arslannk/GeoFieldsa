// Elevation: point query, profiles (online World Elevation or offline DEM), and 3D view.
import ElevationLayer from "@arcgis/core/layers/ElevationLayer.js";
import Multipoint from "@arcgis/core/geometry/Multipoint.js";
import { S, WGS84, showSheet, toGeo } from "./state.js";
import { $, esc, toast, fmtLength, haversine } from "./util.js";
import { demAt } from "./tiles.js";

const WORLD_ELEV = "https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer";
let elevLayer = null;
const withTimeout = (p, ms = 12000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("Elevation service se jawab nahi aaya (network?)")), ms))]);
function worldElevation() {
  if (!elevLayer) elevLayer = new ElevationLayer({ url: WORLD_ELEV });
  return elevLayer;
}

export async function elevationAt(lon, lat) {
  const off = await demAt(lon, lat);
  if (off != null) return { value: off, source: "offline DEM" };
  if (!navigator.onLine) return { value: null, source: "offline" };
  try {
    const r = await withTimeout(worldElevation().queryElevation(new Multipoint({ points: [[lon, lat]], spatialReference: WGS84 }), { returnSampleInfo: false }));
    const z = r.geometry.points[0][2];
    return { value: z, source: "World Elevation" };
  } catch (e) {
    return { value: null, source: e.message };
  }
}

// Sample a WGS84 polyline every ~N metres along its length.
function samplePath(paths, n = 200) {
  const pts = [];
  paths.forEach((p) => p.forEach((c) => pts.push(c)));
  const segLen = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = haversine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); segLen.push(d); total += d; }
  const out = [];
  if (total === 0) return { samples: pts.map((p) => ({ lon: p[0], lat: p[1], d: 0 })), total };
  const step = total / (n - 1);
  let seg = 0, acc = 0;
  for (let k = 0; k < n; k++) {
    const target = k * step;
    while (seg < segLen.length - 1 && acc + segLen[seg] < target) { acc += segLen[seg]; seg++; }
    const t = segLen[seg] ? Math.min(1, (target - acc) / segLen[seg]) : 0;
    const a = pts[seg], b = pts[seg + 1] || a;
    out.push({ lon: a[0] + (b[0] - a[0]) * t, lat: a[1] + (b[1] - a[1]) * t, d: target });
  }
  return { samples: out, total };
}
async function elevationsFor(samples) {
  const vals = [];
  let offline = 0;
  for (const s of samples) { const v = await demAt(s.lon, s.lat); vals.push(v); if (v != null) offline++; }
  if (offline === samples.length) return { z: vals, source: "offline DEM" };
  if (!navigator.onLine) return offline ? { z: vals, source: "offline DEM (partial)" } : { z: null, source: "offline" };
  const r = await withTimeout(worldElevation().queryElevation(new Multipoint({ points: samples.map((s) => [s.lon, s.lat]), spatialReference: WGS84 })), 20000);
  return { z: r.geometry.points.map((p) => p[2]), source: "World Elevation" };
}

function chartSvg(rows, w = 340, h = 170) {
  const pad = { l: 40, r: 8, t: 10, b: 24 };
  const z = rows.map((r) => r.z).filter((v) => v != null);
  const zmin = Math.min(...z), zmax = Math.max(...z);
  const span = Math.max(1, zmax - zmin);
  const dmax = rows[rows.length - 1].d || 1;
  const X = (d) => pad.l + (d / dmax) * (w - pad.l - pad.r);
  const Y = (v) => pad.t + (1 - (v - zmin) / span) * (h - pad.t - pad.b);
  const line = rows.filter((r) => r.z != null).map((r, i) => `${i ? "L" : "M"}${X(r.d).toFixed(1)},${Y(r.z).toFixed(1)}`).join(" ");
  const area = `${line} L${X(dmax).toFixed(1)},${h - pad.b} L${pad.l},${h - pad.b} Z`;
  const yt = [zmin, zmin + span / 2, zmax];
  return `<svg viewBox="0 0 ${w} ${h}" class="profile-svg" preserveAspectRatio="none">
    <path d="${area}" fill="#c9b48a" fill-opacity=".45"/>
    <path d="${line}" fill="none" stroke="#8a5a17" stroke-width="2"/>
    ${yt.map((v) => `<line x1="${pad.l}" x2="${w - pad.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".15"/><text x="${pad.l - 4}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="currentColor">${Math.round(v)}</text>`).join("")}
    <text x="${pad.l}" y="${h - 6}" font-size="10" fill="currentColor">0</text>
    <text x="${w - pad.r}" y="${h - 6}" font-size="10" text-anchor="end" fill="currentColor">${esc(fmtLength(dmax))}</text>
  </svg>`;
}
function statsOf(rows) {
  const z = rows.map((r) => r.z).filter((v) => v != null);
  let gain = 0, loss = 0;
  for (let i = 1; i < z.length; i++) { const d = z[i] - z[i - 1]; if (d > 0) gain += d; else loss -= d; }
  return { min: Math.min(...z), max: Math.max(...z), gain, loss };
}
function showProfile(title, rows, total, source, onBack) {
  if (!rows.some((r) => r.z != null)) return toast("Elevation data nahi mila (internet ya DEM chahiye)", true, 5000);
  const st = statsOf(rows);
  showSheet({
    title: `Profile: ${title}`,
    tall: true,
    onBack,
    html: `
      <div class="profile-box">${chartSvg(rows)}</div>
      <div class="stats" style="margin-top:10px">
        <div class="stat"><b>${Math.round(st.min)} m</b><small>Min</small></div>
        <div class="stat"><b>${Math.round(st.max)} m</b><small>Max</small></div>
        <div class="stat"><b>${fmtLength(total)}</b><small>Length</small></div>
        <div class="stat"><b>+${Math.round(st.gain)} m</b><small>Chadhai</small></div>
        <div class="stat"><b>${Math.round(st.loss) ? "−" : ""}${Math.round(st.loss)} m</b><small>Utraai</small></div>
        <div class="stat"><b>${Math.round(st.max - st.min)} m</b><small>Farq</small></div>
      </div>
      <div class="muted" style="margin-top:8px">Source: ${esc(source)}</div>`,
  });
}
export async function openProfile(geoLine, title = "Line", onBack = null) {
  toast("Elevation profile ban raha hai…", false, 15000);
  try {
    const { samples, total } = samplePath(geoLine.paths, 200);
    const r = await elevationsFor(samples);
    if (!r.z) return toast("Offline hain aur DEM nahi: profile ke liye internet ya DEM GeoTIFF chahiye", true, 6000);
    showProfile(title, samples.map((s, i) => ({ d: s.d, z: r.z[i] })), total, r.source, onBack);
    toast("Profile tayyar");
  } catch (e) {
    toast(`Profile error: ${e.message}`, true, 5000);
  }
}
export async function openProfileForTrack(t, onBack) {
  const alts = t.points.filter((p) => p[4] != null);
  if (alts.length > 2 && (!navigator.onLine || alts.length / t.points.length > 0.8)) {
    let d = 0;
    const rows = alts.map((p, i) => { if (i) d += haversine(alts[i - 1][0], alts[i - 1][1], p[0], p[1]); return { d, z: p[4] }; });
    return showProfile(t.name, rows, d, "GPS altitude (offline)", onBack);
  }
  const paths = [t.points.map((p) => [p[0], p[1]])];
  return openProfile({ paths }, t.name, onBack);
}

// ---------------------------------------------------------------- 3D
let sceneEl = null;
export async function toggle3D() {
  if (!S.is3D) {
    if (!navigator.onLine) return toast("3D ke liye internet chahiye (World Elevation)", true);
    toast("3D load ho raha hai…", false, 8000);
    await import("@arcgis/map-components/components/arcgis-scene");
    const c = toGeo(S.mapView.center);
    if (!sceneEl) {
      sceneEl = document.createElement("arcgis-scene");
      sceneEl.id = "scene";
      $("#app").insertBefore(sceneEl, $("#map").nextSibling);
    }
    sceneEl.hidden = false;
    S.map.ground = "world-elevation";
    sceneEl.map = S.map;
    sceneEl.camera = { position: { x: c.x, y: c.y - 0.03, z: 2500, spatialReference: WGS84 }, tilt: 65, heading: 0 };
    await sceneEl.viewOnReady();
    S.sceneView = sceneEl.view;
    S.sceneView.popupEnabled = false;
    S.view = S.sceneView;
    S.is3D = true;
    $("#map").style.visibility = "hidden";
    document.body.classList.add("is3d");
    document.dispatchEvent(new CustomEvent("gf-viewchange"));
    try { await S.sceneView.goTo({ target: [c.x, c.y], tilt: 65, zoom: Math.min(16, Math.max(11, S.mapView.zoom)) }); } catch (e) { /* */ }
    toast("3D: do ungliyon se ghumayein / jhukayein");
  } else {
    const cam = S.sceneView?.center ? toGeo(S.sceneView.center) : null;
    sceneEl.hidden = true;
    $("#map").style.visibility = "";
    document.body.classList.remove("is3d");
    S.view = S.mapView;
    S.is3D = false;
    document.dispatchEvent(new CustomEvent("gf-viewchange"));
    if (cam) S.mapView.goTo({ center: [cam.x, cam.y] }).catch(() => {});
  }
}
