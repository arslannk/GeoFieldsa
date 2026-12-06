// Local storage for all field data (IndexedDB). Everything stays on the phone until exported.
import { openDB } from "idb";

const dbp = openDB("geofield", 1, {
  upgrade(db) {
    db.createObjectStore("features", { keyPath: "uid" });
    const att = db.createObjectStore("attachments", { keyPath: "id" });
    att.createIndex("featureUid", "featureUid");
    db.createObjectStore("tracks", { keyPath: "uid" });
    db.createObjectStore("layers", { keyPath: "id" });
    db.createObjectStore("offline", { keyPath: "id" });
    db.createObjectStore("kv");
  },
});

export const db = {
  all: async (store) => (await dbp).getAll(store),
  get: async (store, key) => (await dbp).get(store, key),
  put: async (store, value) => (await dbp).put(store, value),
  del: async (store, key) => (await dbp).delete(store, key),
  clear: async (store) => (await dbp).clear(store),
  byIndex: async (store, index, value) => (await dbp).getAllFromIndex(store, index, value),
  countByIndex: async (store, index, value) => (await dbp).countFromIndex(store, index, value),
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
