// Weather: small chip on the map (current conditions, like Google Maps) → tap for today's hours and
// the 7-day forecast. Data: Open-Meteo (no key) + Open-Meteo air quality (dust, important in the desert).
// The last forecast is cached, so the chip and sheet still work offline (marked with its age).
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils.js";
import { S, showSheet, toGeo } from "./state.js";
import { db } from "./db.js";
import { $, esc, toast, cardinal, haversine } from "./util.js";

const FC_URL = "https://api.open-meteo.com/v1/forecast";
const AQ_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const REFRESH_MS = 20 * 60 * 1000;
const MOVE_KM = 25;
let wx = null;        // { lat, lon, t, data, aq, place }
let loading = null;

// ---------------------------------------------------------------- icons (drawn for GeoField)
const SUN = (cx = 12, cy = 12, r = 4.2) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f59e0b"/><g stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180); return `<line x1="${cx + c * (r + 2)}" y1="${cy + s * (r + 2)}" x2="${cx + c * (r + 4.2)}" y2="${cy + s * (r + 4.2)}"/>`; }).join("")}</g>`;
const MOON = (cx = 12, cy = 12) => `<path d="M${cx + 3.5} ${cy + 4.5}A6.5 6.5 0 0 1 ${cx - 1.5} ${cy - 6.5} 6.5 6.5 0 1 0 ${cx + 3.5} ${cy + 4.5}z" fill="#94a3b8"/>`;
const CLOUD = (fill = "#cbd5e1", dy = 0) => `<path d="M7 ${19 + dy}h10.5a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6-1.2A4.6 4.6 0 0 0 7 ${19 + dy}z" fill="${fill}" stroke="#fff" stroke-width=".8"/>`;
const DROPS = (n = 3, col = "#2563eb") => [8, 12, 16].slice(0, n).map((x) => `<path d="M${x} 20.5l-1.2 2.6" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`).join("");
export function wxIcon(code, isDay = 1, px = 22) {
  let body;
  const sunOrMoon = isDay ? SUN(9, 8, 3.4) : MOON(9, 9);
  if (code === 0) body = isDay ? SUN() : MOON();
  else if (code === 1 || code === 2) body = `${sunOrMoon}${CLOUD("#e2e8f0", -1)}`;
  else if (code === 3) body = `${CLOUD("#cbd5e1", -4).replace("M7 15", "M5 15")}${CLOUD("#94a3b8", -1)}`;
  else if (code === 45 || code === 48) body = `${CLOUD("#cbd5e1", -4)}<g stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round"><line x1="4" y1="18" x2="20" y2="18"/><line x1="6" y1="21" x2="18" y2="21"/></g>`;
  else if (code >= 51 && code <= 57) body = `${CLOUD("#cbd5e1", -3)}${DROPS(2, "#60a5fa")}`;
  else if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) body = `${CLOUD("#94a3b8", -3)}${DROPS(3)}`;
  else if ((code >= 71 && code <= 77) || code === 85 || code === 86) body = `${CLOUD("#cbd5e1", -3)}<g fill="#60a5fa">${[8, 12, 16].map((x) => `<circle cx="${x}" cy="21.5" r="1.2"/>`).join("")}</g>`;
  else if (code >= 95) body = `${CLOUD("#64748b", -3)}<path d="M12.5 15.5l-2.5 4h2.5l-1.5 4 4-5.5h-2.6l1.6-2.5z" fill="#f59e0b"/>`;
  else body = SUN();
  return `<svg class="wx-ico" viewBox="0 0 24 24" style="width:${px}px;height:${px}px" aria-hidden="true">${body}</svg>`;
}
export function dustIcon(px = 22) {
  return `<svg class="wx-ico" viewBox="0 0 24 24" style="width:${px}px;height:${px}px"><g stroke="#b45309" stroke-width="2" stroke-linecap="round" fill="none"><path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 13h16a3 3 0 1 1-3 3"/><path d="M3 18h8"/></g><g fill="#d97706"><circle cx="20" cy="7" r="1"/><circle cx="17" cy="10" r=".8"/><circle cx="21" cy="12" r=".7"/></g></svg>`;
}
const WMO = {
  0: "Saaf aasman", 1: "Zyada tar saaf", 2: "Thore baadal", 3: "Baadal", 45: "Dhund (fog)", 48: "Jamne wali dhund",
  51: "Halki boonda-baandi", 53: "Boonda-baandi", 55: "Tez boonda-baandi", 56: "Jamne wali boonda-baandi", 57: "Jamne wali boonda-baandi",
  61: "Halki baarish", 63: "Baarish", 65: "Tez baarish", 66: "Jamne wali baarish", 67: "Jamne wali tez baarish",
  71: "Halki barf", 73: "Barf", 75: "Tez barf", 77: "Barf ke daane", 80: "Halki bauchhar", 81: "Bauchhar", 82: "Shadeed bauchhar",
  85: "Barf ki bauchhar", 86: "Tez barf ki bauchhar", 95: "Toofan / bijli", 96: "Toofan + ole", 99: "Toofan + tez ole",
};
const desc = (c) => WMO[c] ?? "—";
function dustLevel(ug) {
  if (ug == null) return null;
  if (ug < 50) return { t: "Saaf", c: "#16a34a" };
  if (ug < 150) return { t: "Thori gard", c: "#ca8a04" };
  if (ug < 400) return { t: "Gard (dust)", c: "#ea580c" };
  if (ug < 1000) return { t: "Tez gard — nazar kam", c: "#dc2626" };
  return { t: "Gard ka toofan", c: "#7f1d1d" };
}
function aqiLevel(a) {
  if (a == null) return null;
  return a <= 50 ? { t: "Achhi", c: "#16a34a" } : a <= 100 ? { t: "Theek", c: "#ca8a04" } : a <= 150 ? { t: "Hassas logon ke liye nuqsandeh", c: "#ea580c" }
    : a <= 200 ? { t: "Nuqsandeh", c: "#dc2626" } : a <= 300 ? { t: "Bohat nuqsandeh", c: "#7c3aed" } : { t: "Khatarnak", c: "#7f1d1d" };
}
const uvLevel = (u) => (u == null ? "" : u < 3 ? "Kam" : u < 6 ? "Darmiyana" : u < 8 ? "Zyada" : u < 11 ? "Bohat zyada" : "Shadeed");

