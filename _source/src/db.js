// Local storage for all field data (IndexedDB). Everything stays on the phone until exported.
import { openDB } from "idb";

export const DEFAULT_CATEGORIES = ["Building", "Road", "Utility", "Landmark", "Boundary", "Other"];
export const DEFAULT_STATUSES = ["New", "Pending", "Verified", "Issue"];
const STATUS_COLORS = { New: "#2563eb", Pending: "#d97706", Verified: "#059669", Issue: "#dc2626" };

// The three starter feature classes (also used to migrate v1 data, which had one layer per geometry type).
export function starterClasses(categories = DEFAULT_CATEGORIES) {
  const fields = () => [
    { name: "name", alias: "Name", type: "text" },
    { name: "category", alias: "Category", type: "choice", choices: [...categories] },
    { name: "status", alias: "Status", type: "choice", choices: [...DEFAULT_STATUSES], default: "New" },
    { name: "notes", alias: "Notes", type: "text", multiline: true },
  ];
  const renderer = { type: "unique", field: "status", values: { ...STATUS_COLORS } };
  const now = Date.now();
  return [
    { id: "fc-polygons", name: "Polygons", geometryType: "polygon", fields: fields(), labelField: "name", renderer, order: 0, created: now,
      symbol: { color: "#475569", fillOpacity: 0.22, noFill: false, outlineColor: "#475569", outlineWidth: 2.2, outlineStyle: "solid" } },
    { id: "fc-lines", name: "Lines", geometryType: "polyline", fields: fields(), labelField: "name", renderer, order: 1, created: now,
      symbol: { color: "#475569", width: 3.5, lineStyle: "solid", opacity: 1 } },
    { id: "fc-points", name: "Points", geometryType: "point", fields: fields(), labelField: "name", renderer, order: 2, created: now,
      symbol: { color: "#475569", size: 12, marker: "circle", opacity: 1, outlineColor: "#ffffff", outlineWidth: 2 } },
  ];
}
const FC_BY_GTYPE = { point: "fc-points", polyline: "fc-lines", polygon: "fc-polygons" };

const dbp = openDB("geofield", 4, {
  // Another open copy of GeoField (old version in a Safari tab / home-screen app) keeps the database
  // on the previous version: ask the user to close it instead of hanging on the splash screen.
  blocked() {
    const el = document.querySelector("#splash .splash-text");
    const msg = "GeoField ki koi aur tab / window khuli hai (purana version). Usay band karein, ye screen khud aage chalegi.";
    if (el) el.textContent = msg;
  },
  // A newer version opened elsewhere: let it upgrade, then reload this copy.
  blocking() {
    dbp.then((d) => d.close());
    setTimeout(() => location.reload(), 300);
  },
  async upgrade(db, oldVersion, _newVersion, tx) {
    if (oldVersion < 1) {
      db.createObjectStore("features", { keyPath: "uid" });
      const att = db.createObjectStore("attachments", { keyPath: "id" });
      att.createIndex("featureUid", "featureUid");
      db.createObjectStore("tracks", { keyPath: "uid" });
      db.createObjectStore("layers", { keyPath: "id" });
      db.createObjectStore("offline", { keyPath: "id" });
      db.createObjectStore("kv");
    }
    if (oldVersion < 2) {
      const fcs = db.createObjectStore("fclasses", { keyPath: "id" });
      db.createObjectStore("tilepacks", { keyPath: "id" });
      db.createObjectStore("blobs");                       // large binary parts of imagery packs
      db.createObjectStore("livequeue", { autoIncrement: true });
      const feats = tx.objectStore("features");
      feats.createIndex("fcId", "fcId");
      // categories customised in v1 settings carry over into the starter classes
      const settings = await tx.objectStore("kv").get("settings");
      for (const fc of starterClasses(settings?.categories || DEFAULT_CATEGORIES)) await fcs.put(fc);
      // migrate v1 features → feature classes
      let cur = await feats.openCursor();
      while (cur) {
        const r = cur.value;
        if (!r.fcId) {
          const v = {
            uid: r.uid, fcId: FC_BY_GTYPE[r.gtype] || "fc-points", gtype: r.gtype, geometry: r.geometry,
            attrs: { name: r.name || "", category: r.category || "", status: r.status || "", notes: r.notes || "" },
            created_at: r.created_at, updated_at: r.updated_at, length_m: r.length_m ?? null, area_m2: r.area_m2 ?? null,
            gps_accuracy: r.gps_accuracy,
          };
          await cur.update(v);
        }
        cur = await cur.continue();
      }
    }
    if (oldVersion < 3) {
      db.createObjectStore("bookmarks", { keyPath: "id" });
    }
    if (oldVersion < 4) {
      db.createObjectStore("syncdel", { keyPath: "k" });   // deletes waiting to reach the team server
    }
  },
});

