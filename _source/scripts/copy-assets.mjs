// Copies the ArcGIS SDK runtime assets into public/assets so the app is fully self-hosted (needed for offline use).
// Translation files are trimmed to English + Arabic, and Calcite's icon set is skipped (the app uses its own icons).
import { cpSync, rmSync, existsSync, statSync } from "node:fs";
import { basename } from "node:path";
const src = "node_modules/@arcgis/core/assets";
const dest = "public/assets";
if (existsSync(dest)) rmSync(dest, { recursive: true });
const norm = (p) => p.split("\\").join("/");
const SKIP = ["/esri/rest/knowledgeGraph", "/esri/libs/pdfjs", "/esri/libs/vxl", "/esri/libs/linkchartlayout", "/esri/libs/librust-parquet", "/esri/widgets/ScaleRangeSlider"];
cpSync(src, dest, {
  recursive: true,
  filter: (p) => {
    const n = norm(p);
    if (n.includes("/components/assets/icon")) return false;
    // 3D / knowledge-graph / PDF / parquet / voxel runtimes: not used by this 2D field app
    if (SKIP.some((d) => n.includes(d))) return false;
    if (statSync(p).isDirectory()) return true;
    const b = basename(n);
    const localized = n.includes("/t9n/") || n.includes("/components/assets/date-picker/");
    if (!localized) return true;
    return /(\.|_|^)(en|ar)\.json$/.test(b) || /^[a-zA-Z]+\.json$/.test(b) && !/^[a-z]{2}(-[A-Z]{2})?\.json$/.test(b) || b === "en.json" || b === "ar.json";
  },
});
console.log("ArcGIS assets copied to", dest);
// sql.js runtime (GeoPackage + MBTiles readers)
import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("public/lib", { recursive: true });
for (const f of ["sql-wasm.wasm", "sql-wasm-browser.wasm"]) {
  try { copyFileSync(`node_modules/sql.js/dist/${f}`, `public/lib/${f}`); } catch (e) { /* optional */ }
}
