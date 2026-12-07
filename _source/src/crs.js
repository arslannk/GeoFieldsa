// Coordinate reference systems: catalogue (geographic + projected, incl. Saudi systems),
// projection with proj4, ESRI .prj WKT generation, MGRS, and coordinate formatting in any CRS.
import proj4 from "proj4";
import * as mgrsLib from "mgrs";

const AIN_EL_ABD = "+ellps=intl +towgs84=-143,-236,7,0,0,0,0";
const KSA = "+ellps=GRS80 +towgs84=0,0,0,0,0,0,0"; // KSA-GRF17 ≈ WGS 84 (sub-metre)
const utm = (zone, south, datum) => `+proj=utm +zone=${zone}${south ? " +south" : ""} ${datum} +units=m +no_defs`;

// geographic base definitions used for WKT generation
const GEOG = {
  wgs84: { name: "GCS_WGS_1984", datum: "D_WGS_1984", sph: ["WGS_1984", 6378137.0, 298.257223563] },
  ksa: { name: "GCS_KSA-GRF17", datum: "D_Kingdom_of_Saudi_Arabia_Geodetic_Reference_Frame_2017", sph: ["GRS_1980", 6378137.0, 298.257222101] },
  ain: { name: "GCS_Ain_el_Abd_1970", datum: "D_Ain_el_Abd_1970", sph: ["International_1924", 6378388.0, 297.0] },
  mtrf: { name: "GCS_MTRF-2000", datum: "D_Makkah_Tectonic_Reference_Frame_2000", sph: ["GRS_1980", 6378137.0, 298.257222101] },
};

export const CRS_LIST = [];
function add(code, name, group, def, wkt) { CRS_LIST.push({ code, name, group, def, wkt }); }
add(4326, "WGS 1984 (lat/lon)", "Geographic", "+proj=longlat +datum=WGS84 +no_defs", { geog: "wgs84" });
add(9333, "KSA-GRF17 (lat/lon)", "Geographic", `+proj=longlat ${KSA} +no_defs`, { geog: "ksa" });
add(4204, "Ain el Abd 1970 (lat/lon)", "Geographic", `+proj=longlat ${AIN_EL_ABD} +no_defs`, { geog: "ain" });
add(3857, "WGS 1984 Web Mercator", "Projected", "+proj=merc +a=6378137 +b=6378137 +lat_ts=0 +lon_0=0 +x_0=0 +y_0=0 +k=1 +units=m +nadgrids=@null +wktext +no_defs", { merc: true });
for (const z of [36, 37, 38, 39, 40]) add(9320 + z, `KSA-GRF17 / UTM zone ${z}N`, "Saudi (KSA-GRF17)", utm(z, false, KSA), { geog: "ksa", zone: z });
for (const z of [36, 37, 38, 39, 40]) add(32600 + z, `WGS 1984 / UTM zone ${z}N`, "WGS 1984 UTM", utm(z, false, "+datum=WGS84"), { geog: "wgs84", zone: z });
for (const z of [37, 38, 39, 40]) add(20400 + z, `Ain el Abd / UTM zone ${z}N`, "Saudi (Ain el Abd)", utm(z, false, AIN_EL_ABD), { geog: "ain", zone: z });
for (const z of [37, 38, 39]) add(8800 + z, `MTRF-2000 / UTM zone ${z}N`, "Saudi (MTRF-2000)", utm(z, false, KSA.replace("GRS80", "GRS80")), { geog: "mtrf", zone: z });
// KSA-GRF17 UTM codes are 9356-9360 (zones 36-40)
CRS_LIST.forEach((c) => { if (c.group === "Saudi (KSA-GRF17)") c.code = 9356 + (c.wkt.zone - 36); });

