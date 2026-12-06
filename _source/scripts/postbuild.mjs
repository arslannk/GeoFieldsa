// Injects the precache list into sw.js and writes asset-manifest.json (SDK files for "download for offline").
import { readdirSync, statSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
const dist = "dist";
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const all = walk(dist).map((p) => relative(dist, p).split("\\").join("/"));
const version = new Date().toISOString().replace(/\D/g, "").slice(0, 12);
const shell = ["./", "./index.html", ...all.filter((f) => !f.startsWith("assets/") && f !== "sw.js" && f !== "asset-manifest.json").map((f) => `./${f}`)];
const sdk = all.filter((f) => f.startsWith("assets/")).map((f) => `./${f}`);
const sw = readFileSync(join(dist, "sw.js"), "utf8").replace("__VERSION__", version).replace("__PRECACHE__", JSON.stringify(shell));
writeFileSync(join(dist, "sw.js"), sw);
writeFileSync(join(dist, "asset-manifest.json"), JSON.stringify({ version, files: sdk }));
console.log(`postbuild: ${shell.length} shell files precached, ${sdk.length} SDK files in asset-manifest (v${version})`);
