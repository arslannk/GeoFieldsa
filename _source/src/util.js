// Small UI + formatting helpers shared across the app.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

let toastTimer;
export function toast(msg, isErr = false, ms = 2600) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.toggle("err", isErr);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

// ---------- Modal dialogs (replace alert/confirm/prompt, which look bad in a home-screen app) ----------
function openModal(title, bodyHtml, actions) {
  return new Promise((resolve) => {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = bodyHtml;
    const box = $("#modalActions");
    box.innerHTML = "";
    actions.forEach((a) => {
      const b = document.createElement("button");
      b.className = "btn " + (a.cls || "");
      b.textContent = a.label;
      b.onclick = () => {
        const val = a.value === "__input" ? $("#modalBody input, #modalBody textarea")?.value : a.value;
        $("#modal").hidden = true;
        resolve(val);
      };
      box.appendChild(b);
    });
    $("#modal").hidden = false;
    const inp = $("#modalBody input");
    if (inp) setTimeout(() => inp.focus(), 50);
  });
}
export const confirmDialog = (title, msg, okLabel = "Haan", danger = false) =>
  openModal(title, `<p>${esc(msg)}</p>`, [
    { label: "Cancel", value: false },
    { label: okLabel, value: true, cls: danger ? "danger solid" : "primary" },
  ]);
export const promptDialog = (title, value = "", placeholder = "") =>
  openModal(title, `<input type="text" value="${esc(value)}" placeholder="${esc(placeholder)}" />`, [
    { label: "Cancel", value: null },
    { label: "OK", value: "__input", cls: "primary" },
  ]);
export const infoDialog = (title, html) => openModal(title, html, [{ label: "OK", value: true, cls: "primary" }]);

// ---------- Formatting ----------
export function fmtLength(m) {
  if (m == null || isNaN(m)) return "—";
  if (m < 1000) return `${m.toFixed(m < 10 ? 2 : 1)} m`;
  return `${(m / 1000).toFixed(3)} km`;
}
export function fmtArea(m2) {
  if (m2 == null || isNaN(m2)) return "—";
  if (m2 < 10000) return `${m2.toFixed(1)} m²`;
  if (m2 < 1e6) return `${(m2 / 10000).toFixed(3)} ha (${Math.round(m2).toLocaleString("en")} m²)`;
  return `${(m2 / 1e6).toFixed(3)} km² (${(m2 / 10000).toFixed(1)} ha)`;
}
export function fmtDuration(s) {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return (h ? `${h}:` : "") + `${String(m).padStart(h ? 2 : 1, "0")}:${String(ss).padStart(2, "0")}`;
}
export function fmtDate(ms) {
  if (!ms) return "—";
  const d = new Date(ms);
  return d.toLocaleString("en-GB", { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });
}
export function fmtBytes(b) {
  if (!b && b !== 0) return "—";
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1073741824) return `${(b / 1048576).toFixed(1)} MB`;
  return `${(b / 1073741824).toFixed(2)} GB`;
}
function dms(v, pos, neg) {
  const a = Math.abs(v);
  const d = Math.floor(a);
  const mFloat = (a - d) * 60;
  const m = Math.floor(mFloat);
  const s = (mFloat - m) * 60;
  return `${d}°${String(m).padStart(2, "0")}'${s.toFixed(2).padStart(5, "0")}"${v >= 0 ? pos : neg}`;
}
export function fmtCoord(lat, lon, format = "dd") {
  if (lat == null || lon == null) return "—";
  if (format === "dms") return `${dms(lat, "N", "S")}  ${dms(lon, "E", "W")}`;
  return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
}

// Great-circle distance in metres (used for live GPS track stats).
export function haversine(lon1, lat1, lon2, lat2) {
  const R = 6371008.8, toR = Math.PI / 180;
  const dLat = (lat2 - lat1) * toR, dLon = (lon2 - lon1) * toR;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * toR) * Math.cos(lat2 * toR) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// SQL timestamp literal in UTC for a local Date (client-side FeatureLayer dates are epoch ms / UTC).
export function sqlTimestamp(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `timestamp '${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}'`;
}

export function safeName(s) {
  return String(s || "file").replace(/[^\p{L}\p{N} ._-]+/gu, "_").slice(0, 80) || "file";
}

export function extFromMime(type = "") {
  const map = {
    "image/jpeg": "jpg", "image/png": "png", "image/heic": "heic", "image/heif": "heif", "image/webp": "webp", "image/gif": "gif",
    "video/quicktime": "mov", "video/mp4": "mp4", "video/webm": "webm",
    "audio/mp4": "m4a", "audio/aac": "aac", "audio/mpeg": "mp3", "audio/webm": "webm", "audio/wav": "wav", "audio/x-m4a": "m4a",
  };
  return map[type.split(";")[0]] || "bin";
}

