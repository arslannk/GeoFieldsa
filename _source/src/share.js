// Sharing: my location (works over SMS/WhatsApp even without the app), tracks as GPX/KML.
import { S, shareDefault } from "./state.js";
import { $, esc, toast, fmtCoord, fmtLength, fmtDuration, fmtDate, safeName, choiceDialog, encodePolyline, decodePolyline, simplifyPath } from "./util.js";
import { getCurrentFix } from "./gps.js";
import { openCompass } from "./compass.js";

function mapsLinks(lat, lon) {
  return {
    google: `https://maps.google.com/?q=${lat.toFixed(6)},${lon.toFixed(6)}`,
    apple: `https://maps.apple.com/?ll=${lat.toFixed(6)},${lon.toFixed(6)}&q=Location`,
  };
}
export async function shareText(text, title = "GeoField") {
  try {
    if (navigator.share) { await navigator.share({ title, text }); return true; }
  } catch (e) {
    if (e?.name === "AbortError") return false;
  }
  // iOS only allows the share sheet right after a tap; if GPS took a while, ask for one more tap.
  return new Promise((resolve) => {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = `<textarea readonly style="min-height:150px;font-size:14px">${esc(text)}</textarea>`;
    const box = $("#modalActions");
    box.innerHTML = "";
    const mk = (label, cls, fn) => { const b = document.createElement("button"); b.className = `btn ${cls}`; b.textContent = label; b.onclick = fn; box.appendChild(b); };
    mk("Close", "", () => { $("#modal").hidden = true; resolve(false); });
    mk("Copy", "", async () => { try { await navigator.clipboard.writeText(text); toast("Copy ho gaya"); } catch (e) { toast("Copy nahi hua", true); } });
    if (navigator.share) mk("Share", "primary", async () => { try { await navigator.share({ title, text }); $("#modal").hidden = true; resolve(true); } catch (e) { /* keep open */ } });
    $("#modal").hidden = false;
  });
}
export function locationMessage({ lat, lon, acc, alt, label }) {
  const l = mapsLinks(lat, lon);
  return [
    label ? `📍 ${label}` : "📍 Meri location (GeoField)",
    `${fmtCoord(lat, lon, "dd")}`,
    `${fmtCoord(lat, lon, "dms")}`,
    acc ? `Accuracy: ±${Math.round(acc)} m` : null,
    alt != null ? `Altitude (GPS): ${Math.round(alt)} m` : null,
    `Time: ${new Date().toLocaleString("en-GB")}`,
    l.google,
  ].filter(Boolean).join("\n");
}
export function shareLocationText(p) {
  return shareText(locationMessage(p), "Location");
}
export async function shareMyLocation() {
  toast("GPS fix le rahe hain…", false, 20000);
  try {
    const fix = await getCurrentFix();
    toast(`Fix ±${Math.round(fix.acc)} m`);
    let text = locationMessage({ lat: fix.lat, lon: fix.lon, acc: fix.acc, alt: fix.alt });
    if (S.live?.on && S.live.viewerLink) text += `\n\nLive track: ${S.live.viewerLink}`;
    await shareText(text, "Meri location");
  } catch (e) {
    toast("Location nahi mili. GPS on karein aur khuli jagah par try karein.", true, 5000);
  }
}

