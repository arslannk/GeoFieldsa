// GeoField service worker: app shell precache + cache-first for self-hosted files.
const VERSION = "__VERSION__";
const SHELL = `geofield-shell-${VERSION}`;
const RUNTIME = `geofield-rt-${VERSION}`;
const PRECACHE = __PRECACHE__;

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // add in small batches so one failure does not block install
    for (let i = 0; i < PRECACHE.length; i += 20) {
      await Promise.all(PRECACHE.slice(i, i + 20).map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keep = new Set([SHELL, RUNTIME]);
    for (const k of await caches.keys()) {
      if (k.startsWith("geofield-") && !keep.has(k) && k !== "geofield-fonts" && !k.startsWith(`geofield-sdk-${VERSION}`)) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "static.arcgis.com" && url.pathname.startsWith("/fonts/")) {
    // label glyphs: cache-first so labels keep working offline
    e.respondWith((async () => {
      const c = await caches.open("geofield-fonts");
      const hit = await c.match(req.url);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok) c.put(req.url, r.clone());
      return r;
    })());
    return;
  }
  if (url.origin !== self.location.origin) return; // ArcGIS services & basemaps: always network
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const r = await fetch(req, { cache: "no-cache" });
        const c = await caches.open(SHELL);
        c.put("./index.html", r.clone());
        return r;
      } catch {
        return (await caches.match("./index.html")) || (await caches.match(req)) || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: url.pathname.endsWith(".json") });
    if (hit) return hit;
    const r = await fetch(req);
    if (r.ok && (url.pathname.includes("/assets/") || url.pathname.includes("/app/"))) {
      const c = await caches.open(RUNTIME);
      c.put(req, r.clone());
    }
    return r;
  })());
});