// ---------------------------------------------------------------- data
function where() {
  const g = S.gps?.last;
  if (g && Date.now() - (g.t || 0) < 10 * 60 * 1000) return { lat: g.lat, lon: g.lon, src: "gps" };
  const c = S.view?.center ? toGeo(S.view.center) : null;
  return c ? { lat: c.y, lon: c.x, src: "map" } : null;
}
async function getJson(url, ms = 12000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, cache: "no-store" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}
async function fetchWeather(lat, lon) {
  const p = new URLSearchParams({
    latitude: lat.toFixed(4), longitude: lon.toFixed(4), timezone: "auto", forecast_days: "7", wind_speed_unit: "kmh",
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,cloud_cover,surface_pressure,visibility",
    hourly: "temperature_2m,weather_code,precipitation_probability,wind_speed_10m,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,uv_index_max,sunrise,sunset",
  });
  const data = await getJson(`${FC_URL}?${p}`);
  let aq = null;
  try {
    const q = new URLSearchParams({ latitude: lat.toFixed(4), longitude: lon.toFixed(4), timezone: "auto", current: "dust,pm10,us_aqi", hourly: "dust", forecast_days: "5" });
    aq = await getJson(`${AQ_URL}?${q}`, 9000);
  } catch (e) { console.warn("air quality", e.message); }
  return { data, aq };
}
export async function refreshWeather({ force = false } = {}) {
  const loc = where();
  if (!loc) return wx;
  const fresh = wx && Date.now() - wx.t < REFRESH_MS && haversine(wx.lon, wx.lat, loc.lon, loc.lat) < MOVE_KM * 1000;
  if (fresh && !force) return wx;
  if (!navigator.onLine) return wx;
  if (loading) return loading;
  loading = (async () => {
    try {
      const { data, aq } = await fetchWeather(loc.lat, loc.lon);
      wx = { lat: loc.lat, lon: loc.lon, src: loc.src, t: Date.now(), data, aq, place: null };
      await db.kvSet("wx.last", wx);
      paintChip();
      placeName(wx);
    } catch (e) { console.warn("weather", e.message); }
    finally { loading = null; }
    return wx;
  })();
  return loading;
}
async function placeName(w) {
  try {
    const { reverseGeocode } = await import("./search.js");
    const r = await reverseGeocode(w.lon, w.lat);
    const nm = typeof r === "string" ? r : r?.city || r?.name || r?.label || r?.address;
    if (nm && wx === w) { w.place = String(nm).split(",").slice(0, 2).join(","); await db.kvSet("wx.last", w); }
  } catch { /* name is optional */ }
}

