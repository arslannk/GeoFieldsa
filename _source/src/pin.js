// Google-Maps-style dropped pin: tap on empty map → pin + card with coordinates in many systems,
// elevation, distance from you, share / open in Google Maps / bookmark / add point / navigate.
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";
import { S, WGS84, showSheet, onNextSheetClose, toView, zoomTo } from "./state.js";
import { $, $$, esc, toast, fmtLength, haversine, bearing, cardinal, choiceDialog } from "./util.js";
import { formatsFor } from "./crs.js";
import { openCompass } from "./compass.js";
import { shareLocationText } from "./share.js";

const PIN_PATH = "M12 0C7 0 3 4 3 9c0 6.5 9 15 9 15s9-8.5 9-15c0-5-4-9-9-9zm0 12.5A3.5 3.5 0 1 1 12 5.5a3.5 3.5 0 0 1 0 7z";
export function ensurePinLayer() {
  if (!S.pinLayer) {
    S.pinLayer = new GraphicsLayer({ id: "pin", listMode: "hide" });
    S.map.add(S.pinLayer);
  }
  return S.pinLayer;
}
// pan so the pin is not hidden under the bottom sheet
function keepAboveSheet(pt) {
  try {
    const v = S.view;
    const sp = v.toScreen(toView(pt));
    if (!sp || sp.y < v.height * 0.4) return;
    const c = v.toMap({ x: v.width / 2, y: v.height / 2 + (sp.y - v.height * 0.28) });
    v.goTo({ center: c }, { duration: 300 }).catch(() => {});
  } catch (e) { /* */ }
}
export function hidePin() {
  S.pinLayer?.removeAll();
}
export async function showPin(lon, lat, { title = null, note = "", address = "", bookmark = null, noZoom = true } = {}) {
  ensurePinLayer();
  S.map.reorder(S.pinLayer, S.map.layers.length - 1);
  hidePin();
  const pt = new Point({ x: lon, y: lat, spatialReference: WGS84 });
  S.pinLayer.add(new Graphic({ geometry: pt, symbol: { type: "simple-marker", style: "path", path: PIN_PATH, size: 34, yoffset: 15, color: [234, 67, 53, 1], outline: { color: [140, 20, 15, 1], width: 1 } } }));
  if (!noZoom) await zoomTo(toView(pt), 16);
  keepAboveSheet(pt);
  const crsCodes = [...new Set([...S.fcs.values()].map((f) => f.crs).filter((c) => c && c !== 4326))];
  const fmts = formatsFor(lon, lat, crsCodes);
  const gmaps = `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lon.toFixed(6)}`;
  const gdir = `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lon.toFixed(6)}`;
  showSheet({
    title: title || "Dropped pin",
    html: `
      ${address ? `<div class="muted" style="margin-bottom:6px">${esc(address)}</div>` : ""}
      ${note ? `<div class="note" style="margin-bottom:6px">${esc(note)}</div>` : ""}
      <div class="pin-coords" id="pnMain">${lat.toFixed(6)}, ${lon.toFixed(6)}</div>
      <div class="row" style="gap:6px;margin:6px 0 10px;flex-wrap:wrap">
        <span class="badge" id="pnElev">Elevation…</span>
        <span class="badge" id="pnDist">${S.gps.last ? "" : "GPS off"}</span>
      </div>
      <div class="grid3">
        <button class="btn primary" id="pnShare">Share</button>
        <a class="btn" id="pnG" href="${gmaps}" target="_blank" rel="noopener">Google Maps</a>
        <a class="btn" id="pnDir" href="${gdir}" target="_blank" rel="noopener">Directions</a>
        <button class="btn" id="pnBm">${bookmark ? (bookmark._remote ? "★ Team bookmark" : "★ Icon badlein") : "☆ Bookmark"}</button>
        <button class="btn" id="pnAdd">+ Point yahan</button>
        <button class="btn" id="pnNav">Compass</button>
      </div>
      <div class="sec">Coordinates (tap = copy)</div>
      <div class="list">${fmts.map((f, i) => `<div class="item tap" data-cp="${i}"><div class="body"><div class="s">${esc(f.label)}</div><div class="t mono">${esc(f.value)}</div></div></div>`).join("")}</div>
      <button class="btn sm" id="pnAddr" style="margin-top:8px">Address dhoondein (online)</button>`,
    bind: (el) => {
      onNextSheetClose(() => hidePin());
      const copy = async (t) => { try { await navigator.clipboard.writeText(t); toast("Copy ho gaya"); } catch (e) { toast(t, false, 5000); } };
      $("#pnMain").onclick = () => copy(`${lat.toFixed(6)}, ${lon.toFixed(6)}`);
      $$("[data-cp]", el).forEach((it) => (it.onclick = () => copy(fmts[+it.dataset.cp].value)));
      $("#pnShare").onclick = () => shareLocationText({ lat, lon, label: title || "Location" });
      $("#pnNav").onclick = () => openCompass({ target: { lon, lat, name: title || "Pin" } });
      $("#pnBm").onclick = async () => {
        const { bookmarkHere, openBookmarkIcon } = await import("./bookmarks.js");
        if (bookmark) { if (!bookmark._remote) openBookmarkIcon(bookmark, () => showPin(lon, lat, { title, note, address, bookmark, noZoom: true })); return; }
        const b = await bookmarkHere(lon, lat, title || "");
        if (b) { bookmark = b; $("#pnBm").textContent = "★ Saved — icon badlein"; }
      };
      $("#pnAdd").onclick = async () => {
        const pts = [...S.fcs.values()].filter((f) => f.geometryType === "point" && !f._remote);
        if (!pts.length) return toast("Pehle ek Point feature class banayein", true);
        const fcId = pts.length === 1 ? pts[0].id : await choiceDialog("Kis feature class mein?", pts.map((f) => ({ label: f.name, value: f.id })));
        if (!fcId) return;
        S.lastPointFc = fcId;
        const { addPointAt } = await import("./features.js");
        addPointAt(fcId, lon, lat);
      };
      $("#pnAddr").onclick = async () => {
        const { reverseGeocode } = await import("./search.js");
        $("#pnAddr").textContent = "Dhoond rahe hain…";
        const a = await reverseGeocode(lon, lat);
        $("#pnAddr").outerHTML = `<div class="note" style="margin-top:8px">${esc(a || "Address nahi mila")}</div>`;
      };
      const l = S.gps.last;
      if (l) {
        const d = haversine(l.lon, l.lat, lon, lat), b = bearing(l.lon, l.lat, lon, lat);
        $("#pnDist").textContent = `Aap se ${fmtLength(d)} • ${Math.round(b)}° ${cardinal(b)}`;
      } else $("#pnDist").hidden = true;
      import("./elevation.js").then(({ elevationAt }) => elevationAt(lon, lat)).then((r) => {
        const e = $("#pnElev");
        if (e) e.textContent = r.value == null ? "Elevation: —" : `Elevation ${Math.round(r.value)} m`;
      }).catch(() => { const e = $("#pnElev"); if (e) e.textContent = "Elevation: —"; });
    },
  });
}
