// Tools panel: measurement, elevation, compass, 3D, location sharing, map center.
import Graphic from "@arcgis/core/Graphic.js";
import { S, showSheet, closeSheet, toGeo, measureOf, geomCenter, coordText } from "./state.js";
import { $, esc, toast, fmtLength, fmtArea } from "./util.js";
import { setActionBar, cancelSketch, exitMode } from "./features.js";
import { openCompass } from "./compass.js";
import { shareMyLocation } from "./share.js";

export function openToolsPanel(lastResult = null) {
  showSheet({
    title: "Tools",
    panel: "tools",
    tall: true,
    html: `
      ${lastResult ? `<div class="note" style="font-weight:700;color:inherit;margin-bottom:10px">${esc(lastResult)}</div>` : ""}
      <div class="sec" style="margin-top:0">Measurement (geodesic, WGS 1984)</div>
      <div class="grid2">
        <button class="btn primary" id="mDist">Distance</button>
        <button class="btn primary" id="mArea">Area</button>
      </div>
      <button class="btn" id="mClear" style="width:100%;margin-top:8px">Measurements clear karein</button>
      <div class="sec">Elevation</div>
      <div class="grid2">
        <button class="btn" id="ePoint">Point ki elevation</button>
        <button class="btn" id="eProfile">Elevation profile</button>
        <button class="btn" id="e3d" style="grid-column:1/-1">${S.is3D ? "2D map par wapas" : "3D view (Google Earth jaisa)"}</button>
      </div>
      <div class="muted" style="margin-top:4px">Online: Esri World Elevation. Offline: agar aap ne DEM GeoTIFF import kiya ho to wo use hota hai.</div>
      <div class="sec">Navigation & safety</div>
      <div class="grid2">
        <button class="btn" id="tCompass">Full-screen compass</button>
        <button class="btn" id="tShare">Meri location bhejein</button>
        <button class="btn" id="tLive">Live location share</button>
        <button class="btn" id="tCenter">Map center coordinates</button>
      </div>`,
    bind: () => {
      $("#mDist").onclick = () => startMeasure("distance");
      $("#mArea").onclick = () => startMeasure("area");
      $("#mClear").onclick = () => { S.measureLayer.removeAll(); S.toolLayer.removeAll(); toast("Clear ho gaya"); };
      $("#ePoint").onclick = () => startElevationPoint();
      $("#eProfile").onclick = () => startProfile();
      $("#e3d").onclick = async () => { const { toggle3D } = await import("./elevation.js"); closeSheet(); toggle3D(); };
      $("#tCompass").onclick = () => openCompass();
      $("#tShare").onclick = () => shareMyLocation();
      $("#tLive").onclick = async () => { const { openLivePanel } = await import("./live.js"); openLivePanel(() => openToolsPanel()); };
      $("#tCenter").onclick = () => { closeSheet(); setCenterMode(true); };
    },
  });
}

function startMeasure(kind) {
  if (S.is3D) return toast("Measurement 2D map par karein", true);
  closeSheet();
  cancelSketch();
  S.mode = `measure-${kind}`;
  S.svm.layer = S.measureLayer;
  S.svm.create(kind === "distance" ? "polyline" : "polygon", { mode: "click" });
  setActionBar(kind === "distance" ? "Points tap karein: distance live dikhegi" : "Corners tap karein: area live dikhega");
}
function startProfile() {
  if (S.is3D) return toast("Profile line 2D map par draw karein", true);
  closeSheet();
  cancelSketch();
  S.mode = "profile";
  S.svm.layer = S.measureLayer;
  S.svm.create("polyline", { mode: "click" });
  setActionBar("Profile ke liye line draw karein, phir Finish");
}
function startElevationPoint() {
  closeSheet();
  cancelSketch();
  S.mode = "elev-point";
  setActionBar("Map par tap karein: elevation dikhegi", { undo: false, finish: false });
}
export function measureText(geo) {
  const m = measureOf(geo);
  if (geo.type === "polyline") return `Distance: ${fmtLength(m.length_m)}`;
  return `Area: ${fmtArea(m.area_m2)}  •  Perimeter: ${fmtLength(m.length_m)}`;
}
export function showMeasureLive(graphic) {
  const geo = toGeo(graphic?.geometry);
  if (geo) $("#actionInfo").textContent = measureText(geo);
}
export async function onMeasureComplete(graphic) {
  const geo = toGeo(graphic.geometry);
  if (S.mode === "profile") {
    exitMode();
    const { openProfile } = await import("./elevation.js");
    return openProfile(geo, "Profile line");
  }
  const text = measureText(geo);
  const c = geomCenter(graphic.geometry);
  if (c) {
    S.measureLayer.add(new Graphic({
      geometry: c,
      symbol: { type: "text", text: text.replace("  •  ", "\n"), color: [20, 32, 25, 1], haloColor: [255, 255, 255, 1], haloSize: 2, font: { size: 12, weight: "bold" } },
    }));
  }
  exitMode();
  toast(text, false, 5000);
  openToolsPanel(text);
}
export async function onElevationTap(mapPoint) {
  const geo = toGeo(mapPoint);
  $("#actionInfo").textContent = "Elevation dhoond rahe hain…";
  const { elevationAt } = await import("./elevation.js");
  const r = await elevationAt(geo.x, geo.y);
  const text = r.value == null ? "Elevation nahi mili (internet ya DEM nahi)" : `${r.value.toFixed(1)} m (${r.source})`;
  S.toolLayer.add(new Graphic({ geometry: mapPoint, symbol: { type: "simple-marker", style: "triangle", size: 12, color: [124, 58, 237, 1], outline: { color: [255, 255, 255, 1], width: 1.5 } } }));
  S.toolLayer.add(new Graphic({ geometry: mapPoint, symbol: { type: "text", text: r.value == null ? "?" : `${Math.round(r.value)} m`, yoffset: 12, color: [60, 20, 120, 1], haloColor: [255, 255, 255, 1], haloSize: 2, font: { size: 12, weight: "bold" } } }));
  $("#actionInfo").textContent = `${text} • ${coordText(geo.y, geo.x)} • aur tap karein ya Cancel`;
}

// ---------------------------------------------------------------- map center crosshair
export function setCenterMode(on) {
  $("#crosshair").hidden = !on;
  $("#centerBox").hidden = !on;
  $("#btnCenter").classList.toggle("active", on);
  if (on) updateCenterText();
}
export function updateCenterText() {
  if ($("#centerBox").hidden) return;
  const c = toGeo(S.view.center);
  if (c) $("#centerText").textContent = coordText(c.y, c.x);
}