// ---------------------------------------------------------------- chip
function paintChip() {
  const chip = $("#wxChip");
  if (!chip) return;
  const c = wx?.data?.current;
  if (!c) { chip.hidden = true; return; }
  chip.hidden = false;
  const old = Date.now() - wx.t > 3 * 3600 * 1000;
  const dust = wx.aq?.current?.dust;
  const dl = dustLevel(dust);
  // the dust model (CAMS) often over-estimates over Arabia: flag dust on the chip only when the
  // forecast visibility agrees that it is actually dusty
  const dusty = dl && dust >= 150 && c.visibility != null && c.visibility < 5000;
  chip.innerHTML = `${wxIcon(c.weather_code, c.is_day, 20)}<b>${Math.round(c.temperature_2m)}°</b>${dusty ? dustIcon(16) : ""}${old ? '<span class="wx-old">•</span>' : ""}`;
  chip.title = `${desc(c.weather_code)} • ${Math.round(c.temperature_2m)}°C${old ? " (purana data)" : ""}`;
  chip.classList.toggle("stale", old);
}
export async function initWeather() {
  const chip = $("#wxChip");
  if (!chip) return;
  wx = await db.kvGet("wx.last", null);
  paintChip();
  chip.onclick = () => openWeather();
  const view = S.mapView || S.view;
  if (view) {
    await reactiveUtils.whenOnce(() => view.ready).catch(() => {});
    let tm;
    reactiveUtils.watch(() => view.stationary && view.center, (st) => { if (!st) return; clearTimeout(tm); tm = setTimeout(() => refreshWeather(), 1500); });
  }
  refreshWeather();
  setInterval(() => document.visibilityState === "visible" && refreshWeather(), 5 * 60 * 1000);
  window.addEventListener("online", () => refreshWeather());
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && refreshWeather());
}