// ---------------------------------------------------------------- track files
function segmentsOf(t) {
  const segs = new Map();
  t.points.forEach((p) => { const s = p[5] ?? 0; if (!segs.has(s)) segs.set(s, []); segs.get(s).push(p); });
  return [...segs.values()];
}
export function trackToGpx(tracks) {
  const body = tracks.map((t) => `  <trk><name>${esc(t.name)}</name>\n${segmentsOf(t).map((seg) => `    <trkseg>\n${seg.map((p) =>
    `      <trkpt lat="${p[1]}" lon="${p[0]}">${p[4] != null ? `<ele>${p[4]}</ele>` : ""}<time>${new Date(p[2]).toISOString()}</time></trkpt>`).join("\n")}\n    </trkseg>`).join("\n")}\n  </trk>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="GeoField" xmlns="http://www.topografix.com/GPX/1/1">\n${body}\n</gpx>\n`;
}
export function trackToKml(tracks) {
  const pm = tracks.map((t) => {
    const segs = segmentsOf(t);
    const first = t.points[0], last = t.points[t.points.length - 1];
    const lines = segs.map((seg) => `<LineString><tessellate>1</tessellate><coordinates>${seg.map((p) => `${p[0]},${p[1]}${p[4] != null ? `,${p[4]}` : ""}`).join(" ")}</coordinates></LineString>`).join("");
    return `<Placemark><name>${esc(t.name)}</name><description>${esc(`${fmtLength(t.distance_m)} • ${fmtDuration(t.duration_s)} • ${fmtDate(t.started_at)}`)}</description><styleUrl>#trk</styleUrl><MultiGeometry>${lines}</MultiGeometry></Placemark>
    <Placemark><name>Start: ${esc(t.name)}</name><Point><coordinates>${first[0]},${first[1]}</coordinates></Point></Placemark>
    <Placemark><name>End: ${esc(t.name)}</name><Point><coordinates>${last[0]},${last[1]}</coordinates></Point></Placemark>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>GeoField tracks</name>
<Style id="trk"><LineStyle><color>ffd326c0</color><width>4</width></LineStyle></Style>
${pm}
</Document></kml>`;
}
export async function shareTrack(t) {
  const how = await choiceDialog("Track kaise share karein?", [
    { label: "GeoField link (poora rasta, koi bhi browser mein)", value: "link" },
    { label: "Google Maps mein kholein (route)", value: "gmaps" },
    { label: "GPX file (GeoField / GPS apps / ArcGIS)", value: "gpx" },
    { label: "KML file (Google Earth / Maps)", value: "kml" },
    { label: "Sirf start/end location message", value: "text" },
  ]);
  if (!how) return;
  if (how === "link") {
    const pts = simplifyPath(t.points.map((p) => [p[0], p[1]]), 400);
    const link = `${location.origin}${location.pathname}?trk=${encodeURIComponent(encodePolyline(pts))}&tn=${encodeURIComponent(t.name)}`;
    return shareText(`🧭 ${t.name} (${fmtLength(t.distance_m)})\nIs link par mera poora rasta map par dikhega:\n${link}`, t.name);
  }
  if (how === "gmaps") {
    const pts = simplifyPath(t.points.map((p) => [p[0], p[1]]), 10);
    const f = (p) => `${p[1].toFixed(6)},${p[0].toFixed(6)}`;
    const way = pts.slice(1, -1).slice(0, 8).map(f).join("|");
    const url = `https://www.google.com/maps/dir/?api=1&origin=${f(pts[0])}&destination=${f(pts[pts.length - 1])}${way ? `&waypoints=${encodeURIComponent(way)}` : ""}&travelmode=driving`;
    const go = await choiceDialog("Google Maps", [{ label: "Abhi Google Maps mein kholein", value: "open" }, { label: "Link share karein (WhatsApp…)", value: "share" }]);
    if (go === "open") window.open(url, "_blank");
    if (go === "share") shareText(`🧭 ${t.name} (${fmtLength(t.distance_m)}) Google Maps par:\n${url}\n\nNote: Google Maps sadak ke hisaab se route banata hai; desert ka exact rasta GeoField link mein hai.`, t.name);
    return;
  }
  if (how === "text") {
    const a = t.points[0], b = t.points[t.points.length - 1];
    const text = `🧭 Track: ${t.name}\n${fmtLength(t.distance_m)} • ${fmtDuration(t.duration_s)} • ${fmtDate(t.started_at)}\nStart: ${mapsLinks(a[1], a[0]).google}\nEnd: ${mapsLinks(b[1], b[0]).google}`;
    return shareText(text, t.name);
  }
  const xml = how === "gpx" ? trackToGpx([t]) : trackToKml([t]);
  const type = how === "gpx" ? "application/gpx+xml" : "application/vnd.google-earth.kml+xml";
  const file = new File([xml], `${safeName(t.name)}.${how}`, { type });
  const text = `🧭 ${t.name}: ${fmtLength(t.distance_m)}. GeoField mein "Add data" se file kholein aur isi raste par chalein.`;
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: t.name, text }); return; }
  } catch (e) { if (e?.name === "AbortError") return; }
  const { shareOrDownload } = await import("./util.js");
  shareOrDownload(file, file.name);
}

// ---------------------------------------------------------------- open a shared track link (?trk=...)
export async function openSharedTrack(encoded, name) {
  const pts = decodePolyline(encoded);
  if (pts.length < 2) return toast("Track link sahi nahi", true);
  const [{ default: Graphic }, { default: Polyline }, { S, WGS84, zoomTo, toView, showSheet }] = await Promise.all([
    import("@arcgis/core/Graphic.js"), import("@arcgis/core/geometry/Polyline.js"), import("./state.js")]);
  const line = new Polyline({ paths: [pts], spatialReference: WGS84 });
  S.toolLayer.add(new Graphic({ geometry: line, symbol: { type: "simple-line", width: 5, color: [234, 88, 12, 0.95], cap: "round", join: "round" } }));
  S.toolLayer.add(new Graphic({ geometry: { type: "point", x: pts[0][0], y: pts[0][1], spatialReference: WGS84 }, symbol: { type: "simple-marker", size: 12, color: [22, 163, 74, 1], outline: { color: [255, 255, 255, 1], width: 2 } } }));
  S.toolLayer.add(new Graphic({ geometry: { type: "point", x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], spatialReference: WGS84 }, symbol: { type: "simple-marker", size: 12, color: [220, 38, 38, 1], outline: { color: [255, 255, 255, 1], width: 2 } } }));
  zoomTo(toView(line));
  const { lineLength } = await import("./state.js");
  showSheet({
    title: `Shared track: ${name || "Track"}`,
    html: `<div class="note">Kisi ne apna rasta share kiya hai: <b>${esc(name || "Track")}</b> • ${fmtLength(lineLength(line))} • ${pts.length} points. Hara = start, laal = end.</div>
      <div class="grid2" style="margin-top:10px"><button class="btn primary" id="stSave">Mere tracks mein save</button><button class="btn" id="stNav">Start tak compass</button></div>`,
    bind: () => {
      $("#stSave").onclick = async () => {
        const { db, uid } = await import("./db.js");
        const { layerAdd } = await import("./fclasses.js");
        const { trackToGraphic } = await import("./gps.js");
        const now = Date.now();
        const t = { uid: uid(), name: name || "Shared track", started_at: now, ended_at: now, duration_s: 0, distance_m: lineLength(line), points: pts.map((p) => [p[0], p[1], now, 0, null, 0]), status: "done", shared: shareDefault("track") };
        await db.put("tracks", t);
        await layerAdd("tracks", trackToGraphic(t), t.uid);
        toast("Track save ho gaya (Track tab mein)");
      };
      $("#stNav").onclick = () => openCompass({ target: { lon: pts[0][0], lat: pts[0][1], name: "Track start" } });
    },
  });
}
