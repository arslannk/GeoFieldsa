// Device compass: heading on the GPS marker, map compass (north / heading-up), full-screen compass with target bearing.
import { S, showSheet, closeSheet, onNextSheetClose, saveSettings } from "./state.js";
import { $, esc, toast, fmtCoord, fmtLength, haversine, bearing, cardinal } from "./util.js";
import { drawGpsMarker, gpsStart, setLocateState } from "./gps.js";

let listening = false;
let mapMode = "north"; // north | heading
let smooth = null;

function normalize(d) { return ((d % 360) + 360) % 360; }
function onOrientation(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === "number" && !isNaN(e.webkitCompassHeading)) h = e.webkitCompassHeading; // iOS: degrees clockwise from north
  else if (e.absolute && typeof e.alpha === "number") h = 360 - e.alpha;
  if (h == null) return;
  // screen orientation correction (landscape)
  const so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  h = normalize(h + so + (S.settings.declination || 0));
  // light smoothing on the shortest arc
  if (smooth == null) smooth = h;
  else { let d = ((h - smooth + 540) % 360) - 180; smooth = normalize(smooth + d * 0.35); }
  S.heading = smooth;
  document.dispatchEvent(new CustomEvent("gf-heading", { detail: smooth }));
}
let lastDraw = 0;
document.addEventListener("gf-heading", (e) => {
  const now = performance.now();
  if (now - lastDraw < 120) return;
  lastDraw = now;
  if (S.gps.last) drawGpsMarker();
  if (mapMode === "heading" && S.view) { try { S.view.rotation = normalize(360 - e.detail); } catch (_) { /* */ } }
});

export async function enableCompass() {
  if (listening) return true;
  try {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r !== "granted") { toast("Compass permission nahi mili (Motion & Orientation)", true, 5000); return false; }
    }
    if (typeof DeviceOrientationEvent === "undefined") { toast("Is device par compass available nahi", true); return false; }
    window.addEventListener("deviceorientationabsolute", onOrientation, true);
    window.addEventListener("deviceorientation", onOrientation, true);
    listening = true;
    return true;
  } catch (e) {
    toast(`Compass error: ${e.message}`, true);
    return false;
  }
}

// Map compass button: tap cycles  North-up → Heading-up (map turns with phone) → North-up.
export async function onMapCompassClick() {
  if (mapMode === "north") {
    if (!(await enableCompass())) return;
    mapMode = "heading";
    $("#btnCompass").classList.add("active");
    toast("Heading-up: map phone ke saath ghoomega");
  } else {
    mapMode = "north";
    $("#btnCompass").classList.remove("active");
    S.view.goTo({ rotation: 0 }).catch(() => {});
    toast("North-up");
  }
}
export function updateMapCompassNeedle(rotation) {
  const n = $("#compassNeedle");
  if (n) n.style.transform = `rotate(${rotation}deg)`;
}
export function stopHeadingUp() {
  if (mapMode === "heading") { mapMode = "north"; $("#btnCompass")?.classList.remove("active"); }
}