// Share (iOS share sheet: Save to Files, AirDrop, WhatsApp…) or download as fallback.
export async function shareOrDownload(blob, filename) {
  const file = new File([blob], filename, { type: blob.type || "application/octet-stream" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: filename });
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Pick one of several options (modal). Resolves to the chosen value or null.
export function choiceDialog(title, options) {
  return new Promise((resolve) => {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = `<div class="stack">${options.map((o, i) => `<button class="btn" data-i="${i}">${esc(o.label)}</button>`).join("")}</div>`;
    $$("#modalBody [data-i]").forEach((b) => (b.onclick = () => { $("#modal").hidden = true; resolve(options[+b.dataset.i].value); }));
    const box = $("#modalActions");
    box.innerHTML = "";
    const c = document.createElement("button");
    c.className = "btn";
    c.textContent = "Cancel";
    c.onclick = () => { $("#modal").hidden = true; resolve(null); };
    box.appendChild(c);
    $("#modal").hidden = false;
  });
}

export function bearing(lon1, lat1, lon2, lat2) {
  const toR = Math.PI / 180, toD = 180 / Math.PI;
  const y = Math.sin((lon2 - lon1) * toR) * Math.cos(lat2 * toR);
  const x = Math.cos(lat1 * toR) * Math.sin(lat2 * toR) - Math.sin(lat1 * toR) * Math.cos(lat2 * toR) * Math.cos((lon2 - lon1) * toR);
  return (Math.atan2(y, x) * toD + 360) % 360;
}
export function cardinal(deg) {
  return ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"][Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
}

// ---------------------------------------------------------------- Google encoded polyline (precision 5)
export function encodePolyline(coords) { // [[lon,lat],...]
  let out = "", plat = 0, plon = 0;
  const enc = (v) => { v = v < 0 ? ~(v << 1) : v << 1; let s = ""; while (v >= 0x20) { s += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
  for (const [lon, lat] of coords) {
    const la = Math.round(lat * 1e5), lo = Math.round(lon * 1e5);
    out += enc(la - plat) + enc(lo - plon);
    plat = la; plon = lo;
  }
  return out;
}
export function decodePolyline(str) {
  const pts = [];
  let i = 0, lat = 0, lon = 0;
  const dec = () => { let r = 0, sh = 0, b; do { b = str.charCodeAt(i++) - 63; r |= (b & 0x1f) << sh; sh += 5; } while (b >= 0x20); return r & 1 ? ~(r >> 1) : r >> 1; };
  while (i < str.length) { lat += dec(); lon += dec(); pts.push([lon / 1e5, lat / 1e5]); }
  return pts;
}
// Douglas-Peucker simplification on [lon,lat] in metres (equirectangular), to at most maxPts points
export function simplifyPath(pts, maxPts = 300) {
  if (pts.length <= maxPts) return pts;
  const lat0 = pts[0][1] * Math.PI / 180, kx = 111320 * Math.cos(lat0), ky = 110540;
  const P = pts.map((p) => [p[0] * kx, p[1] * ky]);
  const dist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const l = dx * dx + dy * dy; let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const run = (tol) => {
    const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1;
    const stack = [[0, P.length - 1]];
    while (stack.length) {
      const [a, b] = stack.pop(); let md = 0, mi = -1;
      for (let i = a + 1; i < b; i++) { const d = dist(P[i], P[a], P[b]); if (d > md) { md = d; mi = i; } }
      if (md > tol && mi > 0) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
    }
    return pts.filter((_, i) => keep[i]);
  };
  let tol = 1, r = run(tol);
  while (r.length > maxPts && tol < 1e6) { tol *= 1.6; r = run(tol); }
  return r;
}
// Coordinates inside a Google / Apple Maps link
export function coordsFromMapsUrl(s) {
  const t = decodeURIComponent(String(s));
  const pats = [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /@(-?\d+\.\d+),(-?\d+\.\d+)/, /[?&](?:q|ll|query|destination|daddr|center|sll)=(?:loc:)?(-?\d+\.?\d*)\s*,\s*\+?(-?\d+\.?\d*)/i, /\/(?:search|place|dir)\/(-?\d+\.\d+),\s*\+?(-?\d+\.\d+)/];
  for (const re of pats) { const m = t.match(re); if (m) { const lat = +m[1], lon = +m[2]; if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return { lat, lon }; } }
  return null;
}