// any WGS 84 UTM zone (1-60, N/S) on demand
export function getCrs(code) {
  code = +code;
  let c = CRS_LIST.find((x) => x.code === code);
  if (c) return c;
  if (code >= 32601 && code <= 32660) return { code, name: `WGS 1984 / UTM zone ${code - 32600}N`, group: "WGS 1984 UTM", def: utm(code - 32600, false, "+datum=WGS84"), wkt: { geog: "wgs84", zone: code - 32600 } };
  if (code >= 32701 && code <= 32760) return { code, name: `WGS 1984 / UTM zone ${code - 32700}S`, group: "WGS 1984 UTM", def: utm(code - 32700, true, "+datum=WGS84"), wkt: { geog: "wgs84", zone: code - 32700, south: true } };
  if (code === 102100 || code === 900913) return getCrs(3857);
  return null;
}
export function crsName(code) {
  const c = getCrs(code);
  return c ? `${c.name} (EPSG:${c.code})` : `EPSG:${code}`;
}
export function isGeographic(code) {
  return /longlat/.test(getCrs(code)?.def || "");
}
const conv = new Map();
function converter(code) {
  if (!conv.has(code)) {
    const c = getCrs(code);
    if (!c) throw new Error(`CRS ${code} supported nahi`);
    conv.set(code, proj4("EPSG:4326", c.def));
  }
  return conv.get(code);
}
// WGS84 lon/lat -> CRS x/y
export function fromWgs84(code, lon, lat) {
  if (+code === 4326) return [lon, lat];
  return converter(+code).forward([lon, lat]);
}
// CRS x/y -> WGS84 lon/lat
export function toWgs84(code, x, y) {
  if (+code === 4326) return [x, y];
  return converter(+code).inverse([x, y]);
}
export function utmZoneOf(lon, lat) {
  const z = Math.floor((lon + 180) / 6) + 1;
  return lat >= 0 ? 32600 + z : 32700 + z;
}
export function toMgrs(lon, lat, acc = 5) {
  try { return mgrsLib.forward([lon, lat], acc); } catch (e) { return null; }
}
export function fromMgrs(s) {
  return mgrsLib.toPoint(s.replace(/\s+/g, "").toUpperCase());
}

// ---------------------------------------------------------------- ESRI WKT (.prj)
function geogWkt(g) {
  const b = GEOG[g];
  return `GEOGCS["${b.name}",DATUM["${b.datum}",SPHEROID["${b.sph[0]}",${b.sph[1]},${b.sph[2]}]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]]`;
}
export function prjWkt(code) {
  const c = getCrs(code);
  if (!c) return null;
  if (c.wkt.merc) return 'PROJCS["WGS_1984_Web_Mercator_Auxiliary_Sphere",GEOGCS["GCS_WGS_1984",DATUM["D_WGS_1984",SPHEROID["WGS_1984",6378137.0,298.257223563]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]],PROJECTION["Mercator_Auxiliary_Sphere"],PARAMETER["False_Easting",0.0],PARAMETER["False_Northing",0.0],PARAMETER["Central_Meridian",0.0],PARAMETER["Standard_Parallel_1",0.0],PARAMETER["Auxiliary_Sphere_Type",0.0],UNIT["Meter",1.0]]';
  if (!c.wkt.zone) return geogWkt(c.wkt.geog);
  const z = c.wkt.zone;
  const name = c.name.replace(/ \/ /g, "_").replace(/\s+/g, "_");
  return `PROJCS["${name}",${geogWkt(c.wkt.geog)},PROJECTION["Transverse_Mercator"],PARAMETER["False_Easting",500000.0],PARAMETER["False_Northing",${c.wkt.south ? 10000000.0 : 0.0}],PARAMETER["Central_Meridian",${z * 6 - 183}.0],PARAMETER["Scale_Factor",0.9996],PARAMETER["Latitude_Of_Origin",0.0],UNIT["Meter",1.0]]`;
}