// ---------------------------------------------------------------- full-screen compass
let target = null;
export async function openCompass({ target: t = null } = {}) {
  if (t) target = t;
  const ok = await enableCompass();
  gpsStart();
  if (S.gps.state === "off") setLocateState("on");
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = i * 5, long = a % 30 === 0;
    return `<line x1="150" y1="${long ? 18 : 24}" x2="150" y2="34" transform="rotate(${a} 150 150)" stroke="currentColor" stroke-width="${long ? 2.4 : 1.2}" opacity="${long ? 1 : 0.6}"/>`;
  }).join("");
  const labels = ["N", "30", "60", "E", "120", "150", "S", "210", "240", "W", "300", "330"].map((l, i) =>
    `<text x="150" y="${l.length === 1 ? 56 : 54}" transform="rotate(${i * 30} 150 150)" text-anchor="middle" font-size="${l.length === 1 ? 20 : 13}" font-weight="700" fill="${l === "N" ? "#e5484d" : "currentColor"}">${l}</text>`).join("");
  showSheet({
    title: "Compass",
    tall: true,
    html: `
      <div class="compass-wrap">
        <div class="compass-heading"><b id="cpDeg">—</b><span id="cpCard"></span></div>
        <div class="compass-dial">
          <svg viewBox="0 0 300 300" class="compass-svg"><polygon points="150,2 140,22 160,22" fill="#e5484d"/>
            <g id="cpRose">${ticks}${labels}<circle cx="150" cy="150" r="128" fill="none" stroke="currentColor" stroke-width="1" opacity=".25"/>
              <g id="cpTarget" style="display:none"><path d="M150 70 L162 110 L150 102 L138 110 Z" fill="#1fb36b"/></g></g>
            <circle cx="150" cy="150" r="5" fill="currentColor"/>
            <line x1="150" y1="150" x2="150" y2="80" stroke="#e5484d" stroke-width="3" stroke-linecap="round"/>
          </svg>
        </div>
        ${ok ? "" : `<div class="note warn">Compass sensor nahi mila ya permission band hai. iPhone: Settings → Safari → "Motion & Orientation Access" ON karein.</div>`}
        <dl class="kv" style="margin-top:10px">
          <dt>Location</dt><dd id="cpLoc">GPS ka intezar…</dd>
          <dt>DMS</dt><dd id="cpDms">—</dd>
          <dt>Altitude</dt><dd id="cpAlt">—</dd>
          <dt>Speed</dt><dd id="cpSpd">—</dd>
          <dt>Target</dt><dd id="cpTgt">${target ? esc(target.name || "Target") : "Koi nahi"}</dd>
          <dt>Bearing / Dist</dt><dd id="cpBd">—</dd>
        </dl>
        <div class="grid2" style="margin-top:10px">
          <button class="btn" id="cpSetCenter">Map center = target</button>
          <button class="btn" id="cpClear">Target hatao</button>
        </div>
        <label class="field" style="margin-top:10px">Magnetic declination (°, East +)<input type="number" step="0.1" id="cpDecl" value="${S.settings.declination || 0}" /></label>
        <div class="muted">Riyadh mein declination taqreeban +3.5° hai. iPhone ka heading magnetic north se aata hai; declination daalne par true north milta hai.</div>
      </div>`,
    bind: () => {
      const render = () => {
        const h = S.heading;
        if (h != null) {
          $("#cpDeg").textContent = `${Math.round(h)}°`;
          $("#cpCard").textContent = cardinal(h);
          $("#cpRose").setAttribute("transform", `rotate(${-h} 150 150)`);
        }
        const l = S.gps.last;
        if (l) {
          $("#cpLoc").textContent = fmtCoord(l.lat, l.lon, "dd") + `  (±${Math.round(l.acc)} m)`;
          $("#cpDms").textContent = fmtCoord(l.lat, l.lon, "dms");
          $("#cpAlt").textContent = l.alt != null ? `${Math.round(l.alt)} m${l.altAcc ? ` (±${Math.round(l.altAcc)})` : ""}` : "—";
          $("#cpSpd").textContent = l.speed != null ? `${(l.speed * 3.6).toFixed(1)} km/h` : "—";
          if (target) {
            const b = bearing(l.lon, l.lat, target.lon, target.lat);
            const d = haversine(l.lon, l.lat, target.lon, target.lat);
            $("#cpBd").textContent = `${Math.round(b)}° ${cardinal(b)} • ${fmtLength(d)}`;
            const tg = $("#cpTarget");
            tg.style.display = "";
            tg.setAttribute("transform", `rotate(${b} 150 150)`);
          }
        }
      };
      const onH = () => render();
      document.addEventListener("gf-heading", onH);
      document.addEventListener("gf-fix", onH);
      onNextSheetClose(() => { document.removeEventListener("gf-heading", onH); document.removeEventListener("gf-fix", onH); });
      render();
      $("#cpSetCenter").onclick = () => {
        const c = S.view.center;
        const g = c.spatialReference.isWGS84 ? c : { x: (c.x / 20037508.34) * 180, y: (Math.atan(Math.exp((c.y / 20037508.34) * Math.PI)) * 360) / Math.PI - 90 };
        target = { lon: g.x, lat: g.y, name: "Map center" };
        $("#cpTgt").textContent = target.name;
        render();
      };
      $("#cpClear").onclick = () => { target = null; $("#cpTgt").textContent = "Koi nahi"; $("#cpBd").textContent = "—"; $("#cpTarget").style.display = "none"; };
      $("#cpDecl").onchange = async (e) => { S.settings.declination = +e.target.value || 0; await saveSettings(); };
    },
  });
}
void closeSheet;
