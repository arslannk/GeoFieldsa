// Must be imported before any other ArcGIS module so every asset (workers, wasm, translations) loads from this site.
import esriConfig from "@arcgis/core/config.js";
import * as intl from "@arcgis/core/intl.js";
esriConfig.assetsPath = new URL("assets", document.baseURI).href;
intl.setLocale("en");
