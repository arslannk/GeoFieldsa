// Map symbol icon library (drawn for GeoField, 24×24 grid). Each icon is SVG body markup using
// `currentColor`; it is rendered as a picture marker in three styles: pin (Google-like), badge, plain.
import { esc } from "./util.js";

export const ICON_GROUPS = [
  ["General", ["dot", "star", "flag", "pin", "info", "warning", "check", "cross", "question", "heart"]],
  ["Buildings", ["home", "building", "factory", "mosque", "school", "hospital", "shop", "office", "tower", "warehouse"]],
  ["Nature / desert", ["tree", "palm", "mountain", "water", "well", "wadi", "sand", "rock", "fire", "camp"]],
  ["Transport", ["car", "truck", "fuel", "parking", "road", "bridge", "airport", "gate", "helipad", "boat"]],
  ["Survey / utility", ["benchmark", "survey", "camera", "antenna", "power", "pipe", "oil", "valve", "solar", "drone"]],
  ["People / services", ["people", "person", "police", "phone", "wifi", "food", "toilet", "medical", "info2", "box"]],
];
const S = 'fill="currentColor"';
const L = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const L3 = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
export const ICONS = {
  dot: { n: "Dot", s: `<circle cx="12" cy="12" r="6" ${S}/>` },
  star: { n: "Star", s: `<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.1l-5.9 3.2 1.3-6.5-4.9-4.5 6.6-.8z" ${S}/>` },
  flag: { n: "Flag", s: `<path d="M6 21V3" ${L}/><path d="M7 4h11l-2.5 4L18 12H7z" ${S}/>` },
  pin: { n: "Pin", s: `<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" ${S}/><circle cx="12" cy="9" r="2.6" fill="#fff"/>` },
  info: { n: "Info", s: `<circle cx="12" cy="12" r="9.5" ${S}/><rect x="10.8" y="10.5" width="2.4" height="7" rx="1" fill="#fff"/><circle cx="12" cy="7.3" r="1.5" fill="#fff"/>` },
  warning: { n: "Warning", s: `<path d="M12 2.8L22.5 21H1.5z" ${S}/><rect x="10.9" y="9" width="2.2" height="6.5" rx="1" fill="#fff"/><circle cx="12" cy="18" r="1.3" fill="#fff"/>` },
  check: { n: "Done", s: `<circle cx="12" cy="12" r="9.5" ${S}/><path d="M7.5 12.3l3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` },
  cross: { n: "Problem", s: `<circle cx="12" cy="12" r="9.5" ${S}/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` },
  question: { n: "Unknown", s: `<circle cx="12" cy="12" r="9.5" ${S}/><path d="M9.4 9.3a2.7 2.7 0 1 1 3.6 2.6c-.7.3-1 .8-1 1.5v.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.3" r="1.3" fill="#fff"/>` },
  heart: { n: "Favourite", s: `<path d="M12 20.5S3 15 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 6-9 11.5-9 11.5z" ${S}/>` },
  home: { n: "House", s: `<path d="M3 11.5L12 4l9 7.5V21h-6v-6H9v6H3z" ${S}/>` },
  building: { n: "Building", s: `<path d="M5 21V3h10v5h4v13z" ${S}/><path d="M8 6h2M8 10h2M8 14h2M12 6h0M12 10h1M12 14h1M16 12h1M16 16h1" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>` },
  factory: { n: "Factory", s: `<path d="M2 21V10l6 3.5V10l6 3.5V5h3v3h3v13z" ${S}/>` },
  mosque: { n: "Mosque", s: `<path d="M5 21v-7a5 5 0 0 1 10 0v7z" ${S}/><path d="M10 6.5v2.4" ${L}/><rect x="17" y="6" width="3" height="15" ${S}/><path d="M18.5 3l1.5 3h-3z" ${S}/>` },
  school: { n: "School", s: `<path d="M12 4L1.5 9 12 14l10.5-5z" ${S}/><path d="M6 11.5V16c2 2.3 10 2.3 12 0v-4.5L12 14.5z" ${S}/>` },
  hospital: { n: "Hospital", s: `<rect x="3" y="3" width="18" height="18" rx="3" ${S}/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` },
  shop: { n: "Shop", s: `<path d="M3 9l2-5h14l2 5c0 1.6-1.3 2.5-2.6 2.5S16 10.6 16 9c0 1.6-1.4 2.5-2 2.5S12 10.6 12 9c0 1.6-1.3 2.5-2 2.5S8 10.6 8 9c0 1.6-1.4 2.5-2.5 2.5S3 10.6 3 9z" ${S}/><path d="M5 13v8h14v-8" ${S}/>` },
  office: { n: "Office", s: `<rect x="3" y="7" width="18" height="13" rx="2" ${S}/><path d="M9 7V5h6v2" ${L}/><path d="M3 12h18" stroke="#fff" stroke-width="1.6"/>` },
  tower: { n: "Tower", s: `<path d="M9 21l2-15h2l2 15z" ${S}/><path d="M8 6h8l-1-3H9z" ${S}/><path d="M6 21h12" ${L}/>` },
  warehouse: { n: "Warehouse", s: `<path d="M2 21V9l10-5 10 5v12h-3v-9H5v9z" ${S}/><path d="M7 15h10M7 18h10" ${L}/>` },
  tree: { n: "Tree", s: `<circle cx="12" cy="9" r="6.5" ${S}/><rect x="11" y="13" width="2" height="8" ${S}/>` },
  palm: { n: "Palm", s: `<path d="M12 9c-1-3-4-4.5-7-3.5 2 0 4 1.2 5 3-2.5-.6-5 .4-6.5 2.5C6 10 8.5 9.6 11 10.3 10 14 10 18 11 21h2c-1-3-1-7 0-10.7 2.5-.7 5-.3 7.5 1.2-1.5-2.1-4-3.1-6.5-2.5 1-1.8 3-3 5-3-3-1-6 .5-7 3.5z" ${S}/>` },
  mountain: { n: "Mountain", s: `<path d="M1.5 20L9 6l4 7 2.5-4L22.5 20z" ${S}/>` },
  water: { n: "Water", s: `<path d="M12 2.5S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z" ${S}/>` },
  well: { n: "Well", s: `<ellipse cx="12" cy="15" rx="8" ry="3" ${S}/><path d="M4 15v4c0 1.7 3.6 3 8 3s8-1.3 8-3v-4" ${S}/><path d="M5 12V5h14v7M3.5 5h17" ${L}/><path d="M12 5v6" ${L}/>` },
  wadi: { n: "Wadi", s: `<path d="M2 7c3-2 5 2 8 0s5-2 7 0 4 0 5-1M2 12c3-2 5 2 8 0s5-2 7 0 4 0 5-1M2 17c3-2 5 2 8 0s5-2 7 0 4 0 5-1" ${L3}/>` },
  sand: { n: "Dune", s: `<path d="M1.5 19c3-6 7-9 11-9 3.5 0 6.5 2.5 10 9z" ${S}/><path d="M7 19c2-3.5 4.5-5.5 7.5-6" fill="none" stroke="#fff" stroke-width="1.4"/>` },
  rock: { n: "Rock", s: `<path d="M3 19l2.5-8 5-4 5 2 4 4 1.5 6z" ${S}/>` },
  fire: { n: "Fire", s: `<path d="M12 22c-4.4 0-7-3-7-6.5 0-4 3.5-6 4-10 2.5 1.5 4 4 4 6.5 1-1 1.5-2.5 1.5-4 2.5 2 4.5 5 4.5 7.5 0 3.5-2.6 6.5-7 6.5z" ${S}/>` },
  camp: { n: "Camp / tent", s: `<path d="M12 3.5L2 20.5h20z" ${S}/><path d="M12 11l-3.5 9.5h7z" fill="#fff"/>` },
  car: { n: "Car", s: `<path d="M4 16v-4l2-5h12l2 5v4z" ${S}/><circle cx="7.5" cy="17" r="2.2" ${S}/><circle cx="16.5" cy="17" r="2.2" ${S}/><path d="M7 11.5l1.2-3h7.6l1.2 3z" fill="#fff"/>` },
  truck: { n: "Truck", s: `<path d="M2 6h12v10H2zM14 9h4l3 4v3h-7z" ${S}/><circle cx="6" cy="17.5" r="2.2" ${S}/><circle cx="17" cy="17.5" r="2.2" ${S}/>` },
  fuel: { n: "Fuel", s: `<path d="M4 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17z" ${S}/><rect x="6" y="5.5" width="6" height="4.5" fill="#fff"/><path d="M14 9h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3" ${L}/>` },
  parking: { n: "Parking", s: `<rect x="3" y="3" width="18" height="18" rx="3" ${S}/><path d="M9.5 17V7h3.3a3 3 0 0 1 0 6H9.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` },
  road: { n: "Road", s: `<path d="M8 3L3 21h7.5l.5-4h2l.5 4H21L16 3h-3l.3 3h-2.6L11 3z" ${S}/><path d="M11.3 10h1.4l.3 3h-2z" fill="#fff"/>` },
  bridge: { n: "Bridge", s: `<path d="M2 8h20v3H2z" ${S}/><path d="M4 11v9M20 11v9M4 20c0-5 4-8 8-8s8 3 8 8" ${L}/>` },
  airport: { n: "Airport", s: `<path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-6z" ${S}/>` },
  gate: { n: "Gate / checkpoint", s: `<rect x="2" y="4" width="4" height="17" ${S}/><path d="M6 8h16v4H6z" ${S}/><path d="M10 8l3 4M15 8l3 4" stroke="#fff" stroke-width="1.8"/>` },
  helipad: { n: "Helipad", s: `<circle cx="12" cy="12" r="9.5" ${S}/><path d="M8.5 7.5v9M15.5 7.5v9M8.5 12h7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` },
  boat: { n: "Boat", s: `<path d="M2 15h20l-3 5H5z" ${S}/><path d="M12 3v11M12 4l6 9h-6" ${S}/>` },
  benchmark: { n: "Benchmark", s: `<path d="M12 2.5L22 20H2z" ${S}/><circle cx="12" cy="14" r="2.5" fill="#fff"/>` },
  survey: { n: "Survey point", s: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3.2" ${S}/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" ${L}/>` },
  camera: { n: "Camera / CCTV", s: `<path d="M3 7h4l2-2.5h6L17 7h4v12H3z" ${S}/><circle cx="12" cy="12.5" r="3.6" fill="#fff"/>` },
  antenna: { n: "Antenna", s: `<path d="M12 10l-5 11M12 10l5 11M8.5 17.5h7" ${L}/><circle cx="12" cy="9" r="2" ${S}/><path d="M7.5 4.5a6.4 6.4 0 0 0 0 9M16.5 4.5a6.4 6.4 0 0 1 0 9" ${L}/>` },
  power: { n: "Power", s: `<path d="M13.5 2L4.5 13.5H11L9.5 22l10-12h-7z" ${S}/>` },
  pipe: { n: "Pipeline", s: `<path d="M2 9h12a4 4 0 0 1 4 4v9h-5v-8H2z" ${S}/><rect x="1" y="7.5" width="2" height="8" ${S}/>` },
  oil: { n: "Oil / gas", s: `<path d="M12 2L6.5 21h2.2l1-4h4.6l1 4h2.2zM10.3 14.5l1.7-7 1.7 7z" ${S}/><path d="M4 21h16" ${L}/>` },
  valve: { n: "Valve", s: `<path d="M2 8l9 4-9 4zM22 8l-9 4 9 4z" ${S}/><path d="M12 12V5M8.5 4h7" ${L}/>` },
  solar: { n: "Solar", s: `<path d="M4 18l3-10h14l-3 10z" ${S}/><path d="M8.5 11h11M7.5 14.5h11M12 8l-2 10M16 8l-2 10" stroke="#fff" stroke-width="1.2"/><path d="M11 18v3M7 21h8" ${L}/>` },
  drone: { n: "Drone", s: `<rect x="9" y="9" width="6" height="6" rx="1.5" ${S}/><path d="M9 9L5.5 5.5M15 9l3.5-3.5M9 15l-3.5 3.5M15 15l3.5 3.5" ${L}/><circle cx="5" cy="5" r="2.5" ${S}/><circle cx="19" cy="5" r="2.5" ${S}/><circle cx="5" cy="19" r="2.5" ${S}/><circle cx="19" cy="19" r="2.5" ${S}/>` },
  people: { n: "People", s: `<circle cx="8" cy="7.5" r="3" ${S}/><circle cx="16.5" cy="8.5" r="2.5" ${S}/><path d="M2 20c0-4 2.7-7 6-7s6 3 6 7zM13 20c.2-2.5-.4-4.6-1.5-6 1.4-1 2.8-1.3 5-1 2.9.4 5.5 3 5.5 7z" ${S}/>` },
  person: { n: "Person", s: `<circle cx="12" cy="6.5" r="3.5" ${S}/><path d="M5 21c0-5 3-8.5 7-8.5s7 3.5 7 8.5z" ${S}/>` },
  police: { n: "Police / security", s: `<path d="M12 2l8.5 3.5V11c0 5-3.6 9.5-8.5 11-4.9-1.5-8.5-6-8.5-11V5.5z" ${S}/><path d="M12 7l1.3 2.7 3 .4-2.2 2.1.5 3L12 13.8l-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#fff"/>` },
  phone: { n: "Phone / signal", s: `<path d="M6.5 2.5l3 4-2 2.5a12 12 0 0 0 7.5 7.5l2.5-2 4 3-1.5 3.5c-8.5.5-17-8-16.5-16.5z" ${S}/>` },
  wifi: { n: "Network", s: `<path d="M2 9a14.5 14.5 0 0 1 20 0M5.2 12.4a10 10 0 0 1 13.6 0M8.5 15.7a5.3 5.3 0 0 1 7 0" ${L3}/><circle cx="12" cy="19.5" r="2" ${S}/>` },
  food: { n: "Food", s: `<path d="M6 2v8a2 2 0 0 0 2 2v10M4 2v6M8 2v6M17 22V2c-2.5 1.5-4 4.5-4 9h4" ${L}/>` },
  toilet: { n: "Toilet / WC", s: `<rect x="2.5" y="3" width="19" height="18" rx="3" ${S}/><path d="M6 8l1.5 8 1.5-5 1.5 5L12 8M15 8.5a2.5 2.5 0 1 0 0 7h2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>` },
  medical: { n: "First aid", s: `<circle cx="12" cy="12" r="10" ${S}/><path d="M12 6.5v11M6.5 12h11" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>` },
  info2: { n: "Notice", s: `<rect x="3" y="3" width="18" height="15" rx="2" ${S}/><path d="M9 18l3 4 3-4" ${S}/><path d="M7.5 8h9M7.5 12h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` },
  box: { n: "Storage / cache", s: `<path d="M12 2l9 4.5v11L12 22l-9-4.5v-11z" ${S}/><path d="M3.5 7L12 11.5 20.5 7M12 11.5V21" fill="none" stroke="#fff" stroke-width="1.4"/>` },
};
export const ICON_STYLES = [["pin", "Pin"], ["badge", "Badge"], ["plain", "Sirf icon"]];

function lum(hex) {
  const h = String(hex || "#000").replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}
// full SVG markup for an icon in a style
export function iconSvg(key, color = "#e11d48", style = "pin", px = 48) {
  const ic = ICONS[key] || ICONS.dot;
  const fg = lum(color) > 0.72 ? "#1f2937" : "#ffffff";
  const c = esc(color);
  if (style === "plain") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="-2 -2 28 28"><g color="#ffffff" stroke="#ffffff" stroke-width="3.2" stroke-linejoin="round" opacity=".95">${ic.s.replace(/fill="#fff"/g, 'fill="#ffffff"')}</g><g color="${c}">${ic.s}</g></svg>`;
  }
  const inner = `<g transform="translate(6 6) scale(.5)" color="${fg}">${ic.s.replace(/fill="#fff"/g, `fill="${c}"`).replace(/stroke="#fff"/g, `stroke="${c}"`)}</g>`;
  if (style === "badge") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="${c}" stroke="#fff" stroke-width="1.6"/>${inner}</svg>`;
  }
  // pin: teardrop, tip at the bottom centre
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${Math.round(px * 1.33)}" viewBox="0 0 24 32"><path d="M12 31s-10.5-11.2-10.5-19a10.5 10.5 0 0 1 21 0C22.5 19.8 12 31 12 31z" fill="${c}" stroke="#fff" stroke-width="1.4"/>${inner}</svg>`;
}
const urlCache = new Map();
export function iconDataUrl(key, color, style) {
  const k = `${key}|${color}|${style}`;
  if (!urlCache.has(k)) urlCache.set(k, `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(iconSvg(key, color, style, 64))))}`);
  return urlCache.get(k);
}
// ArcGIS picture-marker symbol (size in px of the icon's width)
export function iconSymbol(key, color, style = "pin", size = 26) {
  const pin = style === "pin";
  return {
    type: "picture-marker",
    url: iconDataUrl(key, color, style),
    width: size * 0.75, height: (pin ? size * 1.33 : size) * 0.75, // px → pt
    yoffset: pin ? size * 0.66 * 0.75 : 0,
  };
}
export function iconImg(key, color = "#e11d48", style = "pin", px = 26) {
  return `<img class="ico-img" alt="" src="${iconDataUrl(key, color, style)}" style="width:${px}px;height:${style === "pin" ? Math.round(px * 1.33) : px}px" />`;
}
// picker grid (returns HTML); data-ico attribute on each cell
export function iconPickerHtml(selected, color = "#e11d48", style = "badge") {
  return ICON_GROUPS.map(([g, keys]) => `
    <div class="ico-group">${esc(g)}</div>
    <div class="ico-grid">${keys.map((k) => `<button type="button" class="ico-cell ${k === selected ? "on" : ""}" data-ico="${k}" title="${esc(ICONS[k].n)}">${iconImg(k, color, style === "pin" ? "badge" : style, 30)}<span>${esc(ICONS[k].n)}</span></button>`).join("")}</div>`).join("");
}
export const QUICK_COLORS = ["#e11d48", "#f97316", "#eab308", "#16a34a", "#0d9488", "#2563eb", "#7c3aed", "#db2777", "#78350f", "#334155", "#000000", "#ffffff"];
