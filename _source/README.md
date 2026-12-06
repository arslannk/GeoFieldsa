# GeoField — iPhone field data collection app (PWA)

ArcGIS Maps SDK for JavaScript 5.2 (`@arcgis/core` + `<arcgis-map>` component), offline-first, data stored on the device in WGS 1984 (WKID 4326).

## Build
```
npm install
npm run build      # output in dist/ (static site, deploy over HTTPS)
npm run dev        # local dev server
```
`npm run build` copies the SDK assets into `public/assets` (self-hosted for offline), builds with Vite, then writes the service-worker precache list and `asset-manifest.json`.

## Structure
- `src/main.js`  app (map, drawing, attachments, GPS, tracks, layers, imagery, measure, SQL query, export)
- `src/db.js`    IndexedDB storage
- `src/util.js`  UI + formatting helpers
- `src/config.js` SDK asset path (must load first)
- `public/sw.js` service worker (offline)