// ---------------------------------------------------------------- detail sheet
const dayName = (iso, i) => (i === 0 ? "Aaj" : i === 1 ? "Kal" : new Date(`${iso}T12:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }));
const hhmm = (iso) => (iso ? iso.slice(11, 16) : "—");
const arrow = (deg, px = 14) => `<svg class="wx-ico" viewBox="0 0 24 24" style="width:${px}px;height:${px}px;transform:rotate(${(deg + 180) % 360}deg);vertical-align:-2px"><path d="M12 3l6 16-6-4-6 4z" fill="currentColor"/></svg>`;
export async function openWeather() {
  if (!wx) wx = await db.kvGet("wx.last", null);
  const busy = !wx?.data;
  if (busy) {
    showSheet({ title: "Mausam", html: `<div class="muted">${navigator.onLine ? "Mausam la rahe hain…" : "Internet nahi aur pehle ka data bhi nahi."}</div>` });
    if (!navigator.onLine) return;
    await refreshWeather({ force: true });
    if (!wx?.data) return showSheet({ title: "Mausam", html: `<div class="muted">Mausam ka data nahi mila. Thori der baad koshish karein.</div>` });
  } else if (navigator.onLine && Date.now() - wx.t > REFRESH_MS) refreshWeather({ force: true }).then(() => $("#wxSheet") && openWeather());

  const d = wx.data, c = d.current, dl = d.daily, h = d.hourly;
  const ageMin = Math.round((Date.now() - wx.t) / 60000);
  const dust = wx.aq?.current?.dust, aqi = wx.aq?.current?.us_aqi, pm10 = wx.aq?.current?.pm10;
  const dlv = dustLevel(dust), alv = aqiLevel(aqi);
  // hourly: from the current hour, next 24 h
  const nowIdx = Math.max(0, (h.time || []).findIndex((t) => t >= (c.time || "").slice(0, 13)));
  const hours = (h.time || []).slice(nowIdx, nowIdx + 24).map((t, k) => ({ t, temp: h.temperature_2m[nowIdx + k], code: h.weather_code[nowIdx + k], pp: h.precipitation_probability?.[nowIdx + k], day: h.is_day?.[nowIdx + k] ?? 1 }));
  const tMin = Math.min(...dl.temperature_2m_min), tMax = Math.max(...dl.temperature_2m_max);
  // dust peak per day (µg/m³) from the hourly air-quality forecast
  const dustDay = {};
  (wx.aq?.hourly?.time || []).forEach((t, i) => { const k = t.slice(0, 10), v = wx.aq.hourly.dust[i]; if (v != null) dustDay[k] = Math.max(dustDay[k] ?? 0, v); });
  showSheet({
    title: "Mausam",
    tall: true,
    html: `
      <div id="wxSheet">
      <div class="wx-now">
        ${wxIcon(c.weather_code, c.is_day, 64)}
        <div><div class="wx-temp">${Math.round(c.temperature_2m)}°<small>C</small></div>
          <div class="wx-desc">${esc(desc(c.weather_code))}</div>
          <div class="muted">Mehsoos: ${Math.round(c.apparent_temperature)}° • Aaj ${Math.round(dl.temperature_2m_max[0])}° / ${Math.round(dl.temperature_2m_min[0])}°</div></div>
      </div>
      <div class="muted" style="margin:4px 0 8px">📍 ${esc(wx.place || `${wx.lat.toFixed(4)}, ${wx.lon.toFixed(4)}`)} (${wx.src === "gps" ? "aap ki GPS location" : "map center"}) • ${ageMin < 2 ? "abhi update hua" : `${ageMin} min pehle`}${navigator.onLine ? "" : " • offline (pehle ka data)"}</div>
      <div class="wx-grid">
        <div><span>Hawa</span><b>${arrow(c.wind_direction_10m)} ${Math.round(c.wind_speed_10m)} km/h ${cardinal(c.wind_direction_10m)}</b><small>Jhonke ${Math.round(c.wind_gusts_10m)} km/h</small></div>
        <div><span>Nami (humidity)</span><b>${Math.round(c.relative_humidity_2m)}%</b><small>Baadal ${Math.round(c.cloud_cover ?? 0)}%</small></div>
        <div><span>Gard / dust (model andaza)</span><b style="color:${dlv?.c || "inherit"}">${dust != null ? `${Math.round(dust)} µg/m³` : "—"}</b><small>${esc(dlv?.t || "data nahi")}</small></div>
        <div><span>Hawa ka mayar (US AQI, model)</span><b style="color:${alv?.c || "inherit"}">${aqi != null ? Math.round(aqi) : "—"}</b><small>${esc(alv?.t || "")}${pm10 != null ? ` • PM10 ${Math.round(pm10)}` : ""}</small></div>
        <div><span>UV (aaj max)</span><b>${dl.uv_index_max?.[0] != null ? dl.uv_index_max[0].toFixed(1) : "—"}</b><small>${uvLevel(dl.uv_index_max?.[0])}</small></div>
        <div><span>Visibility</span><b>${c.visibility != null ? (c.visibility >= 10000 ? "10+ km" : `${(c.visibility / 1000).toFixed(1)} km`) : "—"}</b><small>Pressure ${c.surface_pressure != null ? Math.round(c.surface_pressure) : "—"} hPa</small></div>
        <div><span>Sooraj nikle</span><b>${hhmm(dl.sunrise?.[0])}</b><small>Doobe ${hhmm(dl.sunset?.[0])}</small></div>
        <div><span>Baarish (aaj)</span><b>${dl.precipitation_probability_max?.[0] ?? 0}%</b><small>${(dl.precipitation_sum?.[0] ?? 0).toFixed(1)} mm</small></div>
      </div>
      <div class="sec">Agle 24 ghante</div>
      <div class="wx-hours">${hours.map((x, i) => `<div class="wx-h"><span>${i === 0 ? "Ab" : hhmm(x.t)}</span>${wxIcon(x.code, x.day, 26)}<b>${Math.round(x.temp)}°</b>${x.pp ? `<small>💧${x.pp}%</small>` : "<small>&nbsp;</small>"}</div>`).join("")}</div>
      <div class="sec">7 din</div>
      <div class="wx-days">${dl.time.map((t, i) => {
        const lo = dl.temperature_2m_min[i], hi = dl.temperature_2m_max[i];
        const left = ((lo - tMin) / Math.max(1, tMax - tMin)) * 100, width = ((hi - lo) / Math.max(1, tMax - tMin)) * 100;
        const dd = dustDay[t], ddl = dustLevel(dd);
        return `<div class="wx-d">
          <span class="wx-dn">${esc(dayName(t, i))}</span>
          ${wxIcon(dl.weather_code[i], 1, 28)}
          <span class="wx-pp">${dl.precipitation_probability_max?.[i] ? `💧${dl.precipitation_probability_max[i]}%` : ""}</span>
          <span class="wx-lo">${Math.round(lo)}°</span>
          <span class="wx-bar"><i style="left:${left}%;width:${Math.max(6, width)}%"></i></span>
          <span class="wx-hi">${Math.round(hi)}°</span>
          <span class="wx-wind">${arrow(dl.wind_direction_10m_dominant?.[i] ?? 0, 12)} ${Math.round(dl.wind_speed_10m_max[i])}<small>/${Math.round(dl.wind_gusts_10m_max?.[i] ?? 0)}</small></span>
          ${dd != null && dd >= 150 ? `<span class="wx-dust" style="color:${ddl.c}" title="${esc(ddl.t)}">${dustIcon(14)}</span>` : `<span class="wx-dust"></span>`}
        </div>`; }).join("")}</div>
      <div class="muted" style="margin-top:6px">Hawa: km/h (max / jhonke). ${dustIcon(12)} = model ke mutabiq us din gard (≥150 µg/m³).</div>
      <div class="note" style="margin-top:8px">Gard aur AQI ki values CAMS satellite/model ka andaza hain, zameeni sensor nahi. Arabia par ye model aksar zyada batata hai — asal halat ke liye visibility aur NCM ki warnings dekhein.</div>
      <div class="grid2" style="margin-top:12px">
        <button class="btn" id="wxHere">Map center ka mausam</button>
        <button class="btn" id="wxGps">Meri GPS location ka</button>
      </div>
      <div class="muted" style="margin-top:10px;font-size:11px">Weather data by <b>Open-Meteo.com</b> (CC BY 4.0) • Air quality: CAMS via Open-Meteo. Forecast hai — field ke faislon ke liye official NCM warnings bhi dekhein.</div>
      </div>`,
    bind: () => {
      $("#wxHere").onclick = async () => {
        const g = S.view?.center ? toGeo(S.view.center) : null;
        if (!g) return;
        if (!navigator.onLine) return toast("Internet nahi", true);
        $("#wxHere").textContent = "…";
        try { const { data, aq } = await fetchWeather(g.y, g.x); wx = { lat: g.y, lon: g.x, src: "map", t: Date.now(), data, aq, place: null }; await db.kvSet("wx.last", wx); paintChip(); await placeName(wx); openWeather(); }
        catch (e) { toast(`Mausam nahi mila: ${e.message}`, true); }
      };
      $("#wxGps").onclick = async () => {
        if (!navigator.onLine) return toast("Internet nahi", true);
        try {
          const { getCurrentFix } = await import("./gps.js");
          const f = await getCurrentFix();
          const { data, aq } = await fetchWeather(f.lat, f.lon);
          wx = { lat: f.lat, lon: f.lon, src: "gps", t: Date.now(), data, aq, place: null };
          await db.kvSet("wx.last", wx); paintChip(); await placeName(wx); openWeather();
        } catch (e) { toast(`GPS / mausam nahi mila: ${e.message || e}`, true); }
      };
    },
  });
}