// ---------------------------------------------------------------- team-sync change tracking
// Every local write to these stores is stamped (_dirty/_mt) so sync.js can push it; deletes of
// records that already reached the server leave a tombstone in "syncdel".
export const SYNCED_STORES = ["fclasses", "features", "attachments", "tracks", "bookmarks", "offline"];
const SYNCED = new Set(SYNCED_STORES);
export const KEY_OF = { fclasses: "id", features: "uid", attachments: "id", tracks: "uid", bookmarks: "id", offline: "id" };
export const DEVICE_LOCAL_KEYS = { fclasses: ["visible", "layerOpacity", "order"], offline: ["visible", "opacity"] };
// big parts that travel through storage instead of the table row (imported layer contents)
export const PAYLOAD_KEYS = { offline: ["text", "features"] };
export function pushable(store, rec) {
  const out = {};
  const skip = [...(DEVICE_LOCAL_KEYS[store] || []), ...(PAYLOAD_KEYS[store] || [])];
  for (const [k, v] of Object.entries(rec)) if (k[0] !== "_" && k !== "blob" && !skip.includes(k)) out[k] = v;
  return out;
}
const changeListeners = new Set();
export const onLocalChange = (fn) => changeListeners.add(fn);
const emitChange = (store) => changeListeners.forEach((fn) => { try { fn(store); } catch (e) { console.error(e); } });

async function trackedPut(store, value, key) {
  const d = await dbp;
  if (SYNCED.has(store) && value && typeof value === "object") {
    const old = await d.get(store, value[KEY_OF[store]]);
    if (value._remote || old?._remote) {
      // team member's record: only local styling may change, and it must survive the next pull
      if ((store === "fclasses" || store === "offline") && old) value._styleLocal = 1;
    } else {
      const changed = !old || JSON.stringify(pushable(store, old)) !== JSON.stringify(pushable(store, value));
      if (changed) { value._dirty = 1; value._mt = Date.now(); }
      else { value._dirty = old._dirty || 0; value._mt = old._mt; }
      for (const k of ["_owner", "_synced"]) if (old?.[k] !== undefined && value[k] === undefined) value[k] = old[k];
    }
    const r = await d.put(store, value, key);
    if (value._dirty) emitChange(store);
    return r;
  }
  return d.put(store, value, key);
}
async function trackedDel(store, key) {
  const d = await dbp;
  if (SYNCED.has(store)) {
    const old = await d.get(store, key);
    await d.delete(store, key);
    if (old && !old._remote && old._synced) {
      await d.put("syncdel", { k: `${store}:${key}`, store, id: key, owner: old._owner, path: old._path || null, t: Date.now() });
      emitChange(store);
    }
    return;
  }
  return d.delete(store, key);
}

export const db = {
  all: async (store) => (await dbp).getAll(store),
  get: async (store, key) => (await dbp).get(store, key),
  put: trackedPut,
  add: async (store, value) => (await dbp).add(store, value),
  del: trackedDel,
  // sync engine writes (no change tracking)
  rawPut: async (store, value, key) => (await dbp).put(store, value, key),
  rawDel: async (store, key) => (await dbp).delete(store, key),
  clear: async (store) => (await dbp).clear(store),
  keys: async (store) => (await dbp).getAllKeys(store),
  byIndex: async (store, index, value) => (await dbp).getAllFromIndex(store, index, value),
  countByIndex: async (store, index, value) => (await dbp).countFromIndex(store, index, value),
  delRange: async (store, lower, upper) => (await dbp).delete(store, IDBKeyRange.bound(lower, upper)),
  entries: async (store) => {
    const d = await dbp;
    const [keys, values] = await Promise.all([d.getAllKeys(store), d.getAll(store)]);
    return keys.map((k, i) => [k, values[i]]);
  },
  kvGet: async (key, fallback) => {
    const v = await (await dbp).get("kv", key);
    return v === undefined ? fallback : v;
  },
  kvSet: async (key, value) => (await dbp).put("kv", value, key),
};

export function uid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}