// Try to recognise a CRS from WKT (.prj / GeoPackage definition)
export function crsFromWkt(wkt) {
  if (!wkt) return { code: null, name: "Unknown" };
  const name = (wkt.match(/^\s*(?:PROJCS|GEOGCS|PROJCRS|GEOGCRS|GEODCRS)\s*\[\s*"([^"]+)"/i) || [])[1] || "Unknown";
  const auth = [...wkt.matchAll(/(?:AUTHORITY\["EPSG",\s*"?(\d+)"?\]|ID\["EPSG",\s*(\d+)\])/gi)].map((m) => +(m[1] || m[2]));
  let code = auth.length ? auth[auth.length - 1] : null;
  const n = name.toLowerCase().replace(/[_\s]+/g, " ");
  if (!code) {
    const zm = n.match(/utm zone (\d+)\s*([ns])/);
    if (/web mercator|auxiliary sphere|pseudo-mercator/.test(n)) code = 3857;
    else if (zm && /wgs 1984|wgs 84/.test(n)) code = (zm[2] === "n" ? 32600 : 32700) + +zm[1];
    else if (zm && /ksa-grf17/.test(n)) code = 9356 + +zm[1] - 36;
    else if (zm && /ain el abd/.test(n)) code = 20400 + +zm[1];
    else if (/^gcs wgs 1984$|^wgs 84$|^wgs 1984$/.test(n)) code = 4326;
    else if (/ksa-grf17/.test(n)) code = 9333;
    else if (/ain el abd/.test(n)) code = 4204;
  }
  return { code, name: name.replace(/_/g, " ") };
}

// ---------------------------------------------------------------- formatting in many systems
const dms = (v, pos, neg) => {
  const a = Math.abs(v), d = Math.floor(a), mF = (a - d) * 60, m = Math.floor(mF), s = (mF - m) * 60;
  return `${d}°${String(m).padStart(2, "0")}'${s.toFixed(2).padStart(5, "0")}"${v >= 0 ? pos : neg}`;
};
const ddm = (v, pos, neg) => {
  const a = Math.abs(v), d = Math.floor(a), m = (a - d) * 60;
  return `${d}°${m.toFixed(4).padStart(7, "0")}'${v >= 0 ? pos : neg}`;
};
export function formatsFor(lon, lat, extraCodes = []) {
  const zone = utmZoneOf(lon, lat);
  const [ux, uy] = fromWgs84(zone, lon, lat);
  const out = [
    { label: "Decimal degrees", value: `${lat.toFixed(6)}, ${lon.toFixed(6)}` },
    { label: "DMS", value: `${dms(lat, "N", "S")} ${dms(lon, "E", "W")}` },
    { label: "Degrees decimal minutes", value: `${ddm(lat, "N", "S")} ${ddm(lon, "E", "W")}` },
    { label: `UTM (WGS 84) ${zone % 100}${zone > 32700 ? "S" : "N"}`, value: `${ux.toFixed(1)} E  ${uy.toFixed(1)} N` },
    { label: "MGRS", value: toMgrs(lon, lat) || "—" },
  ];
  const ksaZone = Math.floor((lon + 180) / 6) + 1;
  if (lon >= 34 && lon <= 56 && lat >= 16 && lat <= 33 && ksaZone >= 36 && ksaZone <= 40) {
    const [kx, ky] = fromWgs84(9356 + ksaZone - 36, lon, lat);
    out.push({ label: `KSA-GRF17 / UTM ${ksaZone}N`, value: `${kx.toFixed(1)} E  ${ky.toFixed(1)} N` });
  }
  const [mx, my] = fromWgs84(3857, lon, lat);
  out.push({ label: "Web Mercator (m)", value: `${mx.toFixed(1)}, ${my.toFixed(1)}` });
  for (const c of extraCodes) {
    if (!c || [4326, 3857, zone].includes(+c) || out.some((o) => o.label.includes(getCrs(c)?.name || "##"))) continue;
    try {
      const [x, y] = fromWgs84(c, lon, lat);
      out.push({ label: getCrs(c)?.name || `EPSG:${c}`, value: isGeographic(c) ? `${y.toFixed(7)}, ${x.toFixed(7)}` : `${x.toFixed(2)} E  ${y.toFixed(2)} N` });
    } catch (e) { /* */ }
  }
  return out;
}
export function crsOptionsHtml(selected = 4326) {
  const groups = {};
  CRS_LIST.forEach((c) => (groups[c.group] ||= []).push(c));
  const extra = getCrs(selected) && !CRS_LIST.some((c) => c.code === +selected) ? `<option value="${selected}" selected>${getCrs(selected).name}</option>` : "";
  return extra + Object.entries(groups).map(([g, list]) => `<optgroup label="${g}">${list.map((c) => `<option value="${c.code}" ${+selected === c.code ? "selected" : ""}>${c.name} (${c.code})</option>`).join("")}</optgroup>`).join("") +
    `<optgroup label="Other"><option value="utm-auto">WGS 1984 UTM (koi bhi zone)…</option></optgroup>`;
}
